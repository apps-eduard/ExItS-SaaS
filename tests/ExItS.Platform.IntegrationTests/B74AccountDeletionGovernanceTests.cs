using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Infrastructure.Persistence;
using ExItS.Platform.IntegrationTests.Support;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;

namespace ExItS.Platform.IntegrationTests;

[Collection(PostgreSqlCollection.Name)]
public sealed class B74AccountDeletionGovernanceTests(PostgreSqlFixture fixture)
{
    [Theory]
    [InlineData("deactivate", "Deactivated")]
    [InlineData("suspend", "Suspended")]
    public async Task Admin_coordinates_disabled_personal_account_once_without_activating_or_erasing_it(
        string disableAction, string expectedStatus)
    {
        using var factory = new SessionApiFactory(fixture.ConnectionString);
        using var client = factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        var target = await PlatformIntegrationTestUsers.RegisterPersonalWithPasswordAsync(client, "f04personal");
        var token = await LoginAsync(client, target.Email, target.Password);
        var relationshipId = await SeedLoanAsync(client, token, target.UserId);
        var user = $"/api/v1/platform/users/{target.UserId:D}";
        var route = $"{user}/deletion-coordination";
        var admin = await PlatformIntegrationTestUsers.CreatePlatformStaffWithPasswordAsync(
            client, "f04admin", "PlatformAdministrator");
        var adminToken = await LoginAsync(client, admin.Username, admin.Password);

        using var active = await PostAsync(client, route, adminToken, admin.Password);
        await AssertConflictAsync(active, ApplicationErrorCodes.AccountDeletionIdentityStillActive);
        using var disable = await PostAsync(client, $"{user}/{disableAction}", adminToken, admin.Password);
        Assert.Equal(HttpStatusCode.OK, disable.StatusCode);
        using var disabled = await PostAsync(client, route, token);
        Assert.Equal(HttpStatusCode.Unauthorized, disabled.StatusCode);

        var responses = await Task.WhenAll(
            PostAsync(client, route, adminToken, admin.Password),
            PostAsync(client, route, adminToken, admin.Password));
        var replay = new List<bool>();
        foreach (var response in responses)
        {
            using var completed = response;
            Assert.Equal(HttpStatusCode.OK, completed.StatusCode);
            var body = await completed.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal(target.UserId, body.GetProperty("userIdentityId").GetGuid());
            Assert.Equal(expectedStatus, body.GetProperty("identityStatus").GetString());
            Assert.True(body.GetProperty("loginDisabled").GetBoolean());
            Assert.True(body.GetProperty("financeRetained").GetBoolean());
            Assert.False(body.GetProperty("erasurePerformed").GetBoolean());
            replay.Add(body.GetProperty("idempotentReplay").GetBoolean());
        }

        Assert.Single(replay, value => value);
        using var conflict = await PostAsync(client, route, adminToken, admin.Password, reason: "Changed reason");
        await AssertConflictAsync(conflict, ApplicationErrorCodes.WorkflowIdempotencyConflict);
        using var changedTarget = await PostAsync(client,
            $"/api/v1/platform/users/{Guid.NewGuid():D}/deletion-coordination", adminToken, admin.Password);
        await AssertConflictAsync(changedTarget, ApplicationErrorCodes.WorkflowIdempotencyConflict);
        using var erasure = await PostAsync(client, $"{user}/erasure", adminToken, admin.Password);
        await AssertConflictAsync(erasure, ApplicationErrorCodes.AccountErasureNotAuthorized);

        await using var db = new PlatformDbContext(
            new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(fixture.ConnectionString).Options);
        Assert.Equal(expectedStatus, (await db.PlatformUsers.SingleAsync(x => x.Id == target.UserId)).Status);
        var loan = await db.PersonalDebtRelationships.SingleAsync(x => x.Id == relationshipId);
        Assert.Equal("Active", loan.Status);
        Assert.Equal(750m, loan.CurrentBalance);
        var record = await db.PlatformAccountLifecycleRecords.SingleAsync(x => x.UserIdentityId == target.UserId);
        Assert.True(record.FinanceRetained);
        Assert.False(record.ErasurePerformed);
        var operation = await db.PlatformWorkflowOperations.SingleAsync(x => x.AggregateId == target.UserId);
        Assert.Equal(admin.UserId, operation.ActorUserIdentityId);
        Assert.Equal(PlatformWorkflowOperations.AccountDeletionCoordinate, operation.Operation);
        Assert.Equal(1, await db.PlatformOutboxMessages.CountAsync(x => x.AggregateId == target.UserId
            && x.EventType == PlatformOutboxEventTypes.AccountDeletionCoordinated));
        var audits = await db.AuditRecords.Where(x => x.TargetId == target.UserId.ToString()
            && x.ActorIdentifier == $"platform-user:{admin.UserId:D}").ToListAsync();
        Assert.Single(audits, x => x.ActionCode == PlatformWorkflowOperations.AccountDeletionCoordinate
            && x.Outcome == "Succeeded" && x.Reason == "Personal account closure");
        Assert.Contains(audits, x => x.ActionCode == PlatformWorkflowOperations.AccountErasure && x.Outcome == "Denied");
    }

    [Theory]
    [InlineData("deletion-coordination")]
    [InlineData("erasure")]
    public async Task Both_routes_require_a_real_privileged_session_step_up_key_reason_and_personal_target(string action)
    {
        using var factory = new SessionApiFactory(fixture.ConnectionString);
        using var client = factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        var target = await PlatformIntegrationTestUsers.RegisterPersonalWithPasswordAsync(client, "f04target");
        var personal = await LoginAsync(client, target.Email, target.Password);
        var support = await PlatformIntegrationTestUsers.CreatePlatformStaffWithPasswordAsync(client, "f04support");
        var supportToken = await LoginAsync(client, support.Username, support.Password);
        var admin = await PlatformIntegrationTestUsers.CreatePlatformStaffWithPasswordAsync(
            client, "f04admin", "PlatformAdministrator");
        var adminToken = await LoginAsync(client, admin.Username, admin.Password);
        string Route(Guid id) => $"/api/v1/platform/users/{id:D}/{action}";
        var route = Route(target.UserId);

        using var removed = await PostAsync(client, $"/api/v1/personal/account/{action}", personal);
        Assert.Equal(HttpStatusCode.NotFound, removed.StatusCode);
        using var anonymous = await PostAsync(client, route, null);
        Assert.Equal(HttpStatusCode.Unauthorized, anonymous.StatusCode);
        using var wrongScope = await PostAsync(client, route, personal, target.Password);
        Assert.Equal(HttpStatusCode.Forbidden, wrongScope.StatusCode);
        using var unprivileged = await PostAsync(client, route, supportToken, support.Password);
        Assert.Equal(HttpStatusCode.Forbidden, unprivileged.StatusCode);
        using var noKey = await PostAsync(client, route, adminToken, admin.Password, key: null);
        Assert.Equal(HttpStatusCode.BadRequest, noKey.StatusCode);
        using var noReason = await PostAsync(client, route, adminToken, admin.Password, reason: " ");
        Assert.Equal(HttpStatusCode.BadRequest, noReason.StatusCode);
        using var noPassword = await PostAsync(client, route, adminToken);
        await AssertConflictAsync(noPassword, ApplicationErrorCodes.StepUpRequired);
        using var wrongPassword = await PostAsync(client, route, adminToken, "incorrect");
        Assert.Equal(HttpStatusCode.Unauthorized, wrongPassword.StatusCode);
        using var missing = await PostAsync(client, Route(Guid.NewGuid()), adminToken, admin.Password);
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
        using var platform = await PostAsync(client, Route(support.UserId), adminToken, admin.Password);
        Assert.Equal(HttpStatusCode.Forbidden, platform.StatusCode);
        var staff = await PlatformIntegrationTestUsers.SeedOrgMemberViaInvitationAsync(client, client, "f04staff");
        using var org = await PostAsync(client, Route(staff.UserId), adminToken, admin.Password);
        Assert.Equal(HttpStatusCode.Forbidden, org.StatusCode);

        await using var db = new PlatformDbContext(
            new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(fixture.ConnectionString).Options);
        Assert.False(await db.PlatformAccountLifecycleRecords.AnyAsync(x =>
            x.UserIdentityId == target.UserId || x.UserIdentityId == support.UserId || x.UserIdentityId == staff.UserId));
        Assert.False(await db.PlatformWorkflowOperations.AnyAsync(x => x.ActorUserIdentityId == admin.UserId));
    }

    private static async Task<Guid> SeedLoanAsync(HttpClient client, string token, Guid userId)
    {
        using var contact = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts")
        {
            Content = JsonContent.Create(new { displayName = "Test contact", phone = "+639170000099" })
        };
        contact.Headers.Add("X-ExItS-Session-Token", token);
        using var created = await client.SendAsync(contact);
        created.EnsureSuccessStatusCode();
        var contactId = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        using var loan = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/relationships")
        {
            Content = JsonContent.Create(new
            {
                creditorUserIdentityId = userId,
                debtorContactId = contactId,
                currencyCode = "PHP",
                initialLoanAmount = 750m,
                initialLoanNotes = "Test loan"
            })
        };
        loan.Headers.Add("X-ExItS-Session-Token", token);
        using var response = await client.SendAsync(loan);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
    }

    private static async Task AssertConflictAsync(HttpResponseMessage response, string expectedCode)
    {
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(expectedCode, body.GetProperty("errorCode").GetString());
    }

    private static async Task<string> LoginAsync(HttpClient client, string usernameOrEmail, string password)
    {
        using var login = await client.PostAsJsonAsync("/api/v1/platform/auth/login", new { usernameOrEmail, password });
        login.EnsureSuccessStatusCode();
        return (await login.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
    }

    private static async Task<HttpResponseMessage> PostAsync(
        HttpClient client, string route, string? token, string? actorPassword = null,
        string? key = "f04", string reason = "Personal account closure")
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, route)
        {
            Content = JsonContent.Create(new { reason, actorPassword })
        };
        if (token is not null)
        {
            request.Headers.Add("X-ExItS-Session-Token", token);
        }

        if (key is not null)
        {
            request.Headers.Add("Idempotency-Key", key);
        }

        return await client.SendAsync(request);
    }
}

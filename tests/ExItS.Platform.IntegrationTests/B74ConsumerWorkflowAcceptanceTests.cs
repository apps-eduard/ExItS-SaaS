using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Consumer.Infrastructure.Persistence;
using ExItS.Consumer.Infrastructure.Workflows;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Infrastructure.Persistence;
using ExItS.Platform.IntegrationTests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using Npgsql;

namespace ExItS.Platform.IntegrationTests;

[Collection(PostgreSqlCollection.Name)]
public sealed class B74ConsumerWorkflowAcceptanceTests(PostgreSqlFixture fixture) : IAsyncLifetime
{
    private WorkflowApiFactory _factory = null!;
    private HttpClient _client = null!;
    private readonly ControllableSagaHooks _hooks = new();

    public Task InitializeAsync()
    {
        _factory = new WorkflowApiFactory(fixture.ConnectionString, _hooks);
        _client = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        return Task.CompletedTask;
    }

    public Task DisposeAsync()
    {
        _client.Dispose();
        _factory.Dispose();
        return Task.CompletedTask;
    }

    [Fact]
    public async Task F01_duplicate_execute_same_key_replays_one_opening_balance()
    {
        var seed = await SeedMigratableBusinessAsync("f01");
        var first = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);
        var firstBody = await first.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Executed", firstBody.GetProperty("status").GetString());
        Assert.Equal(750m, firstBody.GetProperty("items")[0].GetProperty("openingBalanceAmount").GetDecimal());

        var replay = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.OK, replay.StatusCode);
        var replayBody = await replay.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(replayBody.GetProperty("idempotentReplay").GetBoolean());
        Assert.Equal(1, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal(750.0000m, await OpeningAmountAsync(seed.OrganizationId, seed.RelationshipId));
    }

    [Fact]
    public async Task F02_duplicate_source_different_key_is_rejected()
    {
        var seed = await SeedMigratableBusinessAsync("f02");
        var first = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.OK, first.StatusCode);

        using var previewAgain = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations/preview",
            seed.OrgToken,
            PreviewBody(seed.RelationshipId, seed.ContactId));
        var previewResponse = await _client.SendAsync(previewAgain);
        previewResponse.EnsureSuccessStatusCode();
        var preview = await previewResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, preview.GetProperty("blockedItemCount").GetInt32());

        using var executeBlocked = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations",
            seed.OrgToken,
            new
            {
                batchId = preview.GetProperty("batchId").GetGuid(),
                confirmationToken = preview.GetProperty("confirmationToken").GetGuid(),
                idempotencyKey = Unique("idk2")
            });
        var blocked = await _client.SendAsync(executeBlocked);
        Assert.Equal(HttpStatusCode.Conflict, blocked.StatusCode);
        Assert.Equal(1, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
    }

    [Fact]
    public async Task F03_crash_after_destination_commit_recovers_without_duplicate_money()
    {
        var seed = await SeedMigratableBusinessAsync("f03");
        _hooks.CrashAfterDestination = true;
        var crashed = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.Conflict, crashed.StatusCode);
        Assert.Equal(1, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal("Active", await RelationshipStatusAsync(seed.RelationshipId));
        Assert.Equal("DestinationCommitted", await BatchStatusAsync(seed.BatchId));

        _hooks.CrashAfterDestination = false;
        using var recover = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations/recover",
            seed.OrgToken);
        var recovered = await _client.SendAsync(recover);
        recovered.EnsureSuccessStatusCode();
        Assert.Equal(1, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal("Archived", await RelationshipStatusAsync(seed.RelationshipId));
        Assert.Equal("Executed", await BatchStatusAsync(seed.BatchId));
        Assert.Equal(0m, await ConservationDifferenceAsync(seed));
    }

    [Fact]
    public async Task F04_destination_unavailable_keeps_source_active()
    {
        var seed = await SeedMigratableBusinessAsync("f04");
        _hooks.FailDestination = true;
        var failed = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.BadRequest, failed.StatusCode);
        Assert.Equal(0, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal("Active", await RelationshipStatusAsync(seed.RelationshipId));
        Assert.Equal("DestinationUnknown", await BatchStatusAsync(seed.BatchId));

        _hooks.FailDestination = false;
        var retry = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.OK, retry.StatusCode);
        Assert.Equal(1, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal(0m, await ConservationDifferenceAsync(seed));
    }

    [Fact]
    public async Task F05_stale_preview_is_rejected_without_destination_write()
    {
        var seed = await SeedMigratableBusinessAsync("f05");
        var personalToken = await SwitchToPersonalAsync(seed);
        using var relationshipRequest = Authed(
            HttpMethod.Get,
            $"/api/v1/personal/utang/relationships/{seed.RelationshipId}",
            personalToken);
        var relationshipResponse = await _client.SendAsync(relationshipRequest);
        relationshipResponse.EnsureSuccessStatusCode();
        var version = (await relationshipResponse.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("version").GetInt32();

        using var extra = Authed(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{seed.RelationshipId}/entries",
            personalToken,
            new { entryType = "Loan", amount = 50m, expectedVersion = version, notes = "Later loan" });
        var extraResponse = await _client.SendAsync(extra);
        extraResponse.EnsureSuccessStatusCode();

        seed = seed with { OrgToken = await SwitchToOrganizationAsync(seed, personalToken) };
        var stale = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.Conflict, stale.StatusCode);
        var body = await stale.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(ApplicationErrorCodes.UtangMigrationPreviewStale, body.GetProperty("errorCode").GetString());
        Assert.Equal(0, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
    }

    [Fact]
    public async Task F06_missing_linked_participant_consent_is_rejected()
    {
        var (lenderToken, lenderId, _, _) = await SeedPersonalUserAsync("f06l");
        var (_, borrowerId, _, _) = await SeedPersonalUserAsync("f06b");
        using var userRel = Authed(
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            lenderToken,
            new
            {
                creditorUserIdentityId = lenderId,
                debtorUserIdentityId = borrowerId,
                currencyCode = "PHP",
                initialLoanAmount = 50m,
                initialLoanNotes = "Linked loan"
            });
        var userRelResponse = await _client.SendAsync(userRel);
        Assert.Equal(HttpStatusCode.Created, userRelResponse.StatusCode);
        var linkedRelationshipId = (await userRelResponse.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("id").GetGuid();

        var businessTypeId = await ResolvePrimaryBusinessTypeIdAsync(lenderToken);
        using var start = Authed(
            HttpMethod.Post,
            "/api/v1/personal/start-business",
            lenderToken,
            new { displayName = "Consent Biz", slug = Unique("cb"), primaryBusinessTypeId = businessTypeId });
        var startResponse = await _client.SendAsync(start);
        startResponse.EnsureSuccessStatusCode();
        var startBody = await startResponse.Content.ReadFromJsonAsync<JsonElement>();
        var orgId = startBody.GetProperty("organizationId").GetGuid();
        var orgToken = startBody.GetProperty("sessionToken").GetString()!;

        using var preview = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations/preview",
            orgToken,
            new
            {
                includeContact = true,
                includeOpeningBalance = true,
                sourceDisposition = "Archive",
                linkedParticipantConsentAcknowledged = false,
                selections = new[] { new { relationshipId = linkedRelationshipId } }
            });
        var previewResponse = await _client.SendAsync(preview);
        previewResponse.EnsureSuccessStatusCode();
        var previewBody = await previewResponse.Content.ReadFromJsonAsync<JsonElement>();

        using var execute = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations",
            orgToken,
            new
            {
                batchId = previewBody.GetProperty("batchId").GetGuid(),
                confirmationToken = previewBody.GetProperty("confirmationToken").GetGuid(),
                idempotencyKey = Unique("consent")
            });
        var executeResponse = await _client.SendAsync(execute);
        Assert.Equal(HttpStatusCode.Forbidden, executeResponse.StatusCode);
        var body = await executeResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(ApplicationErrorCodes.UtangMigrationConsentRequired, body.GetProperty("errorCode").GetString());
        Assert.Equal(0, await CountOpeningBalancesAsync(orgId, linkedRelationshipId));
    }

    [Fact]
    public async Task F07_concurrent_execute_creates_one_destination()
    {
        var seed = await SeedMigratableBusinessAsync("f07");
        var first = ExecuteAsync(seed);
        var second = ExecuteAsync(seed, Unique("other"));
        await Task.WhenAll(first, second);
        var statuses = new[] { (await first).StatusCode, (await second).StatusCode };
        Assert.Contains(HttpStatusCode.OK, statuses);
        Assert.Equal(1, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal(0m, await ConservationDifferenceAsync(seed));
    }

    [Fact]
    public async Task F08_destination_amount_conflict_requires_manual_reconcile()
    {
        var seed = await SeedMigratableBusinessAsync("f08");
        await InsertConflictingOpeningAsync(seed, 12.3400m);
        var conflict = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.Conflict, conflict.StatusCode);
        var body = await conflict.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(ApplicationErrorCodes.UtangMigrationNeedsManualReconcile, body.GetProperty("errorCode").GetString());
        Assert.Equal(12.3400m, await OpeningAmountAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal("NeedsManualReconcile", await BatchStatusAsync(seed.BatchId));

        using var diagnostic = Authed(
            HttpMethod.Get,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations/reconciliation",
            seed.OrgToken);
        var diagnosticResponse = await _client.SendAsync(diagnostic);
        diagnosticResponse.EnsureSuccessStatusCode();
        var diagnosticBody = await diagnosticResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains(
            diagnosticBody.GetProperty("incompleteUtangBatches").EnumerateArray(),
            item => item.GetProperty("batchId").GetGuid() == seed.BatchId
                && item.GetProperty("status").GetString() == "NeedsManualReconcile");
    }

    [Fact]
    public async Task F09_customer_link_accept_retry_replays_existing_link()
    {
        var link = await SeedAcceptedCustomerLinkAsync("f09");
        using var replay = Authed(
            HttpMethod.Post,
            "/api/v1/organizations/customer-link-requests/accept",
            link.CustomerToken,
            new { token = link.AcceptToken });
        var replayResponse = await _client.SendAsync(replay);
        Assert.Equal(HttpStatusCode.OK, replayResponse.StatusCode);
        var body = await replayResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(link.LinkedUserIdentityId, body.GetProperty("linkedUserIdentityId").GetGuid());
        Assert.Equal(1, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
        Assert.False(body.GetProperty("createdOrganizationMembership").GetBoolean());
    }

    [Fact]
    public async Task F10_notification_failure_after_accept_keeps_link_and_retries()
    {
        var link = await SeedPendingCustomerLinkAsync("f10");
        _hooks.FailLinkNotification = true;
        using var accept = Authed(
            HttpMethod.Post,
            "/api/v1/organizations/customer-link-requests/accept",
            link.CustomerToken,
            new { token = link.AcceptToken });
        var acceptResponse = await _client.SendAsync(accept);
        Assert.Equal(HttpStatusCode.OK, acceptResponse.StatusCode);
        Assert.Equal(1, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
        Assert.Equal(0, await CountAcceptedNotificationsAsync(link.RequestId));

        _hooks.FailLinkNotification = false;
        using var recover = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{link.OrganizationId}/utang-migrations/recover",
            link.OwnerToken);
        (await _client.SendAsync(recover)).EnsureSuccessStatusCode();
        Assert.Equal(1, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
        Assert.Equal(1, await CountAcceptedNotificationsAsync(link.RequestId));
    }

    [Fact]
    public async Task F13_disconnect_succeeds_when_block_write_fails_then_recovers()
    {
        var link = await SeedAcceptedCustomerLinkAsync("f13");
        _hooks.FailBlockWrite = true;
        using var disconnect = Authed(
            HttpMethod.Post,
            $"/api/v1/personal/linked-merchants/by-organization/{link.OrganizationId}/disconnect-and-block",
            link.CustomerToken);
        var disconnectResponse = await _client.SendAsync(disconnect);
        disconnectResponse.EnsureSuccessStatusCode();
        var disconnectBody = await disconnectResponse.Content.ReadFromJsonAsync<JsonElement>();
        Assert.False(disconnectBody.GetProperty("blockActivated").GetBoolean());
        Assert.Equal(0, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
        Assert.Equal(0, await CountActiveBlocksAsync(link.CustomerUserId, link.OrganizationId));

        _hooks.FailBlockWrite = false;
        using var recover = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{link.OrganizationId}/utang-migrations/recover",
            link.OwnerToken);
        (await _client.SendAsync(recover)).EnsureSuccessStatusCode();
        Assert.Equal(0, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
        Assert.Equal(1, await CountActiveBlocksAsync(link.CustomerUserId, link.OrganizationId));

        using var blockedRequest = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{link.OrganizationId}/customers/{link.BusinessCustomerId}/link-requests",
            link.OwnerToken,
            new { email = link.CustomerEmail });
        var blocked = await _client.SendAsync(blockedRequest);
        Assert.Equal(HttpStatusCode.Conflict, blocked.StatusCode);
        var blockedBody = await blocked.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(
            ApplicationErrorCodes.CustomerConnectionUnavailable,
            blockedBody.GetProperty("errorCode").GetString());
    }

    [Fact]
    public async Task F14_unblock_does_not_restore_the_link()
    {
        var link = await SeedAcceptedCustomerLinkAsync("f14");
        using var disconnect = Authed(
            HttpMethod.Post,
            $"/api/v1/personal/linked-merchants/by-organization/{link.OrganizationId}/disconnect-and-block",
            link.CustomerToken);
        (await _client.SendAsync(disconnect)).EnsureSuccessStatusCode();
        Assert.Equal(1, await CountActiveBlocksAsync(link.CustomerUserId, link.OrganizationId));

        using var unblock = Authed(
            HttpMethod.Post,
            $"/api/v1/personal/blocked-businesses/{link.OrganizationId}/unblock",
            link.CustomerToken);
        (await _client.SendAsync(unblock)).EnsureSuccessStatusCode();
        Assert.Equal(0, await CountActiveBlocksAsync(link.CustomerUserId, link.OrganizationId));
        Assert.Equal(0, await CountActiveLinksAsync(link.OrganizationId, link.CustomerUserId));
    }

    [Fact]
    public async Task F21_staff_session_cannot_read_personal_utang()
    {
        var seed = await SeedMigratableBusinessAsync("f21");
        using var request = Authed(HttpMethod.Get, "/api/v1/personal/utang/relationships", seed.OrgToken);
        var response = await _client.SendAsync(request);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task F22_personal_session_cannot_execute_org_migration()
    {
        var seed = await SeedMigratableBusinessAsync("f22");
        var personalToken = await SwitchToPersonalAsync(seed);
        using var request = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations",
            personalToken,
            new { batchId = seed.BatchId, confirmationToken = seed.ConfirmationToken, idempotencyKey = seed.IdempotencyKey });
        var response = await _client.SendAsync(request);
        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task F20_deactivation_retains_finance_and_erasure_stays_unauthorized()
    {
        var seed = await SeedMigratableBusinessAsync("f20");
        var personalToken = await SwitchToPersonalAsync(seed);
        using var active = Authed(HttpMethod.Post, "/api/v1/personal/account/deletion-coordination", personalToken);
        var activeResponse = await _client.SendAsync(active);
        Assert.Equal(HttpStatusCode.Conflict, activeResponse.StatusCode);

        await DeactivateUserAsync(seed.UserId);
        await using var scope = _factory.Services.CreateAsyncScope();
        var coordinate = scope.ServiceProvider.GetRequiredService<CoordinatePersonalAccountDeletion>();
        var result = await coordinate.CoordinateAsync(
            ExItS.Platform.Domain.Identity.PlatformUserId.From(seed.UserId),
            erasureAuthorized: false);
        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.True(result.Value!.FinanceRetained);
        Assert.False(result.Value.ErasurePerformed);
        Assert.Equal("Active", await RelationshipStatusAsync(seed.RelationshipId));

        var erasure = await coordinate.RequestErasureAsync(
            ExItS.Platform.Domain.Identity.PlatformUserId.From(seed.UserId),
            separatelyAuthorized: false);
        Assert.False(erasure.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.AccountErasureNotAuthorized, erasure.ErrorCode);
    }

    [Fact]
    public async Task Outbox_duplicate_delivery_is_acked_once()
    {
        await using var scope = _factory.Services.CreateAsyncScope();
        var store = scope.ServiceProvider.GetRequiredService<IPlatformWorkflowStore>();
        var dispatch = scope.ServiceProvider.GetRequiredService<DispatchPlatformOutbox>();
        var db = scope.ServiceProvider.GetRequiredService<PlatformDbContext>();
        var eventId = Guid.NewGuid();
        await store.EnqueueOutboxAsync(
            new PlatformOutboxMessage(
                Guid.NewGuid(),
                "TestAggregate",
                Guid.NewGuid(),
                "DuplicateProbe",
                eventId,
                "{\"probe\":true}",
                PlatformOutboxStatuses.Pending,
                0,
                DateTimeOffset.UtcNow,
                DateTimeOffset.UtcNow,
                null,
                null));
        await db.SaveChangesAsync();
        await dispatch.ExecuteAsync();
        await dispatch.ExecuteAsync();
        Assert.True(await store.InboxContainsAsync(eventId));
        var inboxCount = await db.PlatformInboxMessages.CountAsync(x => x.EventId == eventId);
        Assert.Equal(1, inboxCount);
    }

    [Fact]
    public async Task Dual_database_source_disposition_does_not_share_a_transaction_with_platform()
    {
        var consumerCs = await CreateConsumerDatabaseAsync();
        await using var consumer = new ConsumerDbContext(
            new DbContextOptionsBuilder<ConsumerDbContext>().UseNpgsql(consumerCs).Options);
        await consumer.Database.MigrateAsync();
        Assert.False(consumer.Database.HasPendingModelChanges());

        var processor = new ConsumerOutboxProcessor(consumer);
        await processor.EnqueueAsync(
            "PersonalDebtRelationship",
            Guid.NewGuid(),
            "UtangSourceDispositionRequested",
            "{\"amount\":\"750.0000\"}",
            DateTimeOffset.UtcNow);
        Assert.Equal(1, await processor.DispatchAsync(DateTimeOffset.UtcNow));
        Assert.Equal(0, await processor.DispatchAsync(DateTimeOffset.UtcNow));

        await using var consumerSql = new NpgsqlConnection(consumerCs);
        await consumerSql.OpenAsync();
        await using var inbox = consumerSql.CreateCommand();
        inbox.CommandText = "SELECT COUNT(*) FROM consumer.inbox_messages";
        Assert.Equal(1, Convert.ToInt32(await inbox.ExecuteScalarAsync()));

        await using var platform = new NpgsqlConnection(fixture.ConnectionString);
        await platform.OpenAsync();
        await using var cmd = platform.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'consumer'";
        Assert.Equal(0, Convert.ToInt32(await cmd.ExecuteScalarAsync()));
    }

    private async Task<MigrationSeed> SeedMigratableBusinessAsync(string prefix)
    {
        _hooks.Reset();
        var (personalToken, userId, _, _) = await SeedPersonalUserAsync(prefix);
        using var contactRequest = Authed(
            HttpMethod.Post,
            "/api/v1/personal/utang/contacts",
            personalToken,
            new { displayName = "Customer Ana", phone = "+639170000099" });
        var contactResponse = await _client.SendAsync(contactRequest);
        contactResponse.EnsureSuccessStatusCode();
        var contactId = (await contactResponse.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();

        using var relRequest = Authed(
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            personalToken,
            new
            {
                creditorUserIdentityId = userId,
                debtorContactId = contactId,
                currencyCode = "PHP",
                initialLoanAmount = 750m,
                initialLoanNotes = "Test loan purpose"
            });
        var relResponse = await _client.SendAsync(relRequest);
        relResponse.EnsureSuccessStatusCode();
        var relationshipId = (await relResponse.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();

        var businessTypeId = await ResolvePrimaryBusinessTypeIdAsync(personalToken);
        using var startRequest = Authed(
            HttpMethod.Post,
            "/api/v1/personal/start-business",
            personalToken,
            new { displayName = "Migrated Biz", slug = Unique("mb"), primaryBusinessTypeId = businessTypeId });
        var startResponse = await _client.SendAsync(startRequest);
        startResponse.EnsureSuccessStatusCode();
        var start = await startResponse.Content.ReadFromJsonAsync<JsonElement>();
        var orgId = start.GetProperty("organizationId").GetGuid();
        var orgToken = start.GetProperty("sessionToken").GetString()!;
        var orgProfileId = start.GetProperty("organizationAccountProfileId").GetGuid();

        using var previewRequest = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations/preview",
            orgToken,
            PreviewBody(relationshipId, contactId));
        var previewResponse = await _client.SendAsync(previewRequest);
        previewResponse.EnsureSuccessStatusCode();
        var preview = await previewResponse.Content.ReadFromJsonAsync<JsonElement>();
        return new MigrationSeed(
            userId,
            personalToken,
            orgToken,
            orgProfileId,
            orgId,
            contactId,
            relationshipId,
            preview.GetProperty("batchId").GetGuid(),
            preview.GetProperty("confirmationToken").GetGuid(),
            Unique("idk"));
    }

    private async Task<CustomerLinkSeed> SeedPendingCustomerLinkAsync(string prefix)
    {
        var seed = await SeedMigratableBusinessAsync(prefix);
        var (customerUserId, customerEmail, customerToken) = await SeedReadyPersonalUserAsync(prefix + "c");
        using var createCustomer = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/customers",
            seed.OrgToken,
            new { displayName = "Store Customer", email = customerEmail, owningProductCode = "pinoybusinesspos" });
        var created = await _client.SendAsync(createCustomer);
        created.EnsureSuccessStatusCode();
        var customerId = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();

        using var linkRequest = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/customers/{customerId}/link-requests",
            seed.OrgToken,
            new { email = customerEmail });
        var linkResponse = await _client.SendAsync(linkRequest);
        linkResponse.EnsureSuccessStatusCode();
        var linkBody = await linkResponse.Content.ReadFromJsonAsync<JsonElement>();
        return new CustomerLinkSeed(
            seed.OrganizationId,
            seed.OrgToken,
            customerUserId,
            customerEmail,
            customerToken,
            customerId,
            linkBody.GetProperty("id").GetGuid(),
            linkBody.GetProperty("acceptToken").GetString()!,
            customerUserId);
    }

    private async Task<CustomerLinkSeed> SeedAcceptedCustomerLinkAsync(string prefix)
    {
        var pending = await SeedPendingCustomerLinkAsync(prefix);
        using var accept = Authed(
            HttpMethod.Post,
            "/api/v1/organizations/customer-link-requests/accept",
            pending.CustomerToken,
            new { token = pending.AcceptToken });
        var acceptResponse = await _client.SendAsync(accept);
        acceptResponse.EnsureSuccessStatusCode();
        return pending;
    }

    private async Task<HttpResponseMessage> ExecuteAsync(MigrationSeed seed, string? idempotencyKey = null)
    {
        var request = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations",
            seed.OrgToken,
            new
            {
                batchId = seed.BatchId,
                confirmationToken = seed.ConfirmationToken,
                idempotencyKey = idempotencyKey ?? seed.IdempotencyKey
            });
        return await _client.SendAsync(request);
    }

    private async Task<string> SwitchToPersonalAsync(MigrationSeed seed)
    {
        using var profilesRequest = Authed(HttpMethod.Get, "/api/v1/platform/auth/account-profiles", seed.OrgToken);
        var profilesResponse = await _client.SendAsync(profilesRequest);
        profilesResponse.EnsureSuccessStatusCode();
        var profiles = await profilesResponse.Content.ReadFromJsonAsync<JsonElement>();
        Guid personalProfileId = Guid.Empty;
        foreach (var profile in profiles.EnumerateArray())
        {
            if (profile.GetProperty("accountClass").GetString() == "Personal")
            {
                personalProfileId = profile.GetProperty("id").GetGuid();
                break;
            }
        }

        using var selectPersonal = Authed(
            HttpMethod.Post,
            "/api/v1/platform/auth/account-profiles/select",
            seed.OrgToken,
            new { accountProfileId = personalProfileId });
        var selectPersonalResponse = await _client.SendAsync(selectPersonal);
        selectPersonalResponse.EnsureSuccessStatusCode();
        return (await selectPersonalResponse.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("sessionToken").GetString()!;
    }

    private async Task<string> SwitchToOrganizationAsync(MigrationSeed seed, string personalToken)
    {
        using var selectOrg = Authed(
            HttpMethod.Post,
            "/api/v1/platform/auth/account-profiles/select",
            personalToken,
            new { accountProfileId = seed.OrgProfileId });
        var selectOrgResponse = await _client.SendAsync(selectOrg);
        selectOrgResponse.EnsureSuccessStatusCode();
        return (await selectOrgResponse.Content.ReadFromJsonAsync<JsonElement>())
            .GetProperty("sessionToken").GetString()!;
    }

    private static object PreviewBody(Guid relationshipId, Guid contactId) =>
        new
        {
            includeContact = true,
            includeOpeningBalance = true,
            includeDueDatesAndNotes = true,
            sourceDisposition = "Archive",
            linkedParticipantConsentAcknowledged = false,
            selections = new[] { new { relationshipId, contactId } }
        };

    private async Task<(string Token, Guid UserId, string Email, string Password)> SeedPersonalUserAsync(string prefix)
    {
        var (userId, email, password) = await PlatformIntegrationTestUsers.RegisterPersonalWithPasswordAsync(_client, prefix);
        var login = await _client.PostAsJsonAsync("/api/v1/platform/auth/login", new { usernameOrEmail = email, password });
        login.EnsureSuccessStatusCode();
        var token = (await login.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
        return (token, userId, email, password);
    }

    private async Task<(Guid UserId, string Email, string Token)> SeedReadyPersonalUserAsync(string prefix)
    {
        var (token, userId, email, _) = await SeedPersonalUserAsync(prefix);
        await PlatformIntegrationTestUsers.SaveStaffReadyPersonalProfileAsync(_client, token);
        return (userId, email, token);
    }

    private async Task<Guid> ResolvePrimaryBusinessTypeIdAsync(string personalToken)
    {
        using var request = Authed(HttpMethod.Get, "/api/v1/personal/onboarding/business-types", personalToken);
        var response = await _client.SendAsync(request);
        response.EnsureSuccessStatusCode();
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        return body.EnumerateArray().First().GetProperty("id").GetGuid();
    }

    private static HttpRequestMessage Authed(HttpMethod method, string url, string token, object? body = null)
    {
        var request = new HttpRequestMessage(method, url);
        request.Headers.Add("X-ExItS-Session-Token", token);
        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return request;
    }

    private static string Unique(string prefix) =>
        $"{prefix}-{Guid.NewGuid():N}"[..Math.Min(32, prefix.Length + 1 + 32)].ToLowerInvariant();

    private async Task<int> CountOpeningBalancesAsync(Guid organizationId, Guid sourceRecordId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            SELECT COUNT(*)::int
            FROM platform.business_credit_opening_balances
            WHERE organization_id = @org AND source_record_id = @source
            """;
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("source", sourceRecordId);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<decimal> OpeningAmountAsync(Guid organizationId, Guid sourceRecordId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            SELECT amount
            FROM platform.business_credit_opening_balances
            WHERE organization_id = @org AND source_record_id = @source
            """;
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("source", sourceRecordId);
        return (decimal)(await cmd.ExecuteScalarAsync() ?? 0m);
    }

    private async Task<string> RelationshipStatusAsync(Guid relationshipId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT status FROM platform.personal_debt_relationships WHERE id = @id";
        cmd.Parameters.AddWithValue("id", relationshipId);
        return (string)(await cmd.ExecuteScalarAsync() ?? string.Empty);
    }

    private async Task<string> BatchStatusAsync(Guid batchId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT status FROM platform.personal_utang_migration_batches WHERE id = @id";
        cmd.Parameters.AddWithValue("id", batchId);
        return (string)(await cmd.ExecuteScalarAsync() ?? string.Empty);
    }

    private async Task<decimal> ConservationDifferenceAsync(MigrationSeed seed)
    {
        var destination = await OpeningAmountAsync(seed.OrganizationId, seed.RelationshipId);
        return destination - 750m;
    }

    private async Task InsertConflictingOpeningAsync(MigrationSeed seed, decimal amount)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        var customerId = Guid.NewGuid();
        var creditId = Guid.NewGuid();
        await using (var customer = connection.CreateCommand())
        {
            customer.CommandText =
                """
                INSERT INTO platform.business_customers
                    (id, organization_id, display_name, status, created_at_utc, updated_at_utc, owning_product_code)
                VALUES
                    (@id, @org, 'Conflict Customer', 'Active', NOW(), NOW(), 'pinoy-business-pos')
                """;
            customer.Parameters.AddWithValue("id", customerId);
            customer.Parameters.AddWithValue("org", seed.OrganizationId);
            await customer.ExecuteNonQueryAsync();
        }

        await using (var credit = connection.CreateCommand())
        {
            credit.CommandText =
                """
                INSERT INTO platform.credit_customers
                    (id, organization_id, business_customer_id, status, currency_code, created_at_utc, updated_at_utc)
                VALUES
                    (@id, @org, @customer, 'Active', 'PHP', NOW(), NOW())
                """;
            credit.Parameters.AddWithValue("id", creditId);
            credit.Parameters.AddWithValue("org", seed.OrganizationId);
            credit.Parameters.AddWithValue("customer", customerId);
            await credit.ExecuteNonQueryAsync();
        }

        await using var opening = connection.CreateCommand();
        opening.CommandText =
            """
            INSERT INTO platform.business_credit_opening_balances
                (id, organization_id, credit_customer_id, business_customer_id, amount, currency_code,
                 effective_date_utc, source_type, source_record_id, migration_batch_id, imported_by_user_id,
                 imported_at_utc, destination_product)
            VALUES
                (@id, @org, @credit, @customer, @amount, 'PHP', NOW(), 'PersonalDebtRelationship', @source,
                 @batch, @user, NOW(), 'pinoy-business-pos')
            """;
        opening.Parameters.AddWithValue("id", Guid.NewGuid());
        opening.Parameters.AddWithValue("org", seed.OrganizationId);
        opening.Parameters.AddWithValue("credit", creditId);
        opening.Parameters.AddWithValue("customer", customerId);
        opening.Parameters.AddWithValue("amount", amount);
        opening.Parameters.AddWithValue("source", seed.RelationshipId);
        opening.Parameters.AddWithValue("batch", seed.BatchId);
        opening.Parameters.AddWithValue("user", seed.UserId);
        await opening.ExecuteNonQueryAsync();
    }

    private async Task DeactivateUserAsync(Guid userId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = "UPDATE platform.platform_users SET status = 'Deactivated' WHERE id = @id";
        cmd.Parameters.AddWithValue("id", userId);
        await cmd.ExecuteNonQueryAsync();
    }

    private async Task<int> CountActiveLinksAsync(Guid organizationId, Guid userId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            SELECT COUNT(*)::int
            FROM platform.linked_customer_app_users
            WHERE organization_id = @org AND user_identity_id = @user AND status = 'Active'
            """;
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("user", userId);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<int> CountActiveBlocksAsync(Guid userId, Guid organizationId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            SELECT COUNT(*)::int
            FROM platform.personal_organization_connection_blocks
            WHERE personal_user_identity_id = @user AND organization_id = @org AND status = 'Active'
            """;
        cmd.Parameters.AddWithValue("user", userId);
        cmd.Parameters.AddWithValue("org", organizationId);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<int> CountAcceptedNotificationsAsync(Guid requestId)
    {
        await using var connection = new NpgsqlConnection(fixture.ConnectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            SELECT COUNT(*)::int
            FROM platform.organization_in_app_notifications
            WHERE related_id = @id AND related_type = 'CustomerLinkAccepted'
            """;
        cmd.Parameters.AddWithValue("id", requestId.ToString("D"));
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<string> CreateConsumerDatabaseAsync()
    {
        var builder = new NpgsqlConnectionStringBuilder(fixture.ConnectionString)
        {
            Database = "exits_consumer_b74"
        };
        await using var admin = new NpgsqlConnection(fixture.ConnectionString);
        await admin.OpenAsync();
        await using var exists = admin.CreateCommand();
        exists.CommandText = "SELECT 1 FROM pg_database WHERE datname = 'exits_consumer_b74'";
        var present = await exists.ExecuteScalarAsync();
        if (present is null)
        {
            await using var create = admin.CreateCommand();
            create.CommandText = "CREATE DATABASE exits_consumer_b74";
            await create.ExecuteNonQueryAsync();
        }

        return builder.ConnectionString;
    }

    private sealed record MigrationSeed(
        Guid UserId,
        string PersonalToken,
        string OrgToken,
        Guid OrgProfileId,
        Guid OrganizationId,
        Guid ContactId,
        Guid RelationshipId,
        Guid BatchId,
        Guid ConfirmationToken,
        string IdempotencyKey);

    private sealed record CustomerLinkSeed(
        Guid OrganizationId,
        string OwnerToken,
        Guid CustomerUserId,
        string CustomerEmail,
        string CustomerToken,
        Guid BusinessCustomerId,
        Guid RequestId,
        string AcceptToken,
        Guid LinkedUserIdentityId);

    private sealed class ControllableSagaHooks : IUtangMigrationSagaHooks
    {
        public bool FailDestination { get; set; }
        public bool CrashAfterDestination { get; set; }
        public bool FailLinkNotification { get; set; }
        public bool FailBlockWrite { get; set; }

        public void Reset()
        {
            FailDestination = false;
            CrashAfterDestination = false;
            FailLinkNotification = false;
            FailBlockWrite = false;
        }

        public Task BeforeDestinationCommitAsync(Guid batchId, CancellationToken cancellationToken = default)
        {
            if (FailDestination)
            {
                throw new InvalidOperationException("Destination unavailable.");
            }

            return Task.CompletedTask;
        }

        public Task AfterDestinationCommitAsync(Guid batchId, CancellationToken cancellationToken = default)
        {
            if (CrashAfterDestination)
            {
                throw new InvalidOperationException("Simulated crash after destination commit.");
            }

            return Task.CompletedTask;
        }

        public Task BeforeSourceDispositionAsync(Guid batchId, CancellationToken cancellationToken = default) =>
            Task.CompletedTask;

        public Task AfterPlatformLinkAcceptedAsync(Guid requestId, CancellationToken cancellationToken = default)
        {
            if (FailLinkNotification)
            {
                throw new InvalidOperationException("Consumer notification unavailable.");
            }

            return Task.CompletedTask;
        }

        public Task AfterDisconnectRevokedAsync(Guid organizationId, CancellationToken cancellationToken = default)
        {
            if (FailBlockWrite)
            {
                throw new InvalidOperationException("Consumer block store unavailable.");
            }

            return Task.CompletedTask;
        }
    }

    private sealed class WorkflowApiFactory(string connectionString, IUtangMigrationSagaHooks hooks)
        : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseSetting("ConnectionStrings:PlatformDatabase", connectionString);
            builder.UseEnvironment("Testing");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:PlatformDatabase"] = connectionString,
                    ["Security:EnforceHttps"] = "false",
                    ["PlatformAuthentication:External:TestingEndpointEnabled"] = "true",
                    ["PlatformAuthentication:Lifecycle:ExposeDebugTokens"] = "true",
                    ["LocalValidation:Enabled"] = "false",
                    ["LocalValidation:RunHostedSeed"] = "false"
                });
            });
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<IUtangMigrationSagaHooks>();
                services.AddSingleton(hooks);
            });
        }
    }
}

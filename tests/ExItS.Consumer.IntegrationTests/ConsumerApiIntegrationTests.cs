using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

public sealed class ConsumerApiIntegrationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private string _appConnectionString = string.Empty;
    private WebApplicationFactory<Program>? _factory;
    private FakePlatformIdentityClient _identity = new();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();
        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _container.GetConnectionString(),
            "exits_consumer_api",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            ownerRole: "exits_consumer_api_owner",
            appRole: "exits_consumer_api_app",
            backupRole: "exits_consumer_api_backup");
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(provisioned.OwnerConnectionString);
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString));
        await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);
        _appConnectionString = provisioned.AppConnectionString;

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", _appConnectionString);
            builder.UseSetting("PlatformAuth:BaseUrl", "http://127.0.0.1:9");
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.UseSetting("Consumer:MigrateOnStartup", "false");
            builder.ConfigureTestServices(services =>
            {
                services.RemoveAll<IPlatformIdentityClient>();
                services.AddSingleton<IPlatformIdentityClient>(_identity);
            });
        });
    }

    public async Task DisposeAsync()
    {
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }

        await _container.DisposeAsync();
    }

    [Fact]
    public async Task Health_and_ready_use_the_consumer_database()
    {
        var client = _factory!.CreateClient();
        var health = await client.GetAsync("/health");
        var ready = await client.GetAsync("/health/ready");
        Assert.Equal(HttpStatusCode.OK, health.StatusCode);
        Assert.Equal(HttpStatusCode.OK, ready.StatusCode);
        var payload = await ready.Content.ReadFromJsonAsync<ReadyResponse>();
        Assert.Equal("exits_consumer", payload!.Database);
    }

    [Fact]
    public async Task Anonymous_personal_routes_fail_closed()
    {
        var client = _factory!.CreateClient();
        var dashboard = await client.GetAsync("/api/v1/personal/dashboard");
        Assert.Equal(HttpStatusCode.Unauthorized, dashboard.StatusCode);
    }

    [Fact]
    public async Task Staff_and_disabled_identities_cannot_write_consumer_rows()
    {
        var staff = await SendAsync(FakePlatformIdentityClient.StaffToken, HttpMethod.Post, "/api/v1/personal/utang/contacts", new { displayName = "Staff" });
        Assert.Equal(HttpStatusCode.Forbidden, staff.StatusCode);

        var disabled = await SendAsync(FakePlatformIdentityClient.DisabledToken, HttpMethod.Get, "/api/v1/personal/dashboard");
        Assert.Equal(HttpStatusCode.Unauthorized, disabled.StatusCode);
    }

    [Fact]
    public async Task Personal_caller_can_use_owned_routes_and_cannot_see_another_users_rows()
    {
        var created = await SendAsync(
            FakePlatformIdentityClient.PersonalToken,
            HttpMethod.Post,
            "/api/v1/personal/utang/contacts",
            new { displayName = "Lola", email = "lola@example.test" });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var contact = await created.Content.ReadFromJsonAsync<ConsumerContactDto>();
        Assert.NotNull(contact);

        var other = await SendAsync(
            FakePlatformIdentityClient.OtherPersonalToken,
            HttpMethod.Get,
            $"/api/v1/personal/utang/contacts/{contact!.Id}");
        Assert.Equal(HttpStatusCode.NotFound, other.StatusCode);

        var dashboard = await SendAsync(FakePlatformIdentityClient.PersonalToken, HttpMethod.Get, "/api/v1/personal/dashboard");
        Assert.Equal(HttpStatusCode.OK, dashboard.StatusCode);
        var dto = await dashboard.Content.ReadFromJsonAsync<ConsumerDashboardDto>();
        Assert.Equal(1, dto!.ContactCount);
        Assert.False(dto.OrdersAvailable);
    }

    [Fact]
    public async Task Loan_without_notes_is_rejected_and_settlement_clears_balance()
    {
        var contactResponse = await SendAsync(
            FakePlatformIdentityClient.PersonalToken,
            HttpMethod.Post,
            "/api/v1/personal/utang/contacts",
            new { displayName = "Borrower" });
        var contact = await contactResponse.Content.ReadFromJsonAsync<ConsumerContactDto>();

        var missingNotes = await SendAsync(
            FakePlatformIdentityClient.PersonalToken,
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            new { debtorContactId = contact!.Id, initialLoanAmount = 25.5m });
        Assert.Equal(HttpStatusCode.BadRequest, missingNotes.StatusCode);

        var created = await SendAsync(
            FakePlatformIdentityClient.PersonalToken,
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            new { debtorContactId = contact.Id, initialLoanAmount = 25.5m, initialLoanNotes = "Rice" });
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var relationship = await created.Content.ReadFromJsonAsync<ConsumerRelationshipDto>();
        Assert.Equal(25.5m, relationship!.CurrentBalance);

        var settled = await SendAsync(
            FakePlatformIdentityClient.PersonalToken,
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{relationship.Id}/settle",
            new { expectedVersion = relationship.Version, notes = "Paid" });
        Assert.Equal(HttpStatusCode.OK, settled.StatusCode);
        var after = await settled.Content.ReadFromJsonAsync<ConsumerRelationshipDto>();
        Assert.Equal(0m, after!.CurrentBalance);
    }

    [Fact]
    public async Task Organization_block_fails_closed_when_platform_lookup_is_unavailable()
    {
        _identity.OrganizationLookupUnavailable = true;
        try
        {
            var response = await SendAsync(
                FakePlatformIdentityClient.PersonalToken,
                HttpMethod.Post,
                $"/api/v1/personal/blocked-businesses/{Guid.NewGuid():D}");
            Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        }
        finally
        {
            _identity.OrganizationLookupUnavailable = false;
        }
    }

    [Fact]
    public async Task Concurrent_workers_deliver_a_due_reminder_once()
    {
        var owner = FakePlatformIdentityClient.PersonalUserId;
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_appConnectionString)))
        {
            var store = new ConsumerStore(db);
            await store.EnsureProfileAsync(owner, DateTimeOffset.UtcNow, CancellationToken.None);
            var contact = await store.CreateContactAsync(
                owner,
                new CreateConsumerContactRequest("Due", null, null),
                DateTimeOffset.UtcNow,
                CancellationToken.None);
            var relationship = await store.CreateRelationshipAsync(
                owner,
                new CreateConsumerRelationshipRequest(null, null, null, contact.Value!.Id, "PHP", null, 10m, "Due"),
                DateTimeOffset.UtcNow,
                CancellationToken.None);
            await store.CreateReminderAsync(
                owner,
                relationship.Value!.Id,
                new CreateConsumerReminderRequest("OneTime", DateTimeOffset.UtcNow.AddMinutes(-1), "Pay", "Owner"),
                DateTimeOffset.UtcNow,
                CancellationToken.None);
        }

        var first = DeliverAsync("worker-a");
        var second = DeliverAsync("worker-b");
        var counts = await Task.WhenAll(first, second);
        Assert.Equal(1, counts.Sum());

        await using var verify = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_appConnectionString));
        Assert.Equal(1, await verify.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == owner && x.RelatedType == "PersonalReminder"));
        Assert.Equal(1, await verify.PersonalNotificationDeliveries.CountAsync(x => x.RecipientUserIdentityId == owner && x.DeliveryKey != null));
    }

    [Fact]
    public async Task Worker_lease_migration_rolls_back_and_reapplies()
    {
        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _container.GetConnectionString(),
            "exits_consumer_lease",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            ownerRole: "exits_consumer_lease_owner",
            appRole: "exits_consumer_lease_app",
            backupRole: "exits_consumer_lease_backup");
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString));
        await db.Database.MigrateAsync();
        Assert.False(db.Database.HasPendingModelChanges());

        await using var connection = new Npgsql.NpgsqlConnection(provisioned.OwnerConnectionString);
        await connection.OpenAsync();
        await using (var columns = connection.CreateCommand())
        {
            columns.CommandText =
                """
                SELECT count(*) FROM information_schema.columns
                WHERE table_schema = 'consumer'
                  AND (
                    (table_name = 'personal_reminders' AND column_name IN ('lease_owner', 'lease_until_utc'))
                    OR (table_name = 'personal_todos' AND column_name IN ('lease_owner', 'lease_until_utc', 'reminder_delivery_attempt_count'))
                    OR (table_name = 'personal_notification_deliveries' AND column_name = 'delivery_key')
                  );
                """;
            Assert.Equal(6L, (long)(await columns.ExecuteScalarAsync())!);
        }

        var migrator = Microsoft.EntityFrameworkCore.Infrastructure.AccessorExtensions.GetService<Microsoft.EntityFrameworkCore.Migrations.IMigrator>(db);
        await migrator.MigrateAsync("20261224082046_AddConsumerSupportingIndexes");
        await using (var gone = connection.CreateCommand())
        {
            gone.CommandText =
                """
                SELECT count(*) FROM information_schema.columns
                WHERE table_schema = 'consumer' AND column_name = 'lease_owner';
                """;
            Assert.Equal(0L, (long)(await gone.ExecuteScalarAsync())!);
        }

        await migrator.MigrateAsync();
        Assert.False(db.Database.HasPendingModelChanges());
    }

    private async Task<int> DeliverAsync(string workerId)
    {
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_appConnectionString));
        var store = new ConsumerStore(db);
        return await store.DeliverDueWorkAsync(workerId, DateTimeOffset.UtcNow, 50, CancellationToken.None);
    }

    private async Task<HttpResponseMessage> SendAsync(string token, HttpMethod method, string path, object? body = null)
    {
        var client = _factory!.CreateClient();
        using var request = new HttpRequestMessage(method, path);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return await client.SendAsync(request);
    }

    private sealed record ReadyResponse(string Status, string Database);
}

internal sealed class FakePlatformIdentityClient : IPlatformIdentityClient
{
    public const string PersonalToken = "personal-token";
    public const string OtherPersonalToken = "other-personal-token";
    public const string StaffToken = "staff-token";
    public const string DisabledToken = "disabled-token";
    public static readonly Guid PersonalUserId = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1");
    public static readonly Guid OtherPersonalUserId = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2");
    public static readonly Guid StaffUserId = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1");
    public static readonly Guid DisabledUserId = Guid.Parse("cccccccc-cccc-cccc-cccc-ccccccccccc1");
    public static readonly Guid PersonalProfileId = Guid.Parse("dddddddd-dddd-dddd-dddd-ddddddddddd1");
    public static readonly Guid OtherProfileId = Guid.Parse("dddddddd-dddd-dddd-dddd-ddddddddddd2");
    public static readonly Guid StaffProfileId = Guid.Parse("dddddddd-dddd-dddd-dddd-ddddddddddd3");

    public bool OrganizationLookupUnavailable { get; set; }

    public Task<PlatformCallerSession?> ResolveCallerAsync(
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        PlatformCallerSession session = credentials.BearerToken switch
        {
            PersonalToken => new PlatformCallerSession(PersonalUserId, PersonalProfileId, "Personal", null, "Ana", "ana@example.test", "ana", true),
            OtherPersonalToken => new PlatformCallerSession(OtherPersonalUserId, OtherProfileId, "Personal", null, "Ben", "ben@example.test", "ben", true),
            StaffToken => new PlatformCallerSession(StaffUserId, StaffProfileId, "Organization", Guid.NewGuid(), "Staff", "staff@example.test", "staff", true),
            DisabledToken => new PlatformCallerSession(DisabledUserId, PersonalProfileId, "Personal", null, "Off", "off@example.test", "off", false),
            _ => new PlatformCallerSession(Guid.Empty, null, string.Empty, null, null, null, null, false)
        };
        return Task.FromResult<PlatformCallerSession?>(session);
    }

    public async Task<ConsumerIdentitySnapshot?> GetIdentitySnapshotAsync(
        Guid identityId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        var caller = await ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
        return caller is { Active: true } && caller.UserId == identityId
            ? new ConsumerIdentitySnapshot(caller.UserId, caller.AccountClass, caller.HomeOrganizationId, false)
            : null;
    }

    public Task<ConsumerOrganizationSnapshot?> GetOrganizationSnapshotAsync(
        Guid organizationId,
        PlatformCallerCredentials credentials,
        CancellationToken cancellationToken = default)
    {
        if (OrganizationLookupUnavailable)
        {
            throw new InvalidOperationException("Platform organization lookup is unavailable.");
        }

        return Task.FromResult<ConsumerOrganizationSnapshot?>(
            organizationId == Guid.Empty ? null : new ConsumerOrganizationSnapshot(organizationId));
    }

    public Task<bool> IsRecipientIdentityEligibleAsync(
        Guid identityId,
        string? knownPublicUserId = null,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(identityId == PersonalUserId || identityId == OtherPersonalUserId);
}

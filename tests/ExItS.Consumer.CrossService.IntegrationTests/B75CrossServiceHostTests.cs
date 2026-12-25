using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text.Json;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ExItS.Consumer.CrossService.IntegrationTests;

public sealed class B75CrossServiceHostTests : IAsyncLifetime
{
    private const string StrongS2SToken = "b75-combined-consumer-s2s-secret-0123456789abcd";
    private const string PreviousS2SToken = "b75-previous-consumer-s2s-secret-0123456789abcd";
    private const string ConsumerHost = "one.exits.localhost:2130";
    private const string BusinessHost = "pos.exits.localhost:2031";

    private DisposablePostgres18? _platformContainer;
    private DisposablePostgres18? _consumerContainer;
    private readonly List<Process> _spawned = [];
    private Process? _consumerProcess;
    private Process? _platformProcess;
    private string _platformUrl = string.Empty;
    private string _consumerUrl = string.Empty;
    private string _consumerOwnerCs = string.Empty;
    private string _consumerAppCs = string.Empty;
    private string _platformCs = string.Empty;

    public async Task InitializeAsync()
    {
        var started = await Task.WhenAll(
            DisposablePostgres18.StartAsync("exits_platform_b75"),
            DisposablePostgres18.StartAsync("exits_consumer_admin"));
        _platformContainer = started[0];
        _consumerContainer = started[1];
        _platformCs = _platformContainer.GetConnectionString();
        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _consumerContainer.GetConnectionString(),
            "exits_consumer",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        _consumerOwnerCs = provisioned.OwnerConnectionString;
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(_consumerOwnerCs);
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerOwnerCs)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(_consumerOwnerCs, provisioned.AppRole);
        _consumerAppCs = provisioned.AppConnectionString;
        await StartHostsAsync();
    }

    private async Task StartHostsAsync()
    {
        Exception? last = null;
        for (var attempt = 0; attempt < 8; attempt++)
        {
            _consumerUrl = $"http://127.0.0.1:{LoopbackPort.Allocate()}";
            _platformUrl = $"http://127.0.0.1:{LoopbackPort.Allocate()}";
            try
            {
                await StartConsumerAsync(_consumerAppCs, _consumerUrl, _platformUrl, workersEnabled: true);
                await StartPlatformAsync(_platformUrl, _consumerUrl);
                return;
            }
            catch (Exception ex) when (LoopbackPort.IsBindFailure(ex))
            {
                last = ex;
                await StopSpawnedHostsAsync();
            }
        }

        throw last ?? new InvalidOperationException("Unable to bind disposable Consumer and Platform API hosts.");
    }

    private async Task StopSpawnedHostsAsync()
    {
        foreach (var proc in _spawned.ToArray())
        {
            await StopAsync(proc);
        }

        _spawned.Clear();
        _consumerProcess = null;
        _platformProcess = null;
    }

    public async Task DisposeAsync()
    {
        foreach (var proc in _spawned)
        {
            await StopAsync(proc);
        }

        if (_platformContainer is not null)
        {
            await _platformContainer.DisposeAsync();
        }

        if (_consumerContainer is not null)
        {
            await _consumerContainer.DisposeAsync();
        }
    }

    [Fact]
    public async Task Internal_workflow_endpoints_reject_anonymous_header_only_and_wrong_scope()
    {
        using var consumer = CreateClient(_consumerUrl);
        using var platform = CreateClient(_platformUrl);

        using var anonymous = new HttpRequestMessage(HttpMethod.Post, "/api/v1/internal/workflows/utang-source/read")
        {
            Content = JsonContent.Create(new { batchId = Guid.NewGuid(), ownerUserIdentityId = Guid.NewGuid(), organizationId = Guid.NewGuid(), relationshipId = Guid.NewGuid() })
        };
        Assert.Equal(HttpStatusCode.Unauthorized, (await consumer.SendAsync(anonymous)).StatusCode);

        using var headerOnly = AuthorizedConsumer(HttpMethod.Get, $"/api/v1/internal/workflows/organization-blocks/{Guid.NewGuid():D}/{Guid.NewGuid():D}", includeToken: false);
        headerOnly.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "platform-api");
        headerOnly.Headers.TryAddWithoutValidation("X-ExItS-Internal-Scope", "consumer.workflow.blocks.read");
        Assert.Equal(HttpStatusCode.Unauthorized, (await consumer.SendAsync(headerOnly)).StatusCode);

        using var wrongScope = AuthorizedConsumer(HttpMethod.Post, "/api/v1/internal/workflows/utang-source/read");
        wrongScope.Headers.Remove("X-ExItS-Internal-Scope");
        wrongScope.Headers.TryAddWithoutValidation("X-ExItS-Internal-Scope", "consumer.workflow.events.receive");
        wrongScope.Content = JsonContent.Create(new { batchId = Guid.NewGuid(), ownerUserIdentityId = Guid.NewGuid(), organizationId = Guid.NewGuid(), relationshipId = Guid.NewGuid() });
        Assert.Equal(HttpStatusCode.Forbidden, (await consumer.SendAsync(wrongScope)).StatusCode);

        using var platformAnon = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/internal/workflows/consumer-events")
        {
            Content = JsonContent.Create(new { eventId = Guid.NewGuid(), eventType = "UtangSourceDispositionApplied", aggregateId = Guid.NewGuid(), payloadJson = "{}" })
        };
        Assert.Equal(HttpStatusCode.Unauthorized, (await platform.SendAsync(platformAnon)).StatusCode);
    }

    [Fact]
    public async Task Previous_rotated_token_is_accepted_and_block_probe_reads_consumer_authority()
    {
        var personalId = Guid.NewGuid();
        var organizationId = Guid.NewGuid();
        await using (var conn = new NpgsqlConnection(_consumerOwnerCs))
        {
            await conn.OpenAsync();
            await using var cmd = conn.CreateCommand();
            cmd.CommandText =
                """
                INSERT INTO consumer.personal_organization_connection_blocks
                    (id, personal_user_identity_id, organization_id, status, blocked_at_utc, updated_at_utc)
                VALUES (@id, @personal, @org, 'Active', @now, @now);
                """;
            cmd.Parameters.AddWithValue("id", Guid.NewGuid());
            cmd.Parameters.AddWithValue("personal", personalId);
            cmd.Parameters.AddWithValue("org", organizationId);
            cmd.Parameters.AddWithValue("now", DateTimeOffset.UtcNow);
            await cmd.ExecuteNonQueryAsync();
        }

        using var consumer = CreateClient(_consumerUrl);
        using var probe = AuthorizedConsumer(
            HttpMethod.Get,
            $"/api/v1/internal/workflows/organization-blocks/{personalId:D}/{organizationId:D}",
            token: PreviousS2SToken);
        using var probeRes = await consumer.SendAsync(probe);
        Assert.Equal(HttpStatusCode.OK, probeRes.StatusCode);
        var body = await probeRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(body.GetProperty("blocked").GetBoolean());
    }

    [Fact]
    public async Task Pinoy_one_personal_contract_is_served_by_combined_consumer_api()
    {
        using var platform = CreateClient(_platformUrl);
        using var consumer = CreateClient(_consumerUrl);
        var user = await RegisterAndMintBearerAsync(platform, "Pinoy One Contract");

        using var me = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me");
        me.Headers.Host = ConsumerHost;
        me.Headers.Authorization = new AuthenticationHeaderValue("Bearer", user.BearerToken);
        using var meRes = await consumer.SendAsync(me);
        Assert.Equal(HttpStatusCode.OK, meRes.StatusCode);

        using var dashboard = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        dashboard.Headers.Host = ConsumerHost;
        dashboard.Headers.Authorization = new AuthenticationHeaderValue("Bearer", user.BearerToken);
        using var dashboardRes = await consumer.SendAsync(dashboard);
        Assert.Equal(HttpStatusCode.OK, dashboardRes.StatusCode);
    }

    [Fact]
    public async Task Opening_balance_migration_conserves_value_and_replays_idempotently()
    {
        using var platform = CreateClient(_platformUrl);
        var seeded = await SeedMigratableBusinessAsync(platform, "openbal", includeOpeningBalance: true);
        using var exec = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seeded.OrganizationId}/utang-migrations",
            seeded.OrgToken,
            new { batchId = seeded.BatchId, confirmationToken = seeded.ConfirmationToken, idempotencyKey = seeded.IdempotencyKey });
        using var execRes = await platform.SendAsync(exec);
        var execBody = await execRes.Content.ReadAsStringAsync();
        Assert.True(execRes.IsSuccessStatusCode, execBody);
        var execJson = JsonDocument.Parse(execBody).RootElement;
        Assert.Equal(750m, execJson.GetProperty("items")[0].GetProperty("openingBalanceAmount").GetDecimal());

        await WaitForConsumerDispositionAsync(seeded.RelationshipId, "Transferred");
        Assert.Equal(1, await CountOpeningBalancesAsync(seeded.OrganizationId, seeded.RelationshipId));
        Assert.Equal(750.0000m, await OpeningTotalAsync(seeded.OrganizationId));
        Assert.Equal(0, await CountPosLedgerRowsAsync());

        using var replay = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seeded.OrganizationId}/utang-migrations",
            seeded.OrgToken,
            new { batchId = seeded.BatchId, confirmationToken = seeded.ConfirmationToken, idempotencyKey = seeded.IdempotencyKey });
        using var replayRes = await platform.SendAsync(replay);
        replayRes.EnsureSuccessStatusCode();
        var replayJson = await replayRes.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(replayJson.GetProperty("idempotentReplay").GetBoolean());
        Assert.Equal(1, await CountOpeningBalancesAsync(seeded.OrganizationId, seeded.RelationshipId));
    }

    [Fact]
    public async Task Contact_only_migration_creates_one_business_customer_without_opening_balance()
    {
        using var platform = CreateClient(_platformUrl);
        var seeded = await SeedMigratableBusinessAsync(platform, "contact", includeOpeningBalance: false);
        using var exec = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seeded.OrganizationId}/utang-migrations",
            seeded.OrgToken,
            new { batchId = seeded.BatchId, confirmationToken = seeded.ConfirmationToken, idempotencyKey = seeded.IdempotencyKey });
        using var execRes = await platform.SendAsync(exec);
        var execBody = await execRes.Content.ReadAsStringAsync();
        Assert.True(execRes.IsSuccessStatusCode, execBody);
        Assert.Equal(0, await CountOpeningBalancesAsync(seeded.OrganizationId, seeded.RelationshipId));
        Assert.Equal(1, await CountBusinessCustomersAsync(seeded.OrganizationId));
    }

    [Fact]
    public async Task Concurrent_source_reservation_admits_exactly_one_winner()
    {
        using var consumer = CreateClient(_consumerUrl);
        var owner = Guid.NewGuid();
        var relationshipId = Guid.NewGuid();
        var contactId = Guid.NewGuid();
        await SeedConsumerRelationshipAsync(owner, contactId, relationshipId, 525.5000m);

        var read = await ReadSnapshotAsync(consumer, owner, relationshipId, Guid.NewGuid(), Guid.NewGuid());
        Assert.NotNull(read);

        var item = new
        {
            itemId = Guid.NewGuid(),
            relationshipId,
            snapshotHash = "",
            destinationCreditCustomerId = (Guid?)null
        };
        var first = ReserveAsync(consumer, Guid.NewGuid(), owner, Guid.NewGuid(), "MarkTransferred", [item]);
        var second = ReserveAsync(consumer, Guid.NewGuid(), owner, Guid.NewGuid(), "MarkTransferred", [item]);
        var results = await Task.WhenAll(first, second);
        Assert.Equal(1, results.Count(x => x));
    }

    [Fact]
    public async Task Destination_commit_survives_consumer_outage_and_recover_preserves_one_opening_balance()
    {
        using var platform = CreateClient(_platformUrl);
        Assert.NotNull(_platformProcess);
        await StopAsync(_platformProcess!);
        _spawned.Remove(_platformProcess!);
        _platformProcess = null;

        await using var proxy = await ConsumerDispositionFaultProxy.StartAsync(_consumerUrl);
        proxy.FailDisposition = true;
        await StartPlatformAsync(_platformUrl, _consumerUrl, proxy.Prefix);
        using var platformAfterRestart = CreateClient(_platformUrl);
        var seeded = await SeedMigratableBusinessAsync(platformAfterRestart, "recover", includeOpeningBalance: true);

        using var exec = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seeded.OrganizationId}/utang-migrations",
            seeded.OrgToken,
            new { batchId = seeded.BatchId, confirmationToken = seeded.ConfirmationToken, idempotencyKey = seeded.IdempotencyKey });
        using var execRes = await platformAfterRestart.SendAsync(exec);
        Assert.False(execRes.IsSuccessStatusCode);
        Assert.Equal(1, await CountOpeningBalancesAsync(seeded.OrganizationId, seeded.RelationshipId));
        Assert.Equal(750.0000m, await OpeningTotalAsync(seeded.OrganizationId));
        Assert.Equal("SourceDispositionFailed", await BatchStatusAsync(seeded.BatchId));

        proxy.FailDisposition = false;
        using var recover = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seeded.OrganizationId}/utang-migrations/recover",
            seeded.OrgToken);
        using var recoverRes = await platformAfterRestart.SendAsync(recover);
        var recoverBody = await recoverRes.Content.ReadAsStringAsync();
        Assert.True(recoverRes.IsSuccessStatusCode, recoverBody);
        await WaitForConsumerDispositionAsync(seeded.RelationshipId, "Transferred");
        Assert.Equal("Executed", await BatchStatusAsync(seeded.BatchId));
        Assert.Equal(1, await CountOpeningBalancesAsync(seeded.OrganizationId, seeded.RelationshipId));
        Assert.Equal(0, await CountPosLedgerRowsAsync());
    }

    [Fact]
    public async Task Duplicate_consumer_disposition_event_is_idempotent()
    {
        using var platform = CreateClient(_platformUrl);
        var seeded = await SeedMigratableBusinessAsync(platform, "duplex", includeOpeningBalance: true);
        using var exec = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{seeded.OrganizationId}/utang-migrations",
            seeded.OrgToken,
            new { batchId = seeded.BatchId, confirmationToken = seeded.ConfirmationToken, idempotencyKey = seeded.IdempotencyKey });
        (await platform.SendAsync(exec)).EnsureSuccessStatusCode();
        await WaitForConsumerDispositionAsync(seeded.RelationshipId, "Transferred");

        var outbound = await ReadLatestDispositionEventAsync(seeded.BatchId);
        using var first = AuthorizedPlatformEvent(outbound);
        using var firstRes = await platform.SendAsync(first);
        var firstBody = await firstRes.Content.ReadAsStringAsync();
        Assert.True(firstRes.IsSuccessStatusCode, firstBody);
        using var second = AuthorizedPlatformEvent(outbound);
        using var secondRes = await platform.SendAsync(second);
        var secondBody = await secondRes.Content.ReadAsStringAsync();
        Assert.True(secondRes.IsSuccessStatusCode, secondBody);
        var secondJson = JsonDocument.Parse(secondBody).RootElement;
        Assert.False(secondJson.GetProperty("accepted").GetBoolean());
        Assert.Equal(1, await CountOpeningBalancesAsync(seeded.OrganizationId, seeded.RelationshipId));
        Assert.Equal("Executed", await BatchStatusAsync(seeded.BatchId));
    }

    [Fact]
    public async Task Customer_link_accept_revoke_and_consumer_block_fail_closed()
    {
        using var platform = CreateClient(_platformUrl);
        var owner = await RegisterAndMintBearerAsync(platform, "Link Owner");
        var ownerSession = await LoginSessionAsync(platform, owner.Email, owner.Password);
        await SaveReadyProfileAsync(platform, ownerSession);
        var businessTypeId = await ResolveBusinessTypeIdAsync(platform, ownerSession);
        using var startReq = Authed(
            HttpMethod.Post,
            "/api/v1/personal/start-business",
            ownerSession,
            new { displayName = "Link Biz", slug = Unique("linkbiz"), primaryBusinessTypeId = businessTypeId });
        using var startResp = await platform.SendAsync(startReq);
        var startBody = await startResp.Content.ReadAsStringAsync();
        Assert.True(startResp.IsSuccessStatusCode, startBody);
        var startJson = JsonDocument.Parse(startBody).RootElement;
        var orgId = startJson.GetProperty("organizationId").GetGuid();
        var orgToken = startJson.GetProperty("sessionToken").GetString()!;

        var customer = await RegisterAndMintBearerAsync(platform, "Link Customer");
        var customerSession = await LoginSessionAsync(platform, customer.Email, customer.Password);
        await SaveReadyProfileAsync(platform, customerSession);

        using var createCustomer = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/customers",
            orgToken,
            new { displayName = "Store Customer", email = customer.Email, owningProductCode = "pinoybusinesspos" });
        using var createdRes = await platform.SendAsync(createCustomer);
        var createdBody = await createdRes.Content.ReadAsStringAsync();
        Assert.True(createdRes.IsSuccessStatusCode, createdBody);
        var customerId = JsonDocument.Parse(createdBody).RootElement.GetProperty("id").GetGuid();

        using var linkRequest = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/customers/{customerId}/link-requests",
            orgToken,
            new { email = customer.Email });
        using var linkRes = await platform.SendAsync(linkRequest);
        var linkBody = await linkRes.Content.ReadAsStringAsync();
        Assert.True(linkRes.IsSuccessStatusCode, linkBody);
        var linkJson = JsonDocument.Parse(linkBody).RootElement;
        var acceptToken = linkJson.GetProperty("acceptToken").GetString();
        Assert.False(string.IsNullOrWhiteSpace(acceptToken));

        using var accept = Authed(
            HttpMethod.Post,
            "/api/v1/organizations/customer-link-requests/accept",
            customerSession,
            new { token = acceptToken });
        using var acceptRes = await platform.SendAsync(accept);
        var acceptBody = await acceptRes.Content.ReadAsStringAsync();
        Assert.True(acceptRes.IsSuccessStatusCode, acceptBody);
        Assert.Equal(1, await CountActiveLinksAsync(orgId, customer.UserId));

        var linkedId = await ActiveLinkedCustomerIdAsync(orgId, customer.UserId);
        using var unlink = Authed(
            HttpMethod.Post,
            $"/api/v1/personal/linked-merchants/{linkedId}/unlink",
            customerSession);
        using var unlinkRes = await platform.SendAsync(unlink);
        var unlinkBody = await unlinkRes.Content.ReadAsStringAsync();
        Assert.True(unlinkRes.IsSuccessStatusCode, unlinkBody);
        Assert.Equal(0, await CountActiveLinksAsync(orgId, customer.UserId));

        await InsertConsumerBlockAsync(customer.UserId, orgId);
        using var consumer = CreateClient(_consumerUrl);
        using var blockedProbe = AuthorizedConsumer(
            HttpMethod.Get,
            $"/api/v1/internal/workflows/organization-blocks/{customer.UserId:D}/{orgId:D}");
        using var blockedProbeRes = await consumer.SendAsync(blockedProbe);
        Assert.Equal(HttpStatusCode.OK, blockedProbeRes.StatusCode);
        Assert.True((await blockedProbeRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("blocked").GetBoolean());

        using var blockedRequest = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/customers/{customerId}/link-requests",
            orgToken,
            new { email = customer.Email });
        using var blockedRes = await platform.SendAsync(blockedRequest);
        Assert.False(blockedRes.IsSuccessStatusCode);
        Assert.Equal(0, await CountActiveLinksAsync(orgId, customer.UserId));
    }

    [Fact]
    public async Task Suspended_recipient_is_ineligible_on_authenticated_platform_probe()
    {
        using var platform = CreateClient(_platformUrl);
        var user = await RegisterAndMintBearerAsync(platform, "Suspended");
        await using (var conn = new NpgsqlConnection(_platformCs))
        {
            await conn.OpenAsync();
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = "UPDATE platform.platform_users SET status = 'Suspended' WHERE id = @id;";
            cmd.Parameters.AddWithValue("id", user.UserId);
            Assert.Equal(1, await cmd.ExecuteNonQueryAsync());
        }

        using var probe = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/v1/platform/internal/identities/{user.UserId:D}/eligibility");
        probe.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", StrongS2SToken);
        probe.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "consumer-api");
        probe.Headers.Authorization = new AuthenticationHeaderValue("Bearer", StrongS2SToken);
        using var probeRes = await platform.SendAsync(probe);
        var probeBody = await probeRes.Content.ReadAsStringAsync();
        Assert.True(probeRes.IsSuccessStatusCode, probeBody);
        var json = JsonDocument.Parse(probeBody).RootElement;
        Assert.False(json.GetProperty("eligibleForConsumer").GetBoolean());
        Assert.True(json.GetProperty("isDisabled").GetBoolean());
    }

    private async Task<MigrationSeed> SeedMigratableBusinessAsync(HttpClient platform, string prefix, bool includeOpeningBalance)
    {
        var user = await RegisterAndMintBearerAsync(platform, prefix);
        var personalToken = await LoginSessionAsync(platform, user.Email, user.Password);
        await SaveReadyProfileAsync(platform, personalToken);

        var businessTypeId = await ResolveBusinessTypeIdAsync(platform, personalToken);
        using var startReq = Authed(
            HttpMethod.Post,
            "/api/v1/personal/start-business",
            personalToken,
            new { displayName = prefix + " Biz", slug = Unique(prefix), primaryBusinessTypeId = businessTypeId });
        using var startResp = await platform.SendAsync(startReq);
        var startBody = await startResp.Content.ReadAsStringAsync();
        Assert.True(startResp.IsSuccessStatusCode, startBody);
        var startJson = JsonDocument.Parse(startBody).RootElement;
        var orgId = startJson.GetProperty("organizationId").GetGuid();
        var orgToken = startJson.GetProperty("sessionToken").GetString()!;

        var contactId = Guid.NewGuid();
        var relationshipId = Guid.NewGuid();
        await SeedConsumerRelationshipAsync(user.UserId, contactId, relationshipId, 750.0000m);

        using var previewReq = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations/preview",
            orgToken,
            new
            {
                includeContact = true,
                includeOpeningBalance,
                sourceDisposition = includeOpeningBalance ? "MarkTransferred" : "Retain",
                selections = new[] { new { relationshipId, contactId } }
            });
        using var previewResp = await platform.SendAsync(previewReq);
        var previewBody = await previewResp.Content.ReadAsStringAsync();
        Assert.True(previewResp.IsSuccessStatusCode, previewBody);
        var preview = JsonDocument.Parse(previewBody).RootElement;
        return new MigrationSeed(
            orgId,
            orgToken,
            relationshipId,
            preview.GetProperty("batchId").GetGuid(),
            preview.GetProperty("confirmationToken").GetGuid(),
            Unique(prefix + "-exec"));
    }

    private async Task SeedConsumerRelationshipAsync(Guid owner, Guid contactId, Guid relationshipId, decimal balance)
    {
        var now = DateTimeOffset.UtcNow;
        await using var conn = new NpgsqlConnection(_consumerOwnerCs);
        await conn.OpenAsync();
        await using var c = conn.CreateCommand();
        c.CommandText =
            """
            INSERT INTO consumer.personal_contacts
                (id, owner_user_identity_id, display_name, email, phone, status, is_deleted, created_at_utc, updated_at_utc)
            VALUES (@id, @owner, 'B75 Contact', @email, '+639171234567', 'Active', FALSE, @now, @now);
            """;
        c.Parameters.AddWithValue("id", contactId);
        c.Parameters.AddWithValue("owner", owner);
        c.Parameters.AddWithValue("email", $"b75-{contactId:N}@example.test");
        c.Parameters.AddWithValue("now", now);
        await c.ExecuteNonQueryAsync();

        await using var r = conn.CreateCommand();
        r.CommandText =
            """
            INSERT INTO consumer.personal_debt_relationships
                (id, ledger_owner_user_identity_id, creditor_user_identity_id, debtor_contact_id,
                 currency_code, current_balance, status, created_at_utc, updated_at_utc, aggregate_version)
            VALUES (@id, @owner, @owner, @contact, 'PHP', @balance, 'Active', @now, @now, 1);
            """;
        r.Parameters.AddWithValue("id", relationshipId);
        r.Parameters.AddWithValue("owner", owner);
        r.Parameters.AddWithValue("contact", contactId);
        r.Parameters.AddWithValue("balance", balance);
        r.Parameters.AddWithValue("now", now);
        await r.ExecuteNonQueryAsync();
    }

    private async Task<JsonElement?> ReadSnapshotAsync(
        HttpClient consumer,
        Guid owner,
        Guid relationshipId,
        Guid batchId,
        Guid organizationId)
    {
        using var req = AuthorizedConsumer(HttpMethod.Post, "/api/v1/internal/workflows/utang-source/read");
        req.Content = JsonContent.Create(new
        {
            batchId,
            ownerUserIdentityId = owner,
            organizationId,
            relationshipId
        });
        using var res = await consumer.SendAsync(req);
        if (res.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        res.EnsureSuccessStatusCode();
        return await res.Content.ReadFromJsonAsync<JsonElement>();
    }

    private async Task<bool> ReserveAsync(
        HttpClient consumer,
        Guid batchId,
        Guid owner,
        Guid organizationId,
        string disposition,
        object[] items)
    {
        using var req = AuthorizedConsumer(HttpMethod.Post, "/api/v1/internal/workflows/utang-source/reserve");
        req.Content = JsonContent.Create(new
        {
            batchId,
            ownerUserIdentityId = owner,
            organizationId,
            disposition,
            items
        });
        using var res = await consumer.SendAsync(req);
        return res.IsSuccessStatusCode;
    }

    private async Task WaitForConsumerDispositionAsync(Guid relationshipId, string expectedStatus)
    {
        var deadline = DateTimeOffset.UtcNow.AddSeconds(30);
        while (DateTimeOffset.UtcNow < deadline)
        {
            await using var conn = new NpgsqlConnection(_consumerOwnerCs);
            await conn.OpenAsync();
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT status FROM consumer.personal_debt_relationships WHERE id = @id";
            cmd.Parameters.AddWithValue("id", relationshipId);
            var status = Convert.ToString(await cmd.ExecuteScalarAsync());
            if (string.Equals(status, expectedStatus, StringComparison.Ordinal))
            {
                return;
            }

            await Task.Delay(250);
        }

        throw new TimeoutException($"Consumer relationship {relationshipId} did not reach {expectedStatus}.");
    }

    private async Task<int> CountOpeningBalancesAsync(Guid organizationId, Guid sourceRecordId)
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText =
            """
            SELECT COUNT(*)::int FROM platform.business_credit_opening_balances
            WHERE organization_id = @org AND source_record_id = @src;
            """;
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("src", sourceRecordId);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<decimal> OpeningTotalAsync(Guid organizationId)
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT COALESCE(SUM(amount),0) FROM platform.business_credit_opening_balances WHERE organization_id = @org;";
        cmd.Parameters.AddWithValue("org", organizationId);
        return Convert.ToDecimal(await cmd.ExecuteScalarAsync());
    }

    private async Task<int> CountBusinessCustomersAsync(Guid organizationId)
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*)::int FROM platform.business_customers WHERE organization_id = @org;";
        cmd.Parameters.AddWithValue("org", organizationId);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<string?> BatchStatusAsync(Guid batchId)
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT status FROM platform.personal_utang_migration_batches WHERE id = @id;";
        cmd.Parameters.AddWithValue("id", batchId);
        return Convert.ToString(await cmd.ExecuteScalarAsync());
    }

    private async Task<(Guid EventId, string EventType, Guid AggregateId, string PayloadJson)> ReadLatestDispositionEventAsync(Guid batchId)
    {
        await using var conn = new NpgsqlConnection(_consumerOwnerCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText =
            """
            SELECT event_id, event_type, aggregate_id, payload_json
            FROM consumer.outbox_messages
            WHERE aggregate_id = @id AND event_type = 'UtangSourceDispositionApplied'
            ORDER BY created_at_utc DESC
            LIMIT 1;
            """;
        cmd.Parameters.AddWithValue("id", batchId);
        await using var reader = await cmd.ExecuteReaderAsync();
        Assert.True(await reader.ReadAsync(), "Consumer outbox did not record UtangSourceDispositionApplied.");
        return (reader.GetGuid(0), reader.GetString(1), reader.GetGuid(2), reader.GetString(3));
    }

    private static HttpRequestMessage AuthorizedPlatformEvent(
        (Guid EventId, string EventType, Guid AggregateId, string PayloadJson) outbound)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/internal/workflows/consumer-events")
        {
            Content = JsonContent.Create(new
            {
                eventId = outbound.EventId,
                eventType = outbound.EventType,
                aggregateId = outbound.AggregateId,
                payloadJson = outbound.PayloadJson
            })
        };
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", StrongS2SToken);
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "consumer-worker");
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Scope", "platform.workflow.events.receive");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", StrongS2SToken);
        return request;
    }

    private async Task InsertConsumerBlockAsync(Guid personalId, Guid organizationId)
    {
        await using var conn = new NpgsqlConnection(_consumerOwnerCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText =
            """
            INSERT INTO consumer.personal_organization_connection_blocks
                (id, personal_user_identity_id, organization_id, status, blocked_at_utc, updated_at_utc)
            VALUES (@id, @personal, @org, 'Active', @now, @now);
            """;
        cmd.Parameters.AddWithValue("id", Guid.NewGuid());
        cmd.Parameters.AddWithValue("personal", personalId);
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("now", DateTimeOffset.UtcNow);
        await cmd.ExecuteNonQueryAsync();
    }

    private async Task<int> CountActiveLinksAsync(Guid organizationId, Guid userId)
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText =
            """
            SELECT COUNT(*)::int FROM platform.linked_customer_app_users
            WHERE organization_id = @org AND user_identity_id = @user AND status = 'Active';
            """;
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("user", userId);
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task<Guid> ActiveLinkedCustomerIdAsync(Guid organizationId, Guid userId)
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText =
            """
            SELECT id FROM platform.linked_customer_app_users
            WHERE organization_id = @org AND user_identity_id = @user AND status = 'Active';
            """;
        cmd.Parameters.AddWithValue("org", organizationId);
        cmd.Parameters.AddWithValue("user", userId);
        var value = await cmd.ExecuteScalarAsync();
        Assert.NotNull(value);
        return (Guid)value!;
    }

    private async Task<int> CountPosLedgerRowsAsync()
    {
        await using var conn = new NpgsqlConnection(_platformCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema = 'pos';";
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private async Task StartPlatformAsync(string baseUrl, string consumerUrl, string? consumerWorkflowsBaseUrl = null)
    {
        var repoRoot = FindRepoRoot();
        var configuration = GetBuildConfiguration();
        var dll = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0", "ExItS.Platform.Api.dll");
        await ApplyPlatformMigrationsAsync(_platformCs, dll);
        var psi = CreateStartInfo(dll, baseUrl, Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api"));
        psi.Environment["ConnectionStrings__PlatformDatabase"] = _platformCs;
        psi.Environment["Security__EnforceHttps"] = "false";
        psi.Environment["PlatformAuthentication__Lifecycle__ExposeDebugTokens"] = "true";
        psi.Environment["PlatformAuth__InternalServiceToken"] = StrongS2SToken;
        psi.Environment["PlatformAuth__InternalServiceTokenPrevious"] = PreviousS2SToken;
        psi.Environment["ConsumerWorkflows__BaseUrl"] = consumerWorkflowsBaseUrl ?? consumerUrl;
        psi.Environment["LocalValidation__Enabled"] = "false";
        psi.Environment["LocalValidation__RunHostedSeed"] = "false";
        var proc = Process.Start(psi) ?? throw new InvalidOperationException("Failed to start Platform.Api.");
        _spawned.Add(proc);
        _platformProcess = proc;
        await WaitUntilHealthyAsync(proc, $"{baseUrl}/health", "Platform.Api");
    }

    private async Task StartConsumerAsync(string consumerAppCs, string baseUrl, string platformUrl, bool workersEnabled)
    {
        var repoRoot = FindRepoRoot();
        var configuration = GetBuildConfiguration();
        var dll = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api", "bin", configuration, "net10.0", "ExItS.Consumer.Api.dll");
        var psi = CreateStartInfo(dll, baseUrl, Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api"));
        psi.Environment["ConnectionStrings__ConsumerDatabase"] = consumerAppCs;
        psi.Environment["PlatformAuth__BaseUrl"] = platformUrl;
        psi.Environment["PlatformAuth__InternalServiceToken"] = StrongS2SToken;
        psi.Environment["PlatformAuth__InternalServiceTokenPrevious"] = PreviousS2SToken;
        psi.Environment["LocalValidation__Enabled"] = "false";
        psi.Environment["ConsumerWorkers__Enabled"] = workersEnabled ? "true" : "false";
        psi.Environment["ConsumerWorkers__OutboxIntervalSeconds"] = "5";
        psi.Environment["Consumer__MigrateOnStartup"] = "false";
        psi.Environment["ExItSApplicationHosts__Consumer__0"] = "one.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Business__0"] = "pos.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Admin__0"] = "admin.exits.localhost";
        var proc = Process.Start(psi) ?? throw new InvalidOperationException("Failed to start Consumer.Api.");
        _spawned.Add(proc);
        _consumerProcess = proc;
        await WaitUntilHealthyAsync(proc, $"{baseUrl}/health", "Consumer.Api");
    }

    private ProcessStartInfo CreateStartInfo(string dll, string baseUrl, string workingDirectory)
    {
        var psi = new ProcessStartInfo
        {
            FileName = "dotnet",
            WorkingDirectory = workingDirectory,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        psi.ArgumentList.Add(dll);
        psi.ArgumentList.Add("--urls");
        psi.ArgumentList.Add(baseUrl);
        psi.Environment["ASPNETCORE_ENVIRONMENT"] = "Testing";
        return psi;
    }

    private async Task ApplyPlatformMigrationsAsync(string platformCs, string platformApiDll)
    {
        var binDir = Path.GetDirectoryName(platformApiDll)!;
        var infraDll = Path.Combine(binDir, "ExItS.Platform.Infrastructure.dll");
        var infraAssembly = System.Reflection.Assembly.LoadFrom(infraDll);
        var dbContextType = infraAssembly.GetType("ExItS.Platform.Infrastructure.Persistence.PlatformDbContext", throwOnError: true)!;
        var optionsBuilderType = typeof(DbContextOptionsBuilder<>).MakeGenericType(dbContextType);
        var optionsBuilder = (DbContextOptionsBuilder)Activator.CreateInstance(optionsBuilderType)!;
        optionsBuilder.UseNpgsql(platformCs);
        await using var platformDb = (DbContext)Activator.CreateInstance(dbContextType, optionsBuilder.Options)!;
        Assert.False(platformDb.Database.HasPendingModelChanges());
        await platformDb.Database.MigrateAsync();
        Assert.Contains("20261224132919_AddB74PlatformWorkflowOutbox", platformDb.Database.GetMigrations());
    }

    private static HttpClient CreateClient(string baseUrl) =>
        new(new HttpClientHandler { UseCookies = false, AllowAutoRedirect = false })
        {
            BaseAddress = new Uri(baseUrl),
            Timeout = TimeSpan.FromSeconds(30)
        };

    private static HttpRequestMessage AuthorizedConsumer(HttpMethod method, string path, bool includeToken = true, string? token = null)
    {
        var request = new HttpRequestMessage(method, path);
        if (includeToken)
        {
            var presented = token ?? StrongS2SToken;
            request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", presented);
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", presented);
        }

        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "platform-api");
        request.Headers.TryAddWithoutValidation(
            "X-ExItS-Internal-Scope",
            path.Contains("organization-blocks", StringComparison.Ordinal) ? "consumer.workflow.blocks.read"
            : path.Contains("reserve", StringComparison.Ordinal) ? "consumer.workflow.source.reserve"
            : path.Contains("apply-disposition", StringComparison.Ordinal) ? "consumer.workflow.source.dispose"
            : path.Contains("/events", StringComparison.Ordinal) ? "consumer.workflow.events.receive"
            : "consumer.workflow.source.read");
        return request;
    }

    private static HttpRequestMessage Authed(HttpMethod method, string url, string token, object? body = null, string? host = null)
    {
        var request = new HttpRequestMessage(method, url);
        request.Headers.Add("X-ExItS-Session-Token", token);
        if (!string.IsNullOrWhiteSpace(host))
        {
            request.Headers.Host = host;
        }

        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        return request;
    }

    private static async Task<(Guid UserId, string Email, string Password, string BearerToken)> RegisterAndMintBearerAsync(
        HttpClient platform,
        string displayName)
    {
        var email = $"b75{Guid.NewGuid():N}"[..20] + "@example.com";
        const string password = "Correct-Horse-9!";
        var regRes = await platform.PostAsJsonAsync("/api/v1/platform/auth/register", new { displayName, email });
        var regBody = await regRes.Content.ReadAsStringAsync();
        Assert.True(regRes.IsSuccessStatusCode, regBody);
        var debugToken = JsonDocument.Parse(regBody).RootElement.GetProperty("debugToken").GetString();
        var actRes = await platform.PostAsJsonAsync("/api/v1/platform/auth/activate-account", new { token = debugToken, password });
        var actBody = await actRes.Content.ReadAsStringAsync();
        Assert.True(actRes.IsSuccessStatusCode, actBody);
        using var loginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login")
        {
            Content = JsonContent.Create(new { usernameOrEmail = email, password })
        };
        loginReq.Headers.Host = ConsumerHost;
        using var loginRes = await platform.SendAsync(loginReq);
        var loginBody = await loginRes.Content.ReadAsStringAsync();
        Assert.True(loginRes.IsSuccessStatusCode, loginBody);
        var loginJson = JsonDocument.Parse(loginBody).RootElement;
        var session = loginJson.GetProperty("sessionToken").GetString()!;
        var id = loginJson.GetProperty("userId").GetGuid();
        using var tokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token");
        tokenReq.Headers.Host = ConsumerHost;
        tokenReq.Headers.Add("X-ExItS-Session-Token", session);
        tokenReq.Content = JsonContent.Create(new { grantType = "session" });
        using var tokenRes = await platform.SendAsync(tokenReq);
        var tokenBody = await tokenRes.Content.ReadAsStringAsync();
        Assert.True(tokenRes.IsSuccessStatusCode, tokenBody);
        var bearer = JsonDocument.Parse(tokenBody).RootElement.GetProperty("accessToken").GetString()!;
        return (id, email, password, bearer);
    }

    private static async Task<string> LoginSessionAsync(HttpClient platform, string email, string password)
    {
        using var loginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login")
        {
            Content = JsonContent.Create(new { usernameOrEmail = email, password })
        };
        using var loginRes = await platform.SendAsync(loginReq);
        loginRes.EnsureSuccessStatusCode();
        return (await loginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
    }

    private static async Task SaveReadyProfileAsync(HttpClient platform, string session)
    {
        using var req = Authed(HttpMethod.Put, "/api/v1/personal/profile", session, new
        {
            displayName = "B75 Ready",
            firstName = "B75",
            lastName = "Ready",
            phone = "09171234567",
            country = "Philippines",
            addressLine1 = "12 Rizal",
            barangay = "Poblacion",
            cityMunicipality = "Kalibo",
            province = "Aklan"
        });
        using var res = await platform.SendAsync(req);
        // Profile endpoints may already be satisfied by registration defaults.
        _ = res.StatusCode;
    }

    private static async Task<Guid> ResolveBusinessTypeIdAsync(HttpClient platform, string personalToken)
    {
        using var request = Authed(HttpMethod.Get, "/api/v1/personal/onboarding/business-types", personalToken);
        using var response = await platform.SendAsync(request);
        response.EnsureSuccessStatusCode();
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        return body.EnumerateArray().First().GetProperty("id").GetGuid();
    }

    private static string Unique(string prefix) =>
        $"{prefix}-{Guid.NewGuid():N}"[..Math.Min(32, prefix.Length + 1 + 32)].ToLowerInvariant();

    private static string GetBuildConfiguration() =>
        typeof(B75CrossServiceHostTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Debug";

    private static async Task WaitUntilHealthyAsync(Process proc, string healthUrl, string name)
    {
        _ = proc.StandardOutput.ReadToEndAsync();
        var stderrTask = proc.StandardError.ReadToEndAsync();
        using var probe = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
        var deadline = DateTimeOffset.UtcNow.AddSeconds(40);
        while (DateTimeOffset.UtcNow < deadline)
        {
            if (proc.HasExited)
            {
                throw new InvalidOperationException($"{name} exited prematurely ({proc.ExitCode}): {await stderrTask}");
            }

            try
            {
                if ((await probe.GetAsync(healthUrl)).IsSuccessStatusCode)
                {
                    return;
                }
            }
            catch
            {
            }

            await Task.Delay(150);
        }

        throw new TimeoutException($"Timed out waiting for {name} at {healthUrl}.");
    }

    private static async Task StopAsync(Process proc)
    {
        try
        {
            if (!proc.HasExited)
            {
                proc.Kill(entireProcessTree: true);
                await proc.WaitForExitAsync();
            }
        }
        catch
        {
        }
        finally
        {
            proc.Dispose();
        }
    }

    private static string FindRepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            if (File.Exists(Path.Combine(dir.FullName, "ExItS.slnx")))
            {
                return dir.FullName;
            }

            dir = dir.Parent;
        }

        throw new InvalidOperationException("Could not locate ExItS.slnx.");
    }

    private sealed record MigrationSeed(
        Guid OrganizationId,
        string OrgToken,
        Guid RelationshipId,
        Guid BatchId,
        Guid ConfirmationToken,
        string IdempotencyKey);
}

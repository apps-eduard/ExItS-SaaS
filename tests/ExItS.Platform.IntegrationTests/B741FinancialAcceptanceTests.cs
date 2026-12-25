using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using ExItS.Consumer.Infrastructure.Persistence;
using ExItS.Consumer.Infrastructure.Workflows;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Infrastructure.Workflows;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ExItS.Platform.IntegrationTests;

public sealed partial class B74ConsumerWorkflowAcceptanceTests
{
    private async Task<MigrationSeed> ContactOnlyAsync(MigrationSeed seed)
    {
        using var request = Authed(HttpMethod.Post,
            $"/api/v1/organizations/{seed.OrganizationId}/utang-migrations/preview", seed.OrgToken,
            new
            {
                includeContact = true, includeOpeningBalance = false, sourceDisposition = "Retain",
                selections = new[] { new { relationshipId = seed.RelationshipId, contactId = seed.ContactId } }
            });
        using var response = await _client.SendAsync(request);
        response.EnsureSuccessStatusCode();
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        return seed with { BatchId = body.GetProperty("batchId").GetGuid(), ConfirmationToken = body.GetProperty("confirmationToken").GetGuid() };
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task B741_distinct_keys_claim_one_batch(bool includeBalance)
    {
        var seed = await SeedMigratableBusinessAsync("claim");
        if (!includeBalance) seed = await ContactOnlyAsync(seed);
        var reached = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var resume = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        _hooks.BeforeCommit = () =>
        {
            reached.TrySetResult();
            return resume.Task.WaitAsync(TimeSpan.FromSeconds(30));
        };
        var first = ExecuteAsync(seed);
        await reached.Task.WaitAsync(TimeSpan.FromSeconds(30));
        var second = ExecuteAsync(seed, Unique("competing"));
        try { await Task.WhenAny(second, Task.Delay(TimeSpan.FromSeconds(3))); }
        finally { resume.SetResult(); }
        var results = await Task.WhenAll(first, second);
        await using var db = new NpgsqlConnection(fixture.ConnectionString);
        await db.OpenAsync();
        await using var count = new NpgsqlCommand("SELECT count(*) FROM platform.business_customers WHERE organization_id=@org", db);
        count.Parameters.AddWithValue("org", seed.OrganizationId);
        Assert.Equal(1L, await count.ExecuteScalarAsync());
        Assert.Equal(includeBalance ? 1 : 0, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
        Assert.Equal(HttpStatusCode.OK, results[0].StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, results[1].StatusCode);
        var error = await results[1].Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(ApplicationErrorCodes.UtangMigrationInFlight, error.GetProperty("errorCode").GetString());
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task B741_stale_even_when_balance_returns_or_contact_only_closed(bool roundTrip)
    {
        var seed = await SeedMigratableBusinessAsync("aba");
        if (!roundTrip) seed = await ContactOnlyAsync(seed);
        var token = await SwitchToPersonalAsync(seed);
        var path = $"/api/v1/personal/utang/relationships/{seed.RelationshipId}";
        using var get = Authed(HttpMethod.Get, path, token);
        var current = await _client.SendAsync(get);
        var version = (await current.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("version").GetInt32();
        if (roundTrip)
        {
            foreach (var kind in new[] { "Loan", "Payment" })
            {
                using var req = Authed(HttpMethod.Post, path + "/entries", token,
                    new { entryType = kind, amount = 100m, notes = "After preview", expectedVersion = version++ });
                (await _client.SendAsync(req)).EnsureSuccessStatusCode();
            }
        }
        else
        {
            using var req = Authed(HttpMethod.Post, path + "/settle", token, new { expectedVersion = version });
            (await _client.SendAsync(req)).EnsureSuccessStatusCode();
        }
        seed = seed with { OrgToken = await SwitchToOrganizationAsync(seed, token) };
        using var result = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.Conflict, result.StatusCode);
        Assert.Equal(ApplicationErrorCodes.UtangMigrationPreviewStale,
            (await result.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errorCode").GetString());
        Assert.Equal(0, await CountOpeningBalancesAsync(seed.OrganizationId, seed.RelationshipId));
    }

    [Fact]
    public async Task B741_persisted_credit_ids_survive_replay()
    {
        var seed = await SeedMigratableBusinessAsync("ids");
        foreach (var replay in new[] { false, true })
        {
            using var response = await ExecuteAsync(seed);
            response.EnsureSuccessStatusCode();
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal(replay, body.GetProperty("idempotentReplay").GetBoolean());
            var item = body.GetProperty("items")[0];
            await using var db = new NpgsqlConnection(fixture.ConnectionString);
            await db.OpenAsync();
            await using var query = new NpgsqlCommand("SELECT id, credit_customer_id FROM platform.business_credit_opening_balances WHERE organization_id=@org AND source_record_id=@id", db);
            query.Parameters.AddWithValue("org", seed.OrganizationId);
            query.Parameters.AddWithValue("id", seed.RelationshipId);
            await using var reader = await query.ExecuteReaderAsync();
            Assert.True(await reader.ReadAsync());
            Assert.Equal(reader.GetGuid(0), item.GetProperty("openingBalanceId").GetGuid());
            Assert.Equal(reader.GetGuid(1), item.GetProperty("creditCustomerId").GetGuid());
            Assert.False(await reader.ReadAsync());
        }
    }

    [Fact]
    public async Task B741_disposition_request_is_durable_before_source_change()
    {
        var seed = await SeedMigratableBusinessAsync("order");
        _hooks.CrashAfterDestination = true;
        using var response = await ExecuteAsync(seed);
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal("Active", await RelationshipStatusAsync(seed.RelationshipId));
        await using var db = new NpgsqlConnection(fixture.ConnectionString);
        await db.OpenAsync();
        await using var query = new NpgsqlCommand("SELECT count(*) FROM platform.outbox_messages WHERE aggregate_id=@batch AND event_type='UtangSourceDispositionRequested'", db);
        query.Parameters.AddWithValue("batch", seed.BatchId);
        Assert.Equal(1L, await query.ExecuteScalarAsync());
    }

    [Fact]
    public async Task B741_dual_database_http_bridge_executes_recovers_and_reconciles_across_isolated_pg18_databases()
    {
        var consumerCs = await CreateConsumerDatabaseAsync();
        var consumerOptions = ConsumerPersistence.CreateOptions(consumerCs);
        await using (var migrate = new ConsumerDbContext(consumerOptions))
        {
            await migrate.Database.MigrateAsync();
        }

        var failDisposition = false;
        using var bridgeHandler = new InMemoryConsumerWorkflowHttpHandler(consumerOptions, () => failDisposition);
        using var dualFactory = new DualDbWorkflowApiFactory(fixture.ConnectionString, bridgeHandler);
        using var dualClient = dualFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        var (personalToken, userId, _, _) = await SeedPersonalUserAsync("dualhttp");
        var businessTypeId = await ResolvePrimaryBusinessTypeIdAsync(personalToken);
        using var startReq = Authed(
            HttpMethod.Post,
            "/api/v1/personal/start-business",
            personalToken,
            new { displayName = "Dual DB Biz", slug = Unique("dualdb"), primaryBusinessTypeId = businessTypeId });
        using var startResp = await dualClient.SendAsync(startReq);
        startResp.EnsureSuccessStatusCode();
        var startJson = await startResp.Content.ReadFromJsonAsync<JsonElement>();
        var orgId = startJson.GetProperty("organizationId").GetGuid();
        var orgToken = startJson.GetProperty("sessionToken").GetString()!;

        var consumerContactId = Guid.NewGuid();
        var consumerRelationshipId = Guid.NewGuid();
        var now = DateTimeOffset.UtcNow;
        await using (var conn = new NpgsqlConnection(consumerCs))
        {
            await conn.OpenAsync();
            await using var c = conn.CreateCommand();
            c.CommandText =
                """
                INSERT INTO consumer.personal_contacts
                    (id, owner_user_identity_id, display_name, email, phone, status, is_deleted, created_at_utc, updated_at_utc)
                VALUES (@id, @owner, 'Dual Consumer Contact', 'dual@example.test', '+639171234567', 'Active', FALSE, @now, @now);
                """;
            c.Parameters.AddWithValue("id", consumerContactId);
            c.Parameters.AddWithValue("owner", userId);
            c.Parameters.AddWithValue("now", now);
            await c.ExecuteNonQueryAsync();

            await using var r = conn.CreateCommand();
            r.CommandText =
                """
                INSERT INTO consumer.personal_debt_relationships
                    (id, ledger_owner_user_identity_id, creditor_user_identity_id, debtor_contact_id,
                     currency_code, current_balance, status, created_at_utc, updated_at_utc, aggregate_version)
                VALUES (@id, @owner, @owner, @contact, 'PHP', 750.0000, 'Active', @now, @now, 1);
                """;
            r.Parameters.AddWithValue("id", consumerRelationshipId);
            r.Parameters.AddWithValue("owner", userId);
            r.Parameters.AddWithValue("contact", consumerContactId);
            r.Parameters.AddWithValue("now", now);
            await r.ExecuteNonQueryAsync();
        }

        // Preview reads exclusively from exits_consumer (zero rows in platform.personal_debt_relationships).
        using var preview1Req = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations/preview",
            orgToken,
            new
            {
                includeContact = true,
                includeOpeningBalance = true,
                sourceDisposition = "MarkTransferred",
                selections = new[] { new { relationshipId = consumerRelationshipId, contactId = consumerContactId } }
            });
        using var preview1Resp = await dualClient.SendAsync(preview1Req);
        preview1Resp.EnsureSuccessStatusCode();
        var preview1 = await preview1Resp.Content.ReadFromJsonAsync<JsonElement>();

        // Mutate A -> B -> A in exits_consumer (same 750.0000 balance, version 1 -> 3): execute must reject stale preview.
        await using (var conn = new NpgsqlConnection(consumerCs))
        {
            await conn.OpenAsync();
            await using var bump = conn.CreateCommand();
            bump.CommandText = "UPDATE consumer.personal_debt_relationships SET aggregate_version = 3 WHERE id = @id";
            bump.Parameters.AddWithValue("id", consumerRelationshipId);
            await bump.ExecuteNonQueryAsync();
        }

        using var staleExecReq = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations",
            orgToken,
            new
            {
                batchId = preview1.GetProperty("batchId").GetGuid(),
                confirmationToken = preview1.GetProperty("confirmationToken").GetGuid(),
                idempotencyKey = Unique("stale-dual")
            });
        using var staleExecResp = await dualClient.SendAsync(staleExecReq);
        Assert.Equal(HttpStatusCode.Conflict, staleExecResp.StatusCode);
        Assert.Equal(
            ApplicationErrorCodes.UtangMigrationPreviewStale,
            (await staleExecResp.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errorCode").GetString());
        Assert.Equal(0, await CountOpeningBalancesAsync(orgId, consumerRelationshipId));

        // Fresh preview at version 3, then simulate Consumer disposition outage after destination commit.
        using var preview2Req = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations/preview",
            orgToken,
            new
            {
                includeContact = true,
                includeOpeningBalance = true,
                sourceDisposition = "MarkTransferred",
                selections = new[] { new { relationshipId = consumerRelationshipId, contactId = consumerContactId } }
            });
        using var preview2Resp = await dualClient.SendAsync(preview2Req);
        preview2Resp.EnsureSuccessStatusCode();
        var preview2 = await preview2Resp.Content.ReadFromJsonAsync<JsonElement>();
        var batchId = preview2.GetProperty("batchId").GetGuid();
        var confirmationToken = preview2.GetProperty("confirmationToken").GetGuid();
        var execKey = Unique("dual-exec");

        failDisposition = true;
        using var interruptedReq = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations",
            orgToken,
            new { batchId, confirmationToken, idempotencyKey = execKey });
        using var interruptedResp = await dualClient.SendAsync(interruptedReq);
        Assert.Equal(HttpStatusCode.Conflict, interruptedResp.StatusCode);
        Assert.Equal("SourceDispositionFailed", await BatchStatusAsync(batchId));
        Assert.Equal(1, await CountOpeningBalancesAsync(orgId, consumerRelationshipId));

        // Recover across HTTP bridge -> Consumer applies disposition & emits UtangSourceDispositionApplied, Platform dispatches outbox -> Consumer inbox.
        failDisposition = false;
        using var recoverReq = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations/recover",
            orgToken);
        (await dualClient.SendAsync(recoverReq)).EnsureSuccessStatusCode();
        Assert.Equal("Executed", await BatchStatusAsync(batchId));
        Assert.Equal(1, await CountOpeningBalancesAsync(orgId, consumerRelationshipId));

        // Consumer outbox -> Platform inbox via ReceiveConsumerWorkflowEvent (idempotent on duplicate delivery).
        await using (var consumerDb = new ConsumerDbContext(consumerOptions))
        {
            var processor = new ConsumerOutboxProcessor(
                consumerDb,
                new DelegatingPlatformReceiver(async evt =>
                {
                    await using var scope = dualFactory.Services.CreateAsyncScope();
                    var receiver = scope.ServiceProvider.GetRequiredService<ReceiveConsumerWorkflowEvent>();
                    var inbound = new InboundConsumerWorkflowEvent(evt.EventId, evt.EventType, evt.AggregateId, evt.PayloadJson);
                    Assert.True(await receiver.ReceiveAsync(inbound));
                    Assert.False(await receiver.ReceiveAsync(inbound));
                }));
            Assert.Equal(1, await processor.DispatchAsync(DateTimeOffset.UtcNow.AddSeconds(2)));
        }

        // Replay returns persisted CreditCustomerId & OpeningBalanceId without creating duplicates.
        using var replayReq = Authed(
            HttpMethod.Post,
            $"/api/v1/organizations/{orgId}/utang-migrations",
            orgToken,
            new { batchId, confirmationToken, idempotencyKey = execKey });
        using var replayResp = await dualClient.SendAsync(replayReq);
        replayResp.EnsureSuccessStatusCode();
        var replayBody = await replayResp.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(replayBody.GetProperty("idempotentReplay").GetBoolean());
        var itemDto = replayBody.GetProperty("items")[0];
        var creditCustomerId = itemDto.GetProperty("creditCustomerId").GetGuid();
        Assert.NotEqual(Guid.Empty, creditCustomerId);
        Assert.NotEqual(Guid.Empty, itemDto.GetProperty("openingBalanceId").GetGuid());
        Assert.Equal(750m, itemDto.GetProperty("openingBalanceAmount").GetDecimal());

        await using (var conn = new NpgsqlConnection(consumerCs))
        {
            await conn.OpenAsync();
            await using var check = conn.CreateCommand();
            check.CommandText = "SELECT status, destination_credit_customer_id FROM consumer.personal_debt_relationships WHERE id = @id";
            check.Parameters.AddWithValue("id", consumerRelationshipId);
            await using var reader = await check.ExecuteReaderAsync();
            Assert.True(await reader.ReadAsync());
            Assert.Equal("Transferred", reader.GetString(0));
            Assert.Equal(creditCustomerId, reader.GetGuid(1));
        }

        var batchEventIds = new List<Guid>();
        await using (var pConn = new NpgsqlConnection(fixture.ConnectionString))
        {
            await pConn.OpenAsync();
            await using var pCmd = pConn.CreateCommand();
            pCmd.CommandText = "SELECT event_id FROM platform.outbox_messages WHERE aggregate_id = @batch AND status = 'Acked'";
            pCmd.Parameters.AddWithValue("batch", batchId);
            await using var pr = await pCmd.ExecuteReaderAsync();
            while (await pr.ReadAsync())
            {
                batchEventIds.Add(pr.GetGuid(0));
            }
        }
        Assert.Equal(4, batchEventIds.Count);

        await using (var conn = new NpgsqlConnection(consumerCs))
        {
            await conn.OpenAsync();
            await using var inboxCount = conn.CreateCommand();
            inboxCount.CommandText = "SELECT COUNT(*) FROM consumer.inbox_messages WHERE event_id = ANY(@ids)";
            inboxCount.Parameters.AddWithValue("ids", batchEventIds.ToArray());
            Assert.Equal(4L, await inboxCount.ExecuteScalarAsync());
        }
    }

    private sealed class DelegatingPlatformReceiver(Func<ConsumerWorkflowEvent, Task> forward) : IConsumerEventPublisher
    {
        public Task PublishAsync(ConsumerWorkflowEvent message, CancellationToken cancellationToken) => forward(message);
    }

    private sealed class DualDbWorkflowApiFactory(string platformConnectionString, HttpMessageHandler handler)
        : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseSetting("ConnectionStrings:PlatformDatabase", platformConnectionString);
            builder.UseEnvironment("Testing");
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:PlatformDatabase"] = platformConnectionString,
                    ["Security:EnforceHttps"] = "false",
                    ["PlatformAuthentication:External:TestingEndpointEnabled"] = "true",
                    ["PlatformAuthentication:Lifecycle:ExposeDebugTokens"] = "true",
                    ["LocalValidation:Enabled"] = "false",
                    ["LocalValidation:RunHostedSeed"] = "false"
                });
            });
            builder.ConfigureServices(services =>
            {
                services.AddHttpConsumerWorkflowBridge(_ => new HttpClient(handler, disposeHandler: false)
                {
                    BaseAddress = new Uri("https://consumer.internal.test")
                });
            });
        }
    }

    private sealed class InMemoryConsumerWorkflowHttpHandler(
        DbContextOptions<ConsumerDbContext> consumerOptions,
        Func<bool> shouldFailDisposition) : HttpMessageHandler
    {
        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            var path = request.RequestUri?.AbsolutePath ?? string.Empty;
            var json = request.Content is null
                ? "{}"
                : await request.Content.ReadAsStringAsync(cancellationToken);

            await using var db = new ConsumerDbContext(consumerOptions);
            var source = new ConsumerUtangMigrationSourceHandler(db);
            var receiver = new ConsumerWorkflowReceiver(db);
            var serializerOptions = new JsonSerializerOptions(JsonSerializerDefaults.Web);

            switch (path)
            {
                case "/api/v1/internal/workflows/utang-source/read":
                {
                    var query = JsonSerializer.Deserialize<ConsumerUtangSourceQuery>(json, serializerOptions)!;
                    var snapshot = await source.ReadAsync(query, cancellationToken);
                    if (snapshot is null)
                    {
                        return new HttpResponseMessage(HttpStatusCode.NotFound);
                    }

                    return new HttpResponseMessage(HttpStatusCode.OK)
                    {
                        Content = new StringContent(
                            JsonSerializer.Serialize(snapshot, serializerOptions),
                            Encoding.UTF8,
                            "application/json")
                    };
                }
                case "/api/v1/internal/workflows/utang-source/reserve":
                {
                    var command = JsonSerializer.Deserialize<ConsumerUtangSourceCommand>(json, serializerOptions)!;
                    var ok = await source.ReserveAsync(command, cancellationToken);
                    return new HttpResponseMessage(ok ? HttpStatusCode.OK : HttpStatusCode.Conflict);
                }
                case "/api/v1/internal/workflows/utang-source/apply-disposition":
                {
                    if (shouldFailDisposition())
                    {
                        return new HttpResponseMessage(HttpStatusCode.ServiceUnavailable);
                    }

                    var command = JsonSerializer.Deserialize<ConsumerUtangSourceCommand>(json, serializerOptions)!;
                    var ok = await source.ApplyDispositionAsync(command, cancellationToken);
                    return new HttpResponseMessage(ok ? HttpStatusCode.OK : HttpStatusCode.Conflict);
                }
                case "/api/v1/internal/workflows/events":
                {
                    var evt = JsonSerializer.Deserialize<ConsumerWorkflowEvent>(json, serializerOptions)!;
                    await receiver.ReceiveAsync(evt, cancellationToken);
                    return new HttpResponseMessage(HttpStatusCode.OK);
                }
                default:
                    return new HttpResponseMessage(HttpStatusCode.NotFound);
            }
        }
    }
}

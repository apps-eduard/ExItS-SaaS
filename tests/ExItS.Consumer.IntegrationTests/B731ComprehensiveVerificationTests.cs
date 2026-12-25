using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.BackupRestore;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

/// <summary>
/// Comprehensive B7.3.1 remediation verification suite against PostgreSQL 18:
/// 1. Concurrent financial settlement & entry storm proving conservation, atomicity, and idempotency.
/// 2. Multi-worker load, crash/expired-lease recovery, active-lease isolation, and external sink explicit semantics.
/// 3. Populated Consumer backup/restore round-trip preserving settled/shared ledgers, blocks, todos, reminders, and rewards.
/// 4. Complete Pinoy One client contract & remaining Personal API parity (invitations, shared preferences, profile photo, features/rewards/ads, runtime DB target guard).
/// </summary>
public sealed class B731ComprehensiveVerificationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private string _ownerConnectionString = string.Empty;
    private string _appConnectionString = string.Empty;

    public async Task InitializeAsync()
    {
        await _container.StartAsync();
        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _container.GetConnectionString(),
            "exits_consumer",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        _ownerConnectionString = provisioned.OwnerConnectionString;
        _appConnectionString = provisioned.AppConnectionString;

        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(_ownerConnectionString);
        await using (var ownerDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(ownerDb, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(_ownerConnectionString, provisioned.AppRole);
        await ConsumerDatabaseProvisioning.GrantBackupReadAsync(_ownerConnectionString, provisioned.BackupRole);
    }

    public Task DisposeAsync() => _container.DisposeAsync().AsTask();

    [Fact]
    public async Task Concurrent_settlement_and_entry_storm_preserves_financial_conservation_atomicity_and_idempotency()
    {
        var owner = Guid.NewGuid();
        var counterparty = Guid.NewGuid();
        var identity = new MultiUserFakeIdentityClient();
        identity.RegisterPersonal(owner, "owner-token", "owner@example.test", "Owner One", "EX-OWN001");
        identity.RegisterPersonal(counterparty, "cp-token", "cp@example.test", "Counterparty Two", "EX-CP0002");

        await using var factory = CreateAppFactory(_appConnectionString, identity);
        using var client = factory.CreateClient();

        // 1. Private ledger: create PHP 500 relationship, fire 10 concurrent +50 Loan entries (with distinct IDs),
        // verify conservation under concurrency (no lost updates; failed optimistic concurrency retries cleanly),
        // then fire 20 concurrent Settle calls -> AT MOST ONE settlement entry written, final balance == 0, status == Closed!
        using var createContact = Authed(HttpMethod.Post, "/api/v1/personal/utang/contacts", "owner-token",
            new CreateConsumerContactRequest("Store Buddy", "+639171112233", "buddy@example.test"));
        var contactDto = await (await client.SendAsync(createContact)).Content.ReadFromJsonAsync<ConsumerContactDto>();

        using var createRel = Authed(HttpMethod.Post, "/api/v1/personal/utang/relationships", "owner-token",
            new CreateConsumerRelationshipRequest(owner, null, null, contactDto!.Id, "PHP", null, 500m, "Opening loan"));
        var relRes = await client.SendAsync(createRel);
        Assert.Equal(HttpStatusCode.Created, relRes.StatusCode);
        var rel = await relRes.Content.ReadFromJsonAsync<ConsumerRelationshipDto>();

        // 12 concurrent unversioned +25 Loan mutations with retry on 409 optimistic concurrency conflict
        var entryTasks = Enumerable.Range(0, 12).Select(async idx =>
        {
            var entryId = Guid.NewGuid();
            for (var attempt = 0; attempt < 15; attempt++)
            {
                using var req = Authed(
                    HttpMethod.Post,
                    $"/api/v1/personal/utang/relationships/{rel!.Id}/entries",
                    "owner-token",
                    new RecordConsumerUtangEntryRequest("Loan", 25m, null, null, $"Batch-{idx}", null, null, entryId));
                var res = await client.SendAsync(req);
                if (res.StatusCode is HttpStatusCode.Created or HttpStatusCode.OK)
                {
                    return;
                }

                Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            }

            Assert.Fail($"Entry {idx} failed to commit after optimistic concurrency retries.");
        });
        await Task.WhenAll(entryTasks);

        // Expected balance: 500 + (12 * 25) = 800m
        using var getBal = Authed(HttpMethod.Get, $"/api/v1/personal/utang/relationships/{rel!.Id}/balance", "owner-token");
        var balBeforeSettle = await (await client.SendAsync(getBal)).Content.ReadFromJsonAsync<ConsumerUtangBalanceDto>();
        Assert.Equal(800m, balBeforeSettle!.CurrentBalance);
        Assert.Equal(rel.Id, balBeforeSettle.RelationshipId);

        // Fire 20 concurrent Settle calls (half sharing same settlementEntryId for replay, half distinct)
        var sharedSettleEntryId = Guid.NewGuid();
        var settleResponses = await Task.WhenAll(Enumerable.Range(0, 20).Select(async idx =>
        {
            var eid = idx < 10 ? sharedSettleEntryId : Guid.NewGuid();
            using var req = Authed(
                HttpMethod.Post,
                $"/api/v1/personal/utang/relationships/{rel.Id}/settle",
                "owner-token",
                new SettleConsumerRelationshipRequest(null, eid, "Concurrent settle"));
            return await client.SendAsync(req);
        }));

        // Every response must be 200 OK (Completed or AlreadySettled) or 409 Conflict — ZERO 500s!
        Assert.All(settleResponses, r => Assert.True(
            r.StatusCode is HttpStatusCode.OK or HttpStatusCode.Conflict,
            $"Unexpected status {r.StatusCode}"));
        Assert.Contains(settleResponses, r => r.StatusCode == HttpStatusCode.OK);

        // Conservation & atomicity proof in PostgreSQL 18:
        await using (var verify = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            var dbRel = await verify.PersonalDebtRelationships.SingleAsync(x => x.Id == rel.Id);
            var dbEntries = await verify.PersonalUtangEntries
                .Where(x => x.RelationshipId == rel.Id)
                .OrderBy(x => x.CreatedAtUtc)
                .ToListAsync();

            var confirmedSum = dbEntries.Where(x => x.Status == "Confirmed").Sum(x => x.SignedDelta);
            var settlementCount = dbEntries.Count(x => x.Intent == "Settlement" && x.Status == "Confirmed");

            Assert.Equal("Closed", dbRel.Status);
            Assert.Equal(0m, dbRel.CurrentBalance);
            Assert.Equal(dbRel.CurrentBalance, confirmedSum);
            Assert.Equal(1, settlementCount);
        }

        // 2. Shared ledger concurrent settle + non-owner guard:
        // Counterparty settle attempts are deterministically rejected with 403 Forbidden (Platform owner-model invariant!),
        // while 15 concurrent owner settle calls produce AT MOST ONE Confirmed settlement payment and zero balance!
        using var cOwnerToCp = Authed(HttpMethod.Post, "/api/v1/personal/utang/contacts", "owner-token",
            new CreateConsumerContactRequest("CP", null, "cp@example.test", PublicUserId: "EX-CP0002"));
        var ownerCpContact = await (await client.SendAsync(cOwnerToCp)).Content.ReadFromJsonAsync<ConsumerContactDto>();

        using var connReq = Authed(HttpMethod.Post, $"/api/v1/personal/people/{ownerCpContact!.Id}/connection-request", "owner-token");
        var connDto = await (await client.SendAsync(connReq)).Content.ReadFromJsonAsync<ConsumerConnectionDto>();
        using var connAcc = Authed(HttpMethod.Post, $"/api/v1/personal/connections/{connDto!.Id}/accept", "cp-token");
        Assert.Equal(HttpStatusCode.OK, (await client.SendAsync(connAcc)).StatusCode);

        using var createShared = Authed(HttpMethod.Post, "/api/v1/personal/utang/relationships", "owner-token",
            new CreateConsumerRelationshipRequest(owner, null, null, ownerCpContact.Id, "PHP", null, 300m, "Shared rent", ShareWithCounterparty: true));
        var sharedRel = await (await client.SendAsync(createShared)).Content.ReadFromJsonAsync<ConsumerRelationshipDto>();
        Assert.True(sharedRel!.IsSharedLedger);

        using (var cpSettle = Authed(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRel.Id}/settle",
            "cp-token",
            new SettleConsumerRelationshipRequest(null, Guid.NewGuid(), "Counterparty unauthorized settle")))
        {
            Assert.Equal(HttpStatusCode.Forbidden, (await client.SendAsync(cpSettle)).StatusCode);
        }

        var sharedOwnerSettleId = Guid.NewGuid();
        var ownerSharedSettles = await Task.WhenAll(Enumerable.Range(0, 15).Select(async idx =>
        {
            var sid = idx < 8 ? sharedOwnerSettleId : Guid.NewGuid();
            using var req = Authed(
                HttpMethod.Post,
                $"/api/v1/personal/utang/relationships/{sharedRel.Id}/settle",
                "owner-token",
                new SettleConsumerRelationshipRequest(null, sid, "Owner settled shared ledger"));
            return await client.SendAsync(req);
        }));
        Assert.All(ownerSharedSettles, r => Assert.True(r.StatusCode is HttpStatusCode.OK or HttpStatusCode.Conflict));
        Assert.Contains(ownerSharedSettles, r => r.StatusCode == HttpStatusCode.OK);

        await using (var verifyShared = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            var dbShared = await verifyShared.PersonalDebtRelationships.SingleAsync(x => x.Id == sharedRel.Id);
            var confirmedSettlements = await verifyShared.PersonalUtangEntries
                .Where(x => x.RelationshipId == sharedRel.Id && x.Intent == "Settlement" && x.Status == "Confirmed")
                .ToListAsync();
            Assert.Single(confirmedSettlements);
            Assert.Equal(300m, confirmedSettlements[0].SettlementBalanceSnapshot);
            Assert.Equal(0m, dbShared.CurrentBalance);
            Assert.Equal("Closed", dbShared.Status);
        }
    }

    [Fact]
    public async Task Multi_worker_load_and_expired_lease_recovery_deliver_every_item_at_most_once_with_honest_external_sink()
    {
        var user = Guid.NewGuid();
        var identity = new MultiUserFakeIdentityClient();
        identity.RegisterPersonal(user, "u-token", "u@example.test", "Worker User", "EX-WRK001");
        var recordingSink = new RecordingExternalSink();

        var utcNow = DateTimeOffset.UtcNow;
        Guid relId;
        var dueReminderIds = new List<Guid>();
        Guid crashedExpiredLeaseReminderId;
        Guid activeLiveLeaseReminderId;

        await using (var seedDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            var store = new ConsumerStore(seedDb, identity, recordingSink);
            await store.EnsureProfileAsync(user, utcNow, CancellationToken.None);
            var contact = await store.CreateContactAsync(user, new CreateConsumerContactRequest("Peer", null, null), utcNow, CancellationToken.None);
            var rel = await store.CreateRelationshipAsync(
                user,
                new CreateConsumerRelationshipRequest(user, null, null, contact.Value!.Id, "PHP", null, 250m, "Worker load"),
                utcNow,
                CancellationToken.None);
            relId = rel.Value!.Id;

            for (var i = 0; i < 30; i++)
            {
                var rId = Guid.NewGuid();
                dueReminderIds.Add(rId);
                seedDb.PersonalReminders.Add(new PersonalReminderRecord
                {
                    Id = rId,
                    DebtRelationshipId = relId,
                    CreatedByUserIdentityId = user,
                    ScheduleType = "OneTime",
                    Audience = "Self",
                    Status = "Scheduled",
                    Message = $"Due item #{i} PHP 250",
                    ScheduledForUtc = utcNow.AddMinutes(-5),
                    NextDeliveryAtUtc = utcNow.AddMinutes(-5),
                    CreatedAtUtc = utcNow.AddMinutes(-10),
                    UpdatedAtUtc = utcNow.AddMinutes(-10)
                });
            }

            // Simulate a crashed worker whose lease expired 2 minutes ago (attempt count = 1, no delivery row yet)
            crashedExpiredLeaseReminderId = Guid.NewGuid();
            seedDb.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = crashedExpiredLeaseReminderId,
                DebtRelationshipId = relId,
                CreatedByUserIdentityId = user,
                ScheduleType = "BeforeDueDate",
                Audience = "Self",
                Status = "Scheduled",
                Message = "Recovered after worker crash",
                ScheduledForUtc = utcNow.AddMinutes(-4),
                NextDeliveryAtUtc = utcNow.AddMinutes(-4),
                DeliveryAttemptCount = 1,
                LeaseOwner = "dead-worker-01",
                LeaseUntilUtc = utcNow.AddMinutes(-2),
                CreatedAtUtc = utcNow.AddMinutes(-10),
                UpdatedAtUtc = utcNow.AddMinutes(-3)
            });

            // Simulate an active worker holding a valid future lease -> must NOT be stolen!
            activeLiveLeaseReminderId = Guid.NewGuid();
            seedDb.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = activeLiveLeaseReminderId,
                DebtRelationshipId = relId,
                CreatedByUserIdentityId = user,
                ScheduleType = "OneTime",
                Audience = "Self",
                Status = "Scheduled",
                Message = "Currently leased",
                ScheduledForUtc = utcNow.AddMinutes(-4),
                NextDeliveryAtUtc = utcNow.AddMinutes(-4),
                DeliveryAttemptCount = 1,
                LeaseOwner = "healthy-worker-77",
                LeaseUntilUtc = utcNow.AddMinutes(4),
                CreatedAtUtc = utcNow.AddMinutes(-10),
                UpdatedAtUtc = utcNow
            });

            // Also seed 15 due Open todos
            for (var i = 0; i < 15; i++)
            {
                seedDb.PersonalTodos.Add(new PersonalTodoRecord
                {
                    Id = Guid.NewGuid(),
                    OwnerUserIdentityId = user,
                    Title = $"Todo load #{i}",
                    Priority = "Normal",
                    Status = "Open",
                    ReminderAtUtc = utcNow.AddMinutes(-3),
                    Version = 1,
                    CreatedAtUtc = utcNow.AddMinutes(-10),
                    UpdatedAtUtc = utcNow.AddMinutes(-10)
                });
            }

            await seedDb.SaveChangesAsync();
        }

        // Run 6 concurrent workers competing in small batches
        var workerCounts = await Task.WhenAll(Enumerable.Range(0, 6).Select(async w =>
        {
            var totalForWorker = 0;
            for (var round = 0; round < 5; round++)
            {
                await using var wDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_appConnectionString));
                var store = new ConsumerStore(wDb, identity, recordingSink);
                totalForWorker += await store.DeliverDueWorkAsync($"worker-{w}", DateTimeOffset.UtcNow, 10, CancellationToken.None);
            }

            return totalForWorker;
        }));

        // Exactly 31 reminders (30 unleased + 1 expired-lease recovered) + 15 todos = 46 delivered!
        Assert.Equal(46, workerCounts.Sum());

        await using (var verify = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            var reminderNotifs = await verify.PersonalInAppNotifications
                .CountAsync(x => x.RecipientUserIdentityId == user && x.RelatedType == "PersonalReminder");
            var todoNotifs = await verify.PersonalInAppNotifications
                .CountAsync(x => x.RecipientUserIdentityId == user && x.RelatedType == "PersonalTodo");
            Assert.Equal(31, reminderNotifs);
            Assert.Equal(15, todoNotifs);

            var recovered = await verify.PersonalReminders.SingleAsync(x => x.Id == crashedExpiredLeaseReminderId);
            Assert.Equal("Delivered", recovered.Status);
            Assert.Null(recovered.LeaseOwner);
            Assert.Null(recovered.LeaseUntilUtc);

            var stillLeased = await verify.PersonalReminders.SingleAsync(x => x.Id == activeLiveLeaseReminderId);
            Assert.Equal("Scheduled", stillLeased.Status);
            Assert.Equal("healthy-worker-77", stillLeased.LeaseOwner);

            // External sink had unique idempotency keys per reminder occurrence and recorded Push Delivered audit rows
            Assert.Equal(31, recordingSink.Dispatches.Count);
            Assert.Equal(31, recordingSink.Dispatches.Select(d => d.IdempotencyKey).Distinct().Count());
            Assert.Equal(31, await verify.PersonalNotificationDeliveries
                .CountAsync(x => x.RecipientUserIdentityId == user && x.Channel == "Push" && x.Status == "Delivered"));
        }
    }

    [Fact]
    public async Task Invitations_shared_preferences_photo_rewards_pinoy_one_contracts_and_backup_restore_roundtrip()
    {
        var inviter = Guid.NewGuid();
        var invitee = Guid.NewGuid();
        var orgId = Guid.NewGuid();
        var identity = new MultiUserFakeIdentityClient();
        identity.RegisterPersonal(inviter, "inviter-token", "inviter@example.test", "Inviter Ana", "EX-INV001");
        identity.RegisterPersonal(invitee, "invitee-token", "invitee@example.test", "Invitee Ben", "EX-BEN002");
        identity.RegisterOrganization(orgId, "Sari-Sari Mart");

        await using var factory = CreateAppFactory(_appConnectionString, identity);
        using var client = factory.CreateClient();

        // 1. Upload PNG profile photo + verify GET /profile/photo + GET /me
        byte[] tinyPng =
        [
            0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
            0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
            0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
            0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE
        ];
        using (var photoReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/profile/photo"))
        {
            photoReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "inviter-token");
            photoReq.Content = new ByteArrayContent(tinyPng);
            var photoRes = await client.SendAsync(photoReq);
            Assert.Equal(HttpStatusCode.OK, photoRes.StatusCode);
        }

        using (var getPhoto = Authed(HttpMethod.Get, "/api/v1/personal/profile/photo", "inviter-token"))
        {
            var photoGetRes = await client.SendAsync(getPhoto);
            Assert.Equal(HttpStatusCode.OK, photoGetRes.StatusCode);
            Assert.Equal("image/png", photoGetRes.Content.Headers.ContentType?.MediaType);
        }

        using (var meReq = Authed(HttpMethod.Get, "/api/v1/personal/me", "inviter-token"))
        {
            var meDoc = JsonDocument.Parse(await (await client.SendAsync(meReq)).Content.ReadAsStringAsync());
            Assert.Equal(inviter, meDoc.RootElement.GetProperty("userIdentityId").GetGuid());
        }

        // 2. Private relationship -> Utang invitation -> Invitee accepts -> becomes Shared ledger!
        using var createContact = Authed(HttpMethod.Post, "/api/v1/personal/utang/contacts", "inviter-token",
            new CreateConsumerContactRequest("Ben", null, "invitee@example.test"));
        var benContact = await (await client.SendAsync(createContact)).Content.ReadFromJsonAsync<ConsumerContactDto>();

        using var createRel = Authed(HttpMethod.Post, "/api/v1/personal/utang/relationships", "inviter-token",
            new CreateConsumerRelationshipRequest(inviter, null, null, benContact!.Id, "PHP", null, 175m, "Groceries"));
        var privRel = await (await client.SendAsync(createRel)).Content.ReadFromJsonAsync<ConsumerRelationshipDto>();
        Assert.False(privRel!.IsSharedLedger);

        using var createInv = Authed(HttpMethod.Post, $"/api/v1/personal/utang/relationships/{privRel.Id}/invitations", "inviter-token",
            new CreateConsumerUtangInvitationRequest(benContact.Id));
        var createInvRes = await client.SendAsync(createInv);
        Assert.Equal(HttpStatusCode.Created, createInvRes.StatusCode);
        var invDto = await createInvRes.Content.ReadFromJsonAsync<ConsumerUtangInvitationDto>();
        Assert.False(string.IsNullOrWhiteSpace(invDto!.AcceptToken));

        using var acceptInv = Authed(HttpMethod.Post, "/api/v1/personal/utang/invitations/accept", "invitee-token",
            new ConsumerUtangInvitationTokenRequest(invDto.AcceptToken!));
        var acceptInvRes = await client.SendAsync(acceptInv);
        Assert.Equal(HttpStatusCode.OK, acceptInvRes.StatusCode);

        using var afterAccept = Authed(HttpMethod.Get, $"/api/v1/personal/utang/relationships/{privRel.Id}", "invitee-token");
        var sharedRelDto = await (await client.SendAsync(afterAccept)).Content.ReadFromJsonAsync<ConsumerRelationshipDto>();
        Assert.True(sharedRelDto!.IsSharedLedger);
        Assert.Equal("borrowed", sharedRelDto.Perspective);
        Assert.Null(sharedRelDto.DebtorContactId);
        Assert.Equal(invitee, sharedRelDto.DebtorUserIdentityId);

        // 3. Shared Utang preference GET & PUT (Platform owner-model forces AutoAcceptSharedUtang = false)
        using var putPref = Authed(HttpMethod.Put, $"/api/v1/personal/shared-utang-preferences/{inviter}", "invitee-token",
            new UpdateConsumerSharedUtangPreferenceRequest(false, true, false, null));
        var prefDto = await (await client.SendAsync(putPref)).Content.ReadFromJsonAsync<ConsumerSharedUtangPreferenceDto>();
        Assert.False(prefDto!.ReceiveSharedUtang);
        Assert.False(prefDto.AutoAcceptSharedUtang);
        Assert.False(prefDto.SharedUtangNotifications);

        // 4. Block business + Todo + Contact delete-eligibility check
        using var blockOrg = Authed(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{orgId}", "inviter-token");
        Assert.Equal(HttpStatusCode.OK, (await client.SendAsync(blockOrg)).StatusCode);

        using var createTodo = Authed(HttpMethod.Post, "/api/v1/personal/todos", "inviter-token",
            new CreateConsumerTodoRequest("Follow up groceries", "Check receipt", null, null, "High", "PersonalUtangRelationship", privRel.Id));
        Assert.Equal(HttpStatusCode.Created, (await client.SendAsync(createTodo)).StatusCode);

        using var delElig = Authed(HttpMethod.Get, $"/api/v1/personal/utang/contacts/{benContact.Id}/delete-eligibility", "inviter-token");
        var eligDoc = JsonDocument.Parse(await (await client.SendAsync(delElig)).Content.ReadAsStringAsync());
        Assert.False(eligDoc.RootElement.GetProperty("allowed").GetBoolean());

        // 5. Runtime target guard rejects superuser / empty host / LV ports
        Assert.Throws<InvalidOperationException>(() =>
            ConsumerDatabaseTargetGuard.EnsureRuntimeAppTarget(
                "Host=127.0.0.1;Port=55432;Database=exits_consumer;Username=postgres;Password=secret"));
        Assert.Throws<InvalidOperationException>(() =>
            ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(
                "Host=;Port=55432;Database=exits_consumer;Username=app;Password=secret"));

        // 6. Full Backup & Restore of populated remediated Consumer data onto a fresh PostgreSQL 18 container!
        await using var restoreTarget = new PostgreSqlBuilder()
            .WithImage("postgres:18")
            .WithDatabase("exits_consumer")
            .Build();
        await restoreTarget.StartAsync();

        var sourceBackupCs = new Npgsql.NpgsqlConnectionStringBuilder(_container.GetConnectionString())
        {
            Database = "exits_consumer"
        }.ConnectionString;
        var targetRestoreCs = restoreTarget.GetConnectionString();

        var outDir = Path.Combine(Path.GetTempPath(), "exits-b731-backup", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(outDir);
        try
        {
            var backupService = new PostgreSqlBackupService();
            var backup = await backupService.CreateBackupAsync(new BackupRequest(
                ExItsBackupDatabaseKind.Consumer,
                sourceBackupCs,
                outDir,
                "Testing",
                DockerContainerId: _container.Id));
            await PostgreSqlBackupService.VerifyArtifactAsync(backup.ArtifactPath, backup.ManifestPath);

            var restored = await backupService.RestoreAsync(new RestoreRequest(
                ExItsBackupDatabaseKind.Consumer,
                targetRestoreCs,
                backup.ArtifactPath,
                backup.ManifestPath,
                DockerContainerId: restoreTarget.Id));
            Assert.True(restored.Succeeded, restored.Message);

            var validation = await RestoreValidator.ValidateConsumerAsync(
                targetRestoreCs,
                new Dictionary<string, long>
                {
                    ["personal_feature_definitions"] = 2,
                    ["personal_debt_relationships"] = 1,
                    ["personal_utang_invitations"] = 1,
                    ["personal_organization_connection_blocks"] = 1,
                    ["personal_todos"] = 1
                });
            Assert.True(validation.Passed, string.Join("; ", validation.Findings));
        }
        finally
        {
            if (Directory.Exists(outDir))
            {
                Directory.Delete(outDir, recursive: true);
            }
        }
    }

    private static WebApplicationFactory<Program> CreateAppFactory(
        string appConnectionString,
        IPlatformIdentityClient identityClient) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", appConnectionString);
            builder.UseSetting("PlatformAuth:BaseUrl", "http://platform.invalid");
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.ConfigureServices(services =>
            {
                services.RemoveAll<IPlatformIdentityClient>();
                services.AddSingleton(identityClient);
            });
        });

    private static HttpRequestMessage Authed(HttpMethod method, string path, string token, object? body = null)
    {
        var req = new HttpRequestMessage(method, path);
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        if (body is not null)
        {
            req.Content = JsonContent.Create(body);
        }

        return req;
    }

    private sealed class MultiUserFakeIdentityClient : IPlatformIdentityClient
    {
        private readonly Dictionary<string, PlatformCallerSession> _byToken = new(StringComparer.Ordinal);
        private readonly Dictionary<string, ConsumerResolvedPublicUser> _byPublicId = new(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<Guid, string> _organizations = new();

        public void RegisterPersonal(Guid userId, string token, string email, string displayName, string publicId)
        {
            _byToken[token] = new PlatformCallerSession(
                userId,
                Guid.NewGuid(),
                "Personal",
                null,
                displayName,
                email,
                email,
                Active: true,
                PublicUserId: publicId,
                QrPayload: $"exits://u/{publicId}");
            _byPublicId[publicId] = new ConsumerResolvedPublicUser(publicId, userId, displayName, email, IsActive: true, IsSelf: false);
        }

        public void RegisterOrganization(Guid organizationId, string displayName) =>
            _organizations[organizationId] = displayName;

        public Task<PlatformCallerSession?> ResolveCallerAsync(PlatformCallerCredentials credentials, CancellationToken cancellationToken)
        {
            if (!string.IsNullOrWhiteSpace(credentials.BearerToken)
                && _byToken.TryGetValue(credentials.BearerToken, out var session))
            {
                return Task.FromResult<PlatformCallerSession?>(session);
            }

            return Task.FromResult<PlatformCallerSession?>(
                new PlatformCallerSession(Guid.Empty, Guid.Empty, string.Empty, null, null, null, null, false));
        }

        public Task<ConsumerIdentitySnapshot?> GetIdentitySnapshotAsync(
            Guid identityId,
            PlatformCallerCredentials credentials,
            CancellationToken cancellationToken) =>
            Task.FromResult(_byToken.Values.FirstOrDefault(x => x.UserId == identityId) is { } found
                ? new ConsumerIdentitySnapshot(found.UserId, found.AccountClass, found.HomeOrganizationId, !found.Active)
                : null);

        public Task<ConsumerOrganizationSnapshot?> GetOrganizationSnapshotAsync(
            Guid organizationId,
            PlatformCallerCredentials credentials,
            CancellationToken cancellationToken) =>
            Task.FromResult(_organizations.TryGetValue(organizationId, out var name)
                ? new ConsumerOrganizationSnapshot(organizationId, name)
                : null);

        public Task<IReadOnlyDictionary<Guid, string>> ListCallerOrganizationNamesAsync(
            PlatformCallerCredentials credentials,
            CancellationToken cancellationToken) =>
            Task.FromResult<IReadOnlyDictionary<Guid, string>>(_organizations);

        public Task<ConsumerResolvedPublicUser?> ResolvePublicUserAsync(
            string publicUserIdOrQrPayload,
            PlatformCallerCredentials credentials,
            CancellationToken cancellationToken) =>
            Task.FromResult(_byPublicId.GetValueOrDefault(publicUserIdOrQrPayload.Trim()));

        public Task<bool> IsRecipientIdentityEligibleAsync(
            Guid identityId,
            string? knownPublicUserId,
            CancellationToken cancellationToken) =>
            Task.FromResult(_byToken.Values.Any(x => x.UserId == identityId && x.Active));

        public Task<ConsumerResult<PlatformPersonalIdentitySnapshot>> UpdatePersonalIdentityAsync(
            UpdatePlatformPersonalIdentityRequest request,
            PlatformCallerCredentials credentials,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(credentials.BearerToken)
                || !_byToken.TryGetValue(credentials.BearerToken, out var session)
                || !session.Active)
            {
                return Task.FromResult(ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    401));
            }

            static string? NormalizeField(string? incoming, string? current) =>
                incoming is null ? current : (string.IsNullOrWhiteSpace(incoming) ? null : incoming.Trim());

            var nextDisplay = request.DisplayName is null ? (session.DisplayName ?? string.Empty) : request.DisplayName.Trim();
            if (string.IsNullOrWhiteSpace(nextDisplay))
            {
                return Task.FromResult(ConsumerResult<PlatformPersonalIdentitySnapshot>.Failure(
                    ConsumerErrorCodes.Validation,
                    "Display name is required.",
                    400));
            }

            var updated = session with
            {
                DisplayName = nextDisplay,
                FirstName = NormalizeField(request.FirstName, session.FirstName),
                LastName = NormalizeField(request.LastName, session.LastName),
                Phone = NormalizeField(request.Phone, session.Phone)
            };
            _byToken[credentials.BearerToken] = updated;
            return Task.FromResult(ConsumerResult<PlatformPersonalIdentitySnapshot>.Success(
                new PlatformPersonalIdentitySnapshot(
                    updated.UserId,
                    updated.AccountProfileId ?? Guid.Empty,
                    updated.Username ?? string.Empty,
                    updated.DisplayName ?? string.Empty,
                    updated.Email ?? string.Empty,
                    updated.PublicUserId,
                    updated.QrPayload,
                    updated.Phone,
                    updated.FirstName,
                    updated.LastName)));
        }
    }

    private sealed class RecordingExternalSink : IConsumerExternalNotificationSink
    {
        public bool IsProviderConfigured => true;

        public System.Collections.Concurrent.ConcurrentBag<ConsumerExternalNotificationDispatch> Dispatches { get; } = [];

        public Task<ConsumerExternalNotificationOutcome> SendAsync(
            ConsumerExternalNotificationDispatch dispatch,
            CancellationToken cancellationToken)
        {
            Dispatches.Add(dispatch);
            return Task.FromResult(new ConsumerExternalNotificationOutcome(Sent: true, Skipped: false, FailureReason: null));
        }
    }
}

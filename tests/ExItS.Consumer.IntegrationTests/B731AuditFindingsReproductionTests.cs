using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Consumer.Api.Identity;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

public sealed class B731AuditFindingsReproductionTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private string _ownerConnectionString = string.Empty;
    private string _appConnectionString = string.Empty;
    private WebApplication? _mockPlatformApp;
    private string _mockPlatformBaseUrl = string.Empty;
    private WebApplicationFactory<Program>? _factory;

    private static readonly Guid OwnerUserId = Guid.Parse("11111111-1111-1111-1111-111111111101");
    private static readonly Guid CounterpartyUserId = Guid.Parse("11111111-1111-1111-1111-111111111102");
    private static readonly Guid ThirdUserId = Guid.Parse("11111111-1111-1111-1111-111111111103");
    private static readonly Guid StaffUserId = Guid.Parse("22222222-2222-2222-2222-222222222201");
    private static readonly Guid AdminUserId = Guid.Parse("33333333-3333-3333-3333-333333333301");
    private static readonly Guid ValidOrgId = Guid.Parse("44444444-4444-4444-4444-444444444401");
    private static readonly Guid ForbiddenOrgId = Guid.Parse("44444444-4444-4444-4444-444444444402");
    private static readonly Guid MissingOrgId = Guid.Parse("44444444-4444-4444-4444-444444444403");
    private static readonly Guid BadRequestOrgId = Guid.Parse("44444444-4444-4444-4444-444444444404");
    private static readonly Guid RateLimitedOrgId = Guid.Parse("44444444-4444-4444-4444-444444444405");

    private const string OwnerCookieSessionToken = "cns_owner-session-token";
    private const string CounterpartyCookieSessionToken = "cns_counterparty-session-token";
    private const string ThirdCookieSessionToken = "cns_third-session-token";
    private const string OwnerBearerToken = "bearer-owner-token";
    private const string OrgBoundBearerToken = "bearer-org-bound-token";
    private const string StaffSessionToken = "bus_staff-session-token";
    private const string AdminSessionToken = "adm_admin-session-token";
    private const string ControlledS2SToken = "b731-repro-s2s-internal-token-0123456789abcdef";
    private const string ControlledXsrfToken = "b731-repro-xsrf-token";

    private readonly ConcurrentDictionary<Guid, bool> _identityActiveByUserId = new();
    private int _workerIdentityCheckCount;

    public async Task InitializeAsync()
    {
        _identityActiveByUserId[OwnerUserId] = true;
        _identityActiveByUserId[CounterpartyUserId] = true;
        _identityActiveByUserId[ThirdUserId] = true;

        await _container.StartAsync();
        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _container.GetConnectionString(),
            "exits_consumer_b731_repro",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            ownerRole: "exits_consumer_b731_owner",
            appRole: "exits_consumer_b731_app",
            backupRole: "exits_consumer_b731_backup");
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(provisioned.OwnerConnectionString);
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);
        _ownerConnectionString = provisioned.OwnerConnectionString;
        _appConnectionString = provisioned.AppConnectionString;

        await StartControlledPlatformServerAsync();

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", _appConnectionString);
            builder.UseSetting("PlatformAuth:BaseUrl", _mockPlatformBaseUrl);
            builder.UseSetting("PlatformAuth:InternalServiceToken", ControlledS2SToken);
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.UseSetting("Consumer:MigrateOnStartup", "false");
        });
    }

    public async Task DisposeAsync()
    {
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }

        if (_mockPlatformApp is not null)
        {
            await _mockPlatformApp.StopAsync();
            await _mockPlatformApp.DisposeAsync();
        }

        await _container.DisposeAsync();
    }

    // -------------------------------------------------------------------------
    // H1: Real Pinoy One Cookie Session, Isolated Cookie, and Bearer-Only Auth
    // -------------------------------------------------------------------------
    [Fact]
    public async Task H1_Cookie_session_and_bearer_only_caller_work_with_real_platform_contract()
    {
        var client = _factory!.CreateClient();

        // 1. Cookie-only Pinoy One session (GET /auth/me returns 200; POST /auth/introspect without token returns active=false or 400).
        using var cookieReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        cookieReq.Headers.TryAddWithoutValidation("Cookie", $".ExItS.Consumer.Session={OwnerCookieSessionToken}");
        cookieReq.Headers.Host = "one.exits.localhost:2130";
        var cookieRes = await client.SendAsync(cookieReq);
        Assert.Equal(HttpStatusCode.OK, cookieRes.StatusCode);

        // 2. Bearer-only access token caller (POST /auth/introspect returns active=true; GET /auth/me has no session cookie -> 401).
        using var bearerReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        bearerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", OwnerBearerToken);
        var bearerRes = await client.SendAsync(bearerReq);
        Assert.Equal(HttpStatusCode.OK, bearerRes.StatusCode);

        // 3. Organization-bound Bearer token must be denied 403 Forbidden (not allowed into Personal routes).
        using var orgBearerReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        orgBearerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", OrgBoundBearerToken);
        var orgBearerRes = await client.SendAsync(orgBearerReq);
        Assert.Equal(HttpStatusCode.Forbidden, orgBearerRes.StatusCode);

        // 4. Organization staff and Platform admin sessions must be denied 403 Forbidden.
        using var staffReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        staffReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", StaffSessionToken);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.SendAsync(staffReq)).StatusCode);

        using var adminReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        adminReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", AdminSessionToken);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.SendAsync(adminReq)).StatusCode);
    }

    // -------------------------------------------------------------------------
    // H2: Organization Existence Validation & Blocked-Business Response Shape
    // -------------------------------------------------------------------------
    [Fact]
    public async Task H2_Non_2xx_platform_organization_responses_never_create_block_rows_and_valid_block_returns_display_name()
    {
        var client = _factory!.CreateClient();

        foreach (var (orgId, expectedStatus) in new[]
        {
            (MissingOrgId, HttpStatusCode.NotFound),
            (ForbiddenOrgId, HttpStatusCode.NotFound),
            (BadRequestOrgId, HttpStatusCode.NotFound),
            (RateLimitedOrgId, HttpStatusCode.ServiceUnavailable)
        })
        {
            using var req = CreateCookieRequest(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{orgId:D}", OwnerCookieSessionToken);
            var res = await client.SendAsync(req);
            Assert.Equal(expectedStatus, res.StatusCode);
        }

        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            Assert.Equal(0, await db.PersonalOrganizationConnectionBlocks.CountAsync(x => x.PersonalUserIdentityId == OwnerUserId));
        }

        // Valid linked merchant organization succeeds and returns organizationDisplayName.
        using var validReq = CreateCookieRequest(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{ValidOrgId:D}", OwnerCookieSessionToken);
        var validRes = await client.SendAsync(validReq);
        Assert.Equal(HttpStatusCode.OK, validRes.StatusCode);

        using var listReq = CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/blocked-businesses", OwnerCookieSessionToken);
        var listRes = await client.SendAsync(listReq);
        Assert.Equal(HttpStatusCode.OK, listRes.StatusCode);
        using var listJson = JsonDocument.Parse(await listRes.Content.ReadAsStringAsync());
        var item = Assert.Single(listJson.RootElement.EnumerateArray());
        Assert.Equal(ValidOrgId, item.GetProperty("organizationId").GetGuid());
        Assert.Equal("Sari-Sari Mart", item.GetProperty("organizationDisplayName").GetString());
        Assert.True(item.TryGetProperty("blockedAtUtc", out _));
    }

    // -------------------------------------------------------------------------
    // C1 & H4: Shared-Ledger XOR, Owner-Confirmed Model, Pending Gates,
    // BalanceAfter, Entry Replay, Settlement Envelope, and Dashboard Totals
    // -------------------------------------------------------------------------
    [Fact]
    public async Task C1_H4_Shared_ledger_xor_settlement_gates_replay_balance_after_and_dashboard_totals_preserve_platform_semantics()
    {
        var client = _factory!.CreateClient();
        await ConnectUsersAsync(OwnerUserId, CounterpartyUserId);

        // 1. Contact-backed private relationship must NOT violate XOR even if debtorUserIdentityId is also passed,
        // and initial loan entry must have balanceAfter == 25.1234 (not 0).
        Guid privateContactId;
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            privateContactId = await db.PersonalContacts
                .Where(x => x.OwnerUserIdentityId == OwnerUserId && x.LinkedUserIdentityId == CounterpartyUserId)
                .Select(x => x.Id)
                .SingleAsync();
        }

        using var createPrivateReq = CreateCookieRequest(
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            OwnerCookieSessionToken,
            new
            {
                creditorUserIdentityId = OwnerUserId,
                debtorUserIdentityId = CounterpartyUserId,
                debtorContactId = privateContactId,
                currencyCode = "PHP",
                initialLoanAmount = 25.1234m,
                initialLoanNotes = "Initial rice sack",
                shareWithCounterparty = false
            });
        var createPrivateRes = await client.SendAsync(createPrivateReq);
        Assert.Equal(HttpStatusCode.Created, createPrivateRes.StatusCode);
        using var privDoc = JsonDocument.Parse(await createPrivateRes.Content.ReadAsStringAsync());
        var privRelId = privDoc.RootElement.GetProperty("id").GetGuid();

        using var privHistRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, $"/api/v1/personal/utang/relationships/{privRelId:D}/history", OwnerCookieSessionToken));
        using var privHistDoc = JsonDocument.Parse(await privHistRes.Content.ReadAsStringAsync());
        var initialEntry = Assert.Single(privHistDoc.RootElement.EnumerateArray());
        Assert.Equal(25.1234m, initialEntry.GetProperty("balanceAfter").GetDecimal());
        Assert.Equal("Confirmed", initialEntry.GetProperty("status").GetString());

        // 2. Shared relationship with two linked user identities (no contact IDs) succeeds,
        // and owner-recorded loans are Confirmed immediately (owner-model).
        using var createSharedReq = CreateCookieRequest(
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            OwnerCookieSessionToken,
            new
            {
                creditorUserIdentityId = OwnerUserId,
                debtorUserIdentityId = CounterpartyUserId,
                currencyCode = "PHP",
                initialLoanAmount = 7.1234m,
                initialLoanNotes = "Shared loan",
                shareWithCounterparty = true
            });
        var createSharedRes = await client.SendAsync(createSharedReq);
        Assert.Equal(HttpStatusCode.Created, createSharedRes.StatusCode);
        using var sharedDoc = JsonDocument.Parse(await createSharedRes.Content.ReadAsStringAsync());
        var sharedRelId = sharedDoc.RootElement.GetProperty("id").GetGuid();
        Assert.Equal(7.1234m, sharedDoc.RootElement.GetProperty("currentBalance").GetDecimal());

        // 3. Replaying an entry with the same entryId returns idempotently (200/201), NOT 500 PK violation,
        // and mismatched payload with the same entryId returns 409 Conflict.
        var replayEntryId = Guid.NewGuid();
        var record1 = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{privRelId:D}/entries",
            OwnerCookieSessionToken,
            new { entryId = replayEntryId, entryType = "Payment", amount = 5.1234m, notes = "Partial" }));
        Assert.True(record1.StatusCode is HttpStatusCode.Created or HttpStatusCode.OK);

        var recordReplay = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{privRelId:D}/entries",
            OwnerCookieSessionToken,
            new { entryId = replayEntryId, entryType = "Payment", amount = 5.1234m, notes = "Partial" }));
        Assert.True(recordReplay.StatusCode is HttpStatusCode.OK or HttpStatusCode.Created);

        var recordConflict = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{privRelId:D}/entries",
            OwnerCookieSessionToken,
            new { entryId = replayEntryId, entryType = "Payment", amount = 9.0000m, notes = "Tampered" }));
        Assert.Equal(HttpStatusCode.Conflict, recordConflict.StatusCode);

        // 4. Legacy unresolved Pending proposal on shared ledger:
        //    - Dashboard effective totals include pending (+7.1234 -> 14.2468 on shared relationship + 20.0000 private = 34.2468 lent)
        //    - Proposer sees 0 pending confirmations; counterparty sees 1 pending confirmation
        //    - Proposer CANNOT confirm or dispute own entry (403); counterparty CANNOT cancel proposer's entry (403)
        //    - Settle and Close BOTH reject with 409 Conflict while unresolved Pending exists!
        var pendingEntryId = Guid.NewGuid();
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            db.PersonalUtangEntries.Add(new PersonalUtangEntryRecord
            {
                Id = pendingEntryId,
                RelationshipId = sharedRelId,
                CreatedByUserIdentityId = OwnerUserId,
                EntryType = "Loan",
                Intent = "Regular",
                Status = "Pending",
                Amount = 7.1234m,
                SignedDelta = 7.1234m,
                BalanceAfter = 7.1234m,
                Notes = "Legacy pending proposal",
                CreatedAtUtc = DateTimeOffset.UtcNow
            });
            await db.SaveChangesAsync();
        }

        var ownerDashRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/dashboard", OwnerCookieSessionToken));
        using var ownerDash = JsonDocument.Parse(await ownerDashRes.Content.ReadAsStringAsync());
        Assert.Equal(34.2468m, ownerDash.RootElement.GetProperty("totalLentBalance").GetDecimal());
        Assert.Equal(0, ownerDash.RootElement.GetProperty("pendingConfirmationCount").GetInt32());

        var counterDashRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/dashboard", CounterpartyCookieSessionToken));
        using var counterDash = JsonDocument.Parse(await counterDashRes.Content.ReadAsStringAsync());
        Assert.Equal(14.2468m, counterDash.RootElement.GetProperty("sharedWithMeBorrowedBalance").GetDecimal());
        Assert.Equal(1, counterDash.RootElement.GetProperty("pendingConfirmationCount").GetInt32());

        // Self-dispute denied (403); counterparty cancel denied (403)
        var selfDispute = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRelId:D}/entries/{pendingEntryId:D}/dispute",
            OwnerCookieSessionToken,
            new { reason = "Self dispute" }));
        Assert.Equal(HttpStatusCode.Forbidden, selfDispute.StatusCode);

        var counterpartyCancel = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRelId:D}/entries/{pendingEntryId:D}/cancel",
            CounterpartyCookieSessionToken,
            new { }));
        Assert.Equal(HttpStatusCode.Forbidden, counterpartyCancel.StatusCode);

        // Settle & Close blocked while Pending exists (409)
        var blockedSettle = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRelId:D}/settle",
            OwnerCookieSessionToken,
            new { notes = "Try settle with pending" }));
        Assert.Equal(HttpStatusCode.Conflict, blockedSettle.StatusCode);

        // Schedule a reminder on sharedRelId, then cancel the pending entry as proposer, then settle with settlementEntryId:
        var createRemRes = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRelId:D}/reminders",
            OwnerCookieSessionToken,
            new { scheduleType = "OneTime", scheduledForUtc = DateTimeOffset.UtcNow.AddHours(4), message = "Pay soon", audience = "Self" }));
        Assert.Equal(HttpStatusCode.Created, createRemRes.StatusCode);

        var ownerCancel = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRelId:D}/entries/{pendingEntryId:D}/cancel",
            OwnerCookieSessionToken,
            new { }));
        Assert.Equal(HttpStatusCode.OK, ownerCancel.StatusCode);

        var settlementEntryId = Guid.NewGuid();
        var settleRes = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            $"/api/v1/personal/utang/relationships/{sharedRelId:D}/settle",
            OwnerCookieSessionToken,
            new { settlementEntryId, notes = "Paid in full" }));
        Assert.Equal(HttpStatusCode.OK, settleRes.StatusCode);
        using var settleDoc = JsonDocument.Parse(await settleRes.Content.ReadAsStringAsync());
        Assert.Equal("Completed", settleDoc.RootElement.GetProperty("outcome").GetString());
        Assert.Equal("Closed", settleDoc.RootElement.GetProperty("relationship").GetProperty("status").GetString());
        Assert.Equal(0m, settleDoc.RootElement.GetProperty("relationship").GetProperty("currentBalance").GetDecimal());
        Assert.Equal(settlementEntryId, settleDoc.RootElement.GetProperty("settlementEntry").GetProperty("id").GetGuid());

        // Scheduled reminder was auto-cancelled upon settlement!
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            var reminder = await db.PersonalReminders.SingleAsync(x => x.DebtRelationshipId == sharedRelId);
            Assert.Equal("Cancelled", reminder.Status);
        }
    }

    // -------------------------------------------------------------------------
    // H3: Background Worker Disabled Identity Gate, Audience/Schedule Rules,
    // Recurring vs Failure Retries, Active Lease Safety, Exhausted Todo Audit
    // -------------------------------------------------------------------------
    [Fact]
    public async Task H3_Workers_suppress_disabled_recipients_respect_audience_schedule_leases_and_recurring_deliveries()
    {
        await ConnectUsersAsync(OwnerUserId, CounterpartyUserId);
        await ConnectUsersAsync(OwnerUserId, ThirdUserId);

        Guid sharedRelId;
        Guid thirdRelId;
        Guid onDueReminderId;
        Guid recurringReminderId;
        Guid activeLeasedReminderId;
        Guid disabledUserReminderId;
        Guid disabledUserTodoId;
        Guid exhaustedTodoId;

        var utcNow = DateTimeOffset.UtcNow;

        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            var store = new ConsumerStore(db);
            await store.EnsureProfileAsync(OwnerUserId, utcNow, CancellationToken.None);
            await store.EnsureProfileAsync(CounterpartyUserId, utcNow, CancellationToken.None);
            await store.EnsureProfileAsync(ThirdUserId, utcNow, CancellationToken.None);

            var sharedRel = await store.CreateRelationshipAsync(
                OwnerUserId,
                new CreateConsumerRelationshipRequest(OwnerUserId, null, CounterpartyUserId, null, "PHP", null, 50m, "Shared", ShareWithCounterparty: true),
                utcNow,
                CancellationToken.None);
            Assert.True(sharedRel.IsSuccess, $"{sharedRel.ErrorCode}: {sharedRel.ErrorMessage}");
            sharedRelId = sharedRel.Value!.Id;

            var thirdRel = await store.CreateRelationshipAsync(
                ThirdUserId,
                new CreateConsumerRelationshipRequest(ThirdUserId, null, OwnerUserId, null, "PHP", null, 20m, "Third", ShareWithCounterparty: true),
                utcNow,
                CancellationToken.None);
            Assert.True(thirdRel.IsSuccess, $"{thirdRel.ErrorCode}: {thirdRel.ErrorMessage}");
            thirdRelId = thirdRel.Value!.Id;

            // 1. OnDueDate reminder with Audience = Counterparty -> must go to CounterpartyUserId (NOT OwnerUserId) and finish as Delivered (NOT Recurring!).
            onDueReminderId = Guid.NewGuid();
            db.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = onDueReminderId,
                DebtRelationshipId = sharedRelId,
                CreatedByUserIdentityId = OwnerUserId,
                ScheduleType = "OnDueDate",
                Status = "Scheduled",
                ScheduledForUtc = utcNow.AddMinutes(-5),
                NextDeliveryAtUtc = utcNow.AddMinutes(-5),
                Message = "Pay PHP 50.00 today",
                Audience = "Counterparty",
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow
            });

            // 2. RecurringOverdue reminder already having 7 successful deliveries -> 8th delivery must SUCCEED and stay Scheduled (NOT DeadLetter!).
            recurringReminderId = Guid.NewGuid();
            db.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = recurringReminderId,
                DebtRelationshipId = sharedRelId,
                CreatedByUserIdentityId = OwnerUserId,
                ScheduleType = "RecurringOverdue",
                Status = "Scheduled",
                ScheduledForUtc = utcNow.AddDays(-7),
                NextDeliveryAtUtc = utcNow.AddMinutes(-2),
                DeliveredAtUtc = utcNow.AddDays(-1),
                DeliveryAttemptCount = 7,
                Message = "Overdue reminder",
                Audience = "Self",
                CreatedAtUtc = utcNow.AddDays(-7),
                UpdatedAtUtc = utcNow.AddDays(-1)
            });
            for (var i = 0; i < 7; i++)
            {
                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    ReminderId = recurringReminderId,
                    RecipientUserIdentityId = OwnerUserId,
                    Channel = "InApp",
                    Status = "Delivered",
                    PreviewText = "Overdue reminder",
                    DeliveryKey = $"reminder:{recurringReminderId:D}:{i}",
                    AttemptedAtUtc = utcNow.AddDays(-7 + i),
                    DeliveredAtUtc = utcNow.AddDays(-7 + i)
                });
            }

            // 3. Reminder with 9 failed attempts BUT currently under an ACTIVE lease held by another worker -> must NOT be clobbered!
            activeLeasedReminderId = Guid.NewGuid();
            db.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = activeLeasedReminderId,
                DebtRelationshipId = sharedRelId,
                CreatedByUserIdentityId = OwnerUserId,
                ScheduleType = "OneTime",
                Status = "Scheduled",
                ScheduledForUtc = utcNow.AddMinutes(-10),
                NextDeliveryAtUtc = utcNow.AddMinutes(-10),
                DeliveryAttemptCount = 9,
                LeaseOwner = "live-worker-99",
                LeaseUntilUtc = utcNow.AddMinutes(5),
                Message = "In-flight",
                Audience = "Self",
                CreatedAtUtc = utcNow.AddMinutes(-10),
                UpdatedAtUtc = utcNow.AddMinutes(-10)
            });

            // 4. Disabled recipient user (ThirdUserId) has a due reminder and a due todo -> must NOT receive notifications!
            disabledUserReminderId = Guid.NewGuid();
            db.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = disabledUserReminderId,
                DebtRelationshipId = thirdRelId,
                CreatedByUserIdentityId = ThirdUserId,
                ScheduleType = "OneTime",
                Status = "Scheduled",
                ScheduledForUtc = utcNow.AddMinutes(-3),
                NextDeliveryAtUtc = utcNow.AddMinutes(-3),
                Message = "Disabled user self reminder",
                Audience = "Self",
                CreatedAtUtc = utcNow.AddMinutes(-3),
                UpdatedAtUtc = utcNow.AddMinutes(-3)
            });

            disabledUserTodoId = Guid.NewGuid();
            db.PersonalTodos.Add(new PersonalTodoRecord
            {
                Id = disabledUserTodoId,
                OwnerUserIdentityId = ThirdUserId,
                Title = "Disabled todo",
                Priority = "Normal",
                Status = "Open",
                ReminderAtUtc = utcNow.AddMinutes(-3),
                Version = 1,
                CreatedAtUtc = utcNow.AddMinutes(-3),
                UpdatedAtUtc = utcNow.AddMinutes(-3)
            });

            // 5. Exhausted todo (attempt 8, expired lease, not notified) -> must record DeadLetter audit and stop spinning.
            exhaustedTodoId = Guid.NewGuid();
            db.PersonalTodos.Add(new PersonalTodoRecord
            {
                Id = exhaustedTodoId,
                OwnerUserIdentityId = OwnerUserId,
                Title = "Exhausted todo",
                Priority = "Normal",
                Status = "Open",
                ReminderAtUtc = utcNow.AddMinutes(-20),
                ReminderDeliveryAttemptCount = 8,
                Version = 1,
                CreatedAtUtc = utcNow.AddMinutes(-20),
                UpdatedAtUtc = utcNow.AddMinutes(-20)
            });

            await db.SaveChangesAsync();
        }

        // Disable ThirdUserId on Platform before worker runs!
        _identityActiveByUserId[ThirdUserId] = false;

        using (var scope = _factory!.Services.CreateScope())
        {
            var store = scope.ServiceProvider.GetRequiredService<IConsumerStore>();
            await store.DeliverDueWorkAsync("repro-worker", DateTimeOffset.UtcNow, 50, CancellationToken.None);
        }

        Assert.True(_workerIdentityCheckCount > 0, "Worker must verify recipient Platform identity eligibility.");

        await using (var verify = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString)))
        {
            // 1. OnDueDate + Counterparty -> Delivered to CounterpartyUserId, terminal Delivered, minimized preview without digits.
            var onDue = await verify.PersonalReminders.SingleAsync(x => x.Id == onDueReminderId);
            Assert.Equal("Delivered", onDue.Status);
            Assert.Null(onDue.NextDeliveryAtUtc);
            Assert.Equal(1, await verify.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == CounterpartyUserId && x.RelatedId == onDueReminderId.ToString("D")));
            Assert.Equal(0, await verify.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == OwnerUserId && x.RelatedId == onDueReminderId.ToString("D")));

            // 2. RecurringOverdue 8th success -> stays Scheduled for tomorrow, NOT DeadLetter!
            var recurring = await verify.PersonalReminders.SingleAsync(x => x.Id == recurringReminderId);
            Assert.Equal("Scheduled", recurring.Status);
            Assert.NotNull(recurring.NextDeliveryAtUtc);
            Assert.Equal(8, recurring.DeliveryAttemptCount);

            // 3. Active lease held by another worker -> untouched!
            var activeLeased = await verify.PersonalReminders.SingleAsync(x => x.Id == activeLeasedReminderId);
            Assert.Equal("Scheduled", activeLeased.Status);
            Assert.Equal("live-worker-99", activeLeased.LeaseOwner);

            // 4. Disabled ThirdUserId -> ZERO in-app notifications delivered!
            Assert.Equal(0, await verify.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == ThirdUserId));

            // 5. Exhausted todo -> DeadLetter delivery audit recorded!
            Assert.Equal(1, await verify.PersonalNotificationDeliveries.CountAsync(x => x.RecipientUserIdentityId == OwnerUserId && x.Status == "DeadLetter" && x.DeliveryKey!.Contains(exhaustedTodoId.ToString("D"))));
        }
    }

    // -------------------------------------------------------------------------
    // H5 & M1: Endpoint Parity, Validation, DTO Shapes, and Bounded Pagination
    // -------------------------------------------------------------------------
    [Fact]
    public async Task H5_M1_Endpoint_parity_validation_dto_contracts_and_pagination_match_platform_and_pinoy_one()
    {
        var client = _factory!.CreateClient();

        // 1. Address create/update/delete return refreshed PersonalProfileDto (200 OK), NOT 204 or bare address!
        var addAddrRes = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            "/api/v1/personal/profile/addresses",
            OwnerCookieSessionToken,
            new { label = "Home", countryCode = "PH", addressLine1 = "123 Rizal St", cityMunicipality = "Makati", provinceState = "Metro Manila", postalCode = "1200", isPrimary = true }));
        Assert.Equal(HttpStatusCode.OK, addAddrRes.StatusCode);
        using var profileAfterAdd = JsonDocument.Parse(await addAddrRes.Content.ReadAsStringAsync());
        Assert.True(profileAfterAdd.RootElement.TryGetProperty("addresses", out var addrsElem));
        var addrId = Assert.Single(addrsElem.EnumerateArray()).GetProperty("id").GetGuid();

        var delAddrRes = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Delete,
            $"/api/v1/personal/profile/addresses/{addrId:D}",
            OwnerCookieSessionToken));
        Assert.Equal(HttpStatusCode.OK, delAddrRes.StatusCode);
        using var profileAfterDel = JsonDocument.Parse(await delAddrRes.Content.ReadAsStringAsync());
        Assert.Empty(profileAfterDel.RootElement.GetProperty("addresses").EnumerateArray());

        // 2. Contact with open debt CANNOT be soft-deleted (409 Conflict), and contacts?pageSize=1 honors bounded paging.
        var c1Res = await client.SendAsync(CreateCookieRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", OwnerCookieSessionToken, new { displayName = "Alpha" }));
        using var c1Doc = JsonDocument.Parse(await c1Res.Content.ReadAsStringAsync());
        var c1Id = c1Doc.RootElement.GetProperty("id").GetGuid();
        await client.SendAsync(CreateCookieRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", OwnerCookieSessionToken, new { displayName = "Bravo" }));

        var pagedContactsRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/utang/contacts?page=1&pageSize=1", OwnerCookieSessionToken));
        Assert.Equal(HttpStatusCode.OK, pagedContactsRes.StatusCode);
        using var pagedContactsDoc = JsonDocument.Parse(await pagedContactsRes.Content.ReadAsStringAsync());
        Assert.Single(pagedContactsDoc.RootElement.EnumerateArray());

        var relRes = await client.SendAsync(CreateCookieRequest(
            HttpMethod.Post,
            "/api/v1/personal/utang/relationships",
            OwnerCookieSessionToken,
            new { debtorContactId = c1Id, currencyCode = "PHP", initialLoanAmount = 15m, initialLoanNotes = "Open debt" }));
        using var relDoc = JsonDocument.Parse(await relRes.Content.ReadAsStringAsync());
        var relId = relDoc.RootElement.GetProperty("id").GetGuid();

        // Balance DTO must contain relationshipId
        var balRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, $"/api/v1/personal/utang/relationships/{relId:D}/balance", OwnerCookieSessionToken));
        using var balDoc = JsonDocument.Parse(await balRes.Content.ReadAsStringAsync());
        Assert.Equal(relId, balDoc.RootElement.GetProperty("relationshipId").GetGuid());

        var blockedDeleteContact = await client.SendAsync(CreateCookieRequest(HttpMethod.Post, $"/api/v1/personal/utang/contacts/{c1Id:D}/soft-delete", OwnerCookieSessionToken, new { }));
        Assert.Equal(HttpStatusCode.Conflict, blockedDeleteContact.StatusCode);

        // 3. Todo validation & lifecycle: invalid status filter -> 400; non-cancelled delete -> 409; expectedVersion mismatch -> 409; PATCH works.
        var badTodoFilter = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/todos?status=bogus", OwnerCookieSessionToken));
        Assert.Equal(HttpStatusCode.BadRequest, badTodoFilter.StatusCode);

        var todoCreateRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Post, "/api/v1/personal/todos", OwnerCookieSessionToken, new { title = "Check inventory", priority = "High" }));
        Assert.Equal(HttpStatusCode.Created, todoCreateRes.StatusCode);
        using var todoDoc = JsonDocument.Parse(await todoCreateRes.Content.ReadAsStringAsync());
        var todoId = todoDoc.RootElement.GetProperty("id").GetGuid();

        var patchTodoRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Patch, $"/api/v1/personal/todos/{todoId:D}", OwnerCookieSessionToken, new { title = "Updated via PATCH", priority = "High", expectedVersion = 1 }));
        Assert.Equal(HttpStatusCode.OK, patchTodoRes.StatusCode);

        // Open todo cannot be permanently deleted (must be Cancelled first)
        var deleteOpenTodo = await client.SendAsync(CreateCookieRequest(HttpMethod.Delete, $"/api/v1/personal/todos/{todoId:D}?expectedVersion=2", OwnerCookieSessionToken));
        Assert.Equal(HttpStatusCode.Conflict, deleteOpenTodo.StatusCode);

        await client.SendAsync(CreateCookieRequest(HttpMethod.Post, $"/api/v1/personal/todos/{todoId:D}/cancel", OwnerCookieSessionToken, new { expectedVersion = 2 }));
        var deleteStaleTodo = await client.SendAsync(CreateCookieRequest(HttpMethod.Delete, $"/api/v1/personal/todos/{todoId:D}?expectedVersion=1", OwnerCookieSessionToken));
        Assert.Equal(HttpStatusCode.Conflict, deleteStaleTodo.StatusCode);

        var deleteCancelledTodo = await client.SendAsync(CreateCookieRequest(HttpMethod.Delete, $"/api/v1/personal/todos/{todoId:D}?expectedVersion=3", OwnerCookieSessionToken));
        Assert.Equal(HttpStatusCode.NoContent, deleteCancelledTodo.StatusCode);

        // 4. Notifications unread-count returns { unreadCount }, archived returns paged envelope { items, totalCount, page, pageSize }
        var unreadRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/notifications/unread-count", OwnerCookieSessionToken));
        using var unreadDoc = JsonDocument.Parse(await unreadRes.Content.ReadAsStringAsync());
        Assert.True(unreadDoc.RootElement.TryGetProperty("unreadCount", out _));

        var archivedRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/notifications?scope=archived&page=1&pageSize=10", OwnerCookieSessionToken));
        using var archivedDoc = JsonDocument.Parse(await archivedRes.Content.ReadAsStringAsync());
        Assert.True(archivedDoc.RootElement.TryGetProperty("items", out _));
        Assert.True(archivedDoc.RootElement.TryGetProperty("totalCount", out _));

        // 5. Features active returns { isActive }, ads eligibility returns { eligible, adFreeActive, providerConfigured }
        var featRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/features/personal-ad-free/active", OwnerCookieSessionToken));
        using var featDoc = JsonDocument.Parse(await featRes.Content.ReadAsStringAsync());
        Assert.True(featDoc.RootElement.TryGetProperty("isActive", out _));

        var adsRes = await client.SendAsync(CreateCookieRequest(HttpMethod.Get, "/api/v1/personal/ads/eligibility", OwnerCookieSessionToken));
        using var adsDoc = JsonDocument.Parse(await adsRes.Content.ReadAsStringAsync());
        Assert.True(adsDoc.RootElement.TryGetProperty("eligible", out _));
        Assert.False(adsDoc.RootElement.GetProperty("providerConfigured").GetBoolean());
    }

    private async Task ConnectUsersAsync(Guid userA, Guid userB)
    {
        var now = DateTimeOffset.UtcNow;
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_ownerConnectionString));
        if (!await db.PersonalContacts.AnyAsync(x => x.OwnerUserIdentityId == userA && x.LinkedUserIdentityId == userB))
        {
            db.PersonalContacts.Add(new PersonalContactRecord
            {
                Id = Guid.NewGuid(),
                OwnerUserIdentityId = userA,
                DisplayName = $"Contact-{userB.ToString("N")[..6]}",
                ResolvedUserIdentityId = userB,
                LinkedUserIdentityId = userB,
                ConnectedAtUtc = now,
                Status = "Connected",
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
        }

        if (!await db.PersonalContacts.AnyAsync(x => x.OwnerUserIdentityId == userB && x.LinkedUserIdentityId == userA))
        {
            db.PersonalContacts.Add(new PersonalContactRecord
            {
                Id = Guid.NewGuid(),
                OwnerUserIdentityId = userB,
                DisplayName = $"Contact-{userA.ToString("N")[..6]}",
                ResolvedUserIdentityId = userA,
                LinkedUserIdentityId = userA,
                ConnectedAtUtc = now,
                Status = "Connected",
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
        }

        await db.SaveChangesAsync();
    }

    private static HttpRequestMessage CreateCookieRequest(HttpMethod method, string path, string cookieToken, object? body = null, string? bearerFallback = null)
    {
        var req = new HttpRequestMessage(method, path);
        var isSafe = method == HttpMethod.Get || method == HttpMethod.Head || method == HttpMethod.Options;
        if (isSafe || !string.IsNullOrWhiteSpace(bearerFallback))
        {
            req.Headers.TryAddWithoutValidation("Cookie", $".ExItS.Consumer.Session={cookieToken}");
        }
        else
        {
            req.Headers.TryAddWithoutValidation("Cookie", $".ExItS.Consumer.Session={cookieToken}; .ExItS.Consumer.Antiforgery=af-{cookieToken}");
            req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", $"{ControlledXsrfToken}:{cookieToken}");
            req.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
        }

        if (!string.IsNullOrWhiteSpace(bearerFallback))
        {
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", bearerFallback);
        }

        req.Headers.Host = "one.exits.localhost:2130";
        if (body is not null)
        {
            req.Content = JsonContent.Create(body);
        }

        return req;
    }

    private async Task StartControlledPlatformServerAsync()
    {
        var builder = WebApplication.CreateSlimBuilder();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        var app = builder.Build();

        // Real Platform POST /api/v1/platform/auth/introspect contract:
        // Only validates Bearer access tokens, NOT browser session cookies!
        app.MapPost("/api/v1/platform/auth/introspect", async (HttpContext http) =>
        {
            var auth = http.Request.Headers.Authorization.ToString();
            string? bearer = auth.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase)
                ? auth["Bearer ".Length..].Trim()
                : null;
            if (http.Request.ContentLength is null or 0)
            {
                return Results.BadRequest(new { title = "Body required" });
            }

            using var body = await JsonDocument.ParseAsync(http.Request.Body);
            var bodyToken = body.RootElement.TryGetProperty("token", out var t) && t.ValueKind == JsonValueKind.String
                ? t.GetString()
                : null;
            var token = bearer ?? bodyToken;

            if (token == OwnerBearerToken && _identityActiveByUserId.GetValueOrDefault(OwnerUserId, true))
            {
                return Results.Ok(new
                {
                    active = true,
                    userId = OwnerUserId,
                    username = "owner",
                    displayName = "Ana Reyes",
                    email = "ana@example.test",
                    accountClass = "Personal",
                    accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999901"),
                    homeOrganizationId = (Guid?)null,
                    organizationId = (Guid?)null,
                    productCode = (string?)null,
                    publicUserId = "EXU-OWNER01"
                });
            }

            if (token == OrgBoundBearerToken)
            {
                return Results.Ok(new
                {
                    active = true,
                    userId = OwnerUserId,
                    username = "owner",
                    displayName = "Ana Reyes",
                    organizationId = ValidOrgId,
                    productCode = "PinoyBusinessPOS"
                });
            }

            return Results.Ok(new { active = false });
        });

        // Real Platform GET /api/v1/platform/auth/me contract:
        // Validates browser session cookies / X-ExItS-Session-Token / PlatformSession (NOT Bearer access tokens!).
        app.MapGet("/api/v1/platform/auth/me", (HttpContext http) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (token == OwnerCookieSessionToken && _identityActiveByUserId.GetValueOrDefault(OwnerUserId, true))
            {
                return Results.Ok(new
                {
                    sessionId = Guid.NewGuid(),
                    userId = OwnerUserId,
                    username = "owner",
                    displayName = "Ana Reyes",
                    email = "ana@example.test",
                    accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999901"),
                    accountClass = "Personal",
                    allowedScope = "Personal",
                    homeOrganizationId = (Guid?)null,
                    organizationContextLocked = false
                });
            }

            if (token == CounterpartyCookieSessionToken && _identityActiveByUserId.GetValueOrDefault(CounterpartyUserId, true))
            {
                return Results.Ok(new
                {
                    sessionId = Guid.NewGuid(),
                    userId = CounterpartyUserId,
                    username = "counterparty",
                    displayName = "Ben Santos",
                    email = "ben@example.test",
                    accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999902"),
                    accountClass = "Personal",
                    allowedScope = "Personal",
                    homeOrganizationId = (Guid?)null,
                    organizationContextLocked = false
                });
            }

            if (token == ThirdCookieSessionToken && _identityActiveByUserId.GetValueOrDefault(ThirdUserId, true))
            {
                return Results.Ok(new
                {
                    sessionId = Guid.NewGuid(),
                    userId = ThirdUserId,
                    username = "third",
                    displayName = "Carlo Cruz",
                    email = "carlo@example.test",
                    accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999903"),
                    accountClass = "Personal",
                    allowedScope = "Personal",
                    homeOrganizationId = (Guid?)null,
                    organizationContextLocked = false
                });
            }

            if (token == StaffSessionToken)
            {
                return Results.Ok(new
                {
                    sessionId = Guid.NewGuid(),
                    userId = StaffUserId,
                    username = "staff@org000111",
                    displayName = "Org Cashier",
                    email = "staff@org000111",
                    accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999904"),
                    accountClass = "Organization",
                    allowedScope = "Organization",
                    homeOrganizationId = ValidOrgId,
                    organizationContextLocked = true
                });
            }

            if (token == AdminSessionToken)
            {
                return Results.Ok(new
                {
                    sessionId = Guid.NewGuid(),
                    userId = AdminUserId,
                    username = "admin",
                    displayName = "Platform Admin",
                    email = "admin@example.test",
                    accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999905"),
                    accountClass = "Platform",
                    allowedScope = "Platform",
                    homeOrganizationId = (Guid?)null,
                    organizationContextLocked = false
                });
            }

            return Results.Unauthorized();
        });

        app.MapGet("/api/v1/me/public-identity", (HttpContext http) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (token == OwnerCookieSessionToken)
            {
                return Results.Ok(new { publicUserId = "EXU-OWNER01", qrPayload = "exits://u/EXU-OWNER01", displayName = "Ana Reyes", status = "Active" });
            }

            if (token == CounterpartyCookieSessionToken)
            {
                return Results.Ok(new { publicUserId = "EXU-COUNT02", qrPayload = "exits://u/EXU-COUNT02", displayName = "Ben Santos", status = "Active" });
            }

            if (token == ThirdCookieSessionToken)
            {
                return Results.Ok(new { publicUserId = "EXU-THIRD03", qrPayload = "exits://u/EXU-THIRD03", displayName = "Carlo Cruz", status = "Active" });
            }

            return Results.Unauthorized();
        });

        app.MapPost("/api/v1/users/resolve-public-id", async (HttpContext http) =>
        {
            Interlocked.Increment(ref _workerIdentityCheckCount);
            using var doc = await JsonDocument.ParseAsync(http.Request.Body);
            var raw = doc.RootElement.TryGetProperty("publicUserIdOrQrPayload", out var p) ? p.GetString() : null;
            return raw switch
            {
                "EXU-OWNER01" when _identityActiveByUserId.GetValueOrDefault(OwnerUserId, true) =>
                    Results.Ok(new { publicUserId = "EXU-OWNER01", userIdentityId = OwnerUserId, displayName = "Ana Reyes", status = "Active", isSelf = false }),
                "EXU-COUNT02" when _identityActiveByUserId.GetValueOrDefault(CounterpartyUserId, true) =>
                    Results.Ok(new { publicUserId = "EXU-COUNT02", userIdentityId = CounterpartyUserId, displayName = "Ben Santos", status = "Active", isSelf = false }),
                "EXU-THIRD03" when _identityActiveByUserId.GetValueOrDefault(ThirdUserId, true) =>
                    Results.Ok(new { publicUserId = "EXU-THIRD03", userIdentityId = ThirdUserId, displayName = "Carlo Cruz", status = "Active", isSelf = false }),
                _ => Results.NotFound()
            };
        });

        app.MapPost("/api/v1/platform/antiforgery/validate", (HttpContext http) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (string.IsNullOrWhiteSpace(token))
            {
                return Results.Unauthorized();
            }

            var xsrf = http.Request.Headers["X-XSRF-TOKEN"].FirstOrDefault();
            var cookie = http.Request.Headers.Cookie.ToString();
            if (xsrf == $"{ControlledXsrfToken}:{token}"
                && cookie.Contains($".ExItS.Consumer.Antiforgery=af-{token}", StringComparison.Ordinal))
            {
                return Results.NoContent();
            }

            return Results.BadRequest(new { errorCode = "platform.antiforgery.invalid" });
        });

        // Worker S2S / internal identity eligibility endpoint (and fallback):
        app.MapGet("/api/v1/platform/internal/identities/{userId:guid}/eligibility", (Guid userId, HttpContext http) =>
        {
            if (http.Request.Headers.Authorization.ToString() != $"Bearer {ControlledS2SToken}")
            {
                return Results.Unauthorized();
            }

            Interlocked.Increment(ref _workerIdentityCheckCount);
            var active = _identityActiveByUserId.GetValueOrDefault(userId, false);
            return Results.Ok(new
            {
                identityId = userId,
                accountClass = "Personal",
                accountProfileId = Guid.Parse("99999999-9999-9999-9999-999999999901"),
                homeOrganizationId = (Guid?)null,
                eligibleForConsumer = active,
                isDisabled = !active,
                active
            });
        });

        app.MapGet("/api/v1/platform/internal/users/{userId:guid}/authorized-organizations", (Guid userId, HttpContext http) =>
        {
            if (http.Request.Headers.Authorization.ToString() != $"Bearer {ControlledS2SToken}")
            {
                return Results.Unauthorized();
            }

            if (userId != OwnerUserId)
            {
                return Results.Ok(new { items = Array.Empty<object>() });
            }

            return Results.Ok(new
            {
                items = new[]
                {
                    new { organizationId = ValidOrgId, organizationDisplayName = "Sari-Sari Mart" }
                }
            });
        });

        app.MapGet("/api/v1/platform/internal/users/{userId:guid}/authorized-organizations/{organizationId:guid}", (Guid userId, Guid organizationId, HttpContext http) =>
        {
            if (http.Request.Headers.Authorization.ToString() != $"Bearer {ControlledS2SToken}")
            {
                return Results.Unauthorized();
            }

            if (organizationId == RateLimitedOrgId)
            {
                return Results.StatusCode(StatusCodes.Status429TooManyRequests);
            }

            if (userId == OwnerUserId && organizationId == ValidOrgId)
            {
                return Results.Ok(new { organizationId = ValidOrgId, organizationDisplayName = "Sari-Sari Mart" });
            }

            return Results.NotFound();
        });

        app.MapPost("/api/v1/platform/internal/identities/resolve-public-id", async (HttpContext http) =>
        {
            if (http.Request.Headers.Authorization.ToString() != $"Bearer {ControlledS2SToken}")
            {
                return Results.Unauthorized();
            }

            using var doc = await JsonDocument.ParseAsync(http.Request.Body);
            var raw = doc.RootElement.TryGetProperty("publicUserIdOrQrPayload", out var p) ? p.GetString() : null;
            return raw switch
            {
                "EXU-OWNER01" when _identityActiveByUserId.GetValueOrDefault(OwnerUserId, true) =>
                    Results.Ok(new { publicUserId = "EXU-OWNER01", userIdentityId = OwnerUserId, displayName = "Ana Reyes", status = "Active", isSelf = false }),
                "EXU-COUNT02" when _identityActiveByUserId.GetValueOrDefault(CounterpartyUserId, true) =>
                    Results.Ok(new { publicUserId = "EXU-COUNT02", userIdentityId = CounterpartyUserId, displayName = "Ben Santos", status = "Active", isSelf = false }),
                "EXU-THIRD03" when _identityActiveByUserId.GetValueOrDefault(ThirdUserId, true) =>
                    Results.Ok(new { publicUserId = "EXU-THIRD03", userIdentityId = ThirdUserId, displayName = "Carlo Cruz", status = "Active", isSelf = false }),
                _ => Results.NotFound()
            };
        });

        // Real Platform AccountScopeGuardMiddleware returns 403 Forbidden to Personal sessions on /api/v1/platform/organizations/* !
        app.MapGet("/api/v1/platform/organizations/{organizationId:guid}/document-public-identity", (Guid organizationId) =>
        {
            if (organizationId == RateLimitedOrgId)
            {
                return Results.StatusCode(StatusCodes.Status429TooManyRequests);
            }

            if (organizationId == BadRequestOrgId)
            {
                return Results.BadRequest();
            }

            if (organizationId == MissingOrgId)
            {
                return Results.NotFound();
            }

            return Results.StatusCode(StatusCodes.Status403Forbidden);
        });

        // Real Personal-authorized merchant lookup routes on Platform:
        app.MapGet("/api/v1/personal/linked-merchants", (HttpContext http) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (token != OwnerCookieSessionToken)
            {
                return Results.Unauthorized();
            }

            return Results.Ok(new
            {
                items = new[]
                {
                    new
                    {
                        linkedCustomerId = Guid.NewGuid(),
                        businessCustomerId = Guid.NewGuid(),
                        organizationId = ValidOrgId,
                        organizationDisplayName = "Sari-Sari Mart",
                        customerDisplayName = "Ana Reyes",
                        linkStatus = "Active",
                        linkedAtUtc = DateTimeOffset.UtcNow
                    }
                },
                totalCount = 1,
                page = 1,
                pageSize = 100
            });
        });

        app.MapGet("/api/v1/personal/customer-link-requests", (HttpContext http, string? probeOrg) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (token != OwnerCookieSessionToken)
            {
                return Results.Unauthorized();
            }

            return Results.Ok(Array.Empty<object>());
        });

        app.MapGet("/api/v1/personal/customer-link-requests/history", (HttpContext http) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (token != OwnerCookieSessionToken)
            {
                return Results.Unauthorized();
            }

            return Results.Ok(Array.Empty<object>());
        });

        // Also simulate 429 when RateLimitedOrgId is probed on capability check
        app.MapGet("/api/v1/personal/linked-merchants/{organizationId:guid}/ordering-capability", (Guid organizationId, HttpContext http) =>
        {
            var token = ExtractSessionFromHttp(http);
            if (token != OwnerCookieSessionToken)
            {
                return Results.Unauthorized();
            }

            if (organizationId == RateLimitedOrgId)
            {
                return Results.StatusCode(StatusCodes.Status429TooManyRequests);
            }

            if (organizationId == BadRequestOrgId)
            {
                return Results.BadRequest();
            }

            if (organizationId == ForbiddenOrgId)
            {
                return Results.StatusCode(StatusCodes.Status403Forbidden);
            }

            if (organizationId == ValidOrgId)
            {
                return Results.Ok(new
                {
                    organizationId = ValidOrgId,
                    canCustomerOrder = true,
                    canCustomerDelivery = false,
                    organizationDisplayName = "Sari-Sari Mart"
                });
            }

            return Results.NotFound();
        });

        await app.StartAsync();
        _mockPlatformApp = app;
        _mockPlatformBaseUrl = app.Urls.Single();
    }

    private static string? ExtractSessionFromHttp(HttpContext http)
    {
        var sessionHeader = http.Request.Headers["X-ExItS-Session-Token"].FirstOrDefault();
        if (!string.IsNullOrWhiteSpace(sessionHeader))
        {
            return sessionHeader.Trim();
        }

        var auth = http.Request.Headers.Authorization.ToString();
        if (auth.StartsWith("PlatformSession ", StringComparison.OrdinalIgnoreCase))
        {
            return auth["PlatformSession ".Length..].Trim();
        }

        var cookie = http.Request.Headers.Cookie.ToString();
        foreach (var part in cookie.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            var eq = part.IndexOf('=');
            if (eq <= 0)
            {
                continue;
            }

            var name = part[..eq].Trim();
            var val = part[(eq + 1)..].Trim();
            if (name is ".ExItS.Consumer.Session" or "__Host-ExItS.Consumer.Session" or ".ExItS.Platform.Auth")
            {
                return val;
            }
        }

        return null;
    }
}

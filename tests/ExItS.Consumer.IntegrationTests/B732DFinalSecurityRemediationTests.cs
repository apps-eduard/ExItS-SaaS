using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text.Json;
using ExItS.Consumer.Application;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

/// <summary>
/// Stage B7.3.2D live multi-instance security &amp; rate-limit remediation suite verifying:
/// 1. <c>B732-H1-01</c>: Dedicated no-cookie/no-redirect antiforgery proxy client with strict cookie/header allowlisting and zero cross-user cookie bleed.
/// 2. <c>B732-H1-02</c>: Authenticated S2S Bearer introspection with caller/token abuse isolation, preserved public rate limits, and authoritative scope/suspension checks.
/// 3. <c>B732-H3-01</c>: Pre-authenticated internal S2S rate-limit &amp; concurrency separation, unauthorized brute-force rejection, and worker transient-throttle resilience without premature DeadLetter.
/// </summary>
public sealed class B732DFinalSecurityRemediationTests : IAsyncLifetime
{
    private const string ConsumerHost = "one.exits.localhost:2130";
    private const string ConsumerOrigin = "http://one.exits.localhost:2130";
    private const string AdminHost = "admin.exits.localhost:5195";
    private const string StrongS2SToken = "b732d-final-remediation-s2s-secret-0123456789abcdef";

    private readonly PostgreSqlContainer _platformContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_platform_b732d")
        .Build();

    private readonly PostgreSqlContainer _consumerContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private readonly List<Process> _spawnedProcesses = [];
    private string _platformBaseUrl = string.Empty;
    private string _consumerInstanceABaseUrl = string.Empty;
    private string _consumerInstanceBBaseUrl = string.Empty;
    private string _consumerOwnerCs = string.Empty;
    private string _consumerAppCs = string.Empty;

    public async Task InitializeAsync()
    {
        await Task.WhenAll(_platformContainer.StartAsync(), _consumerContainer.StartAsync());

        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _consumerContainer.GetConnectionString(),
            "exits_consumer",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        _consumerOwnerCs = provisioned.OwnerConnectionString;
        _consumerAppCs = provisioned.AppConnectionString;

        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(_consumerOwnerCs);
        await using (var ownerDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerOwnerCs)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(ownerDb, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(_consumerOwnerCs, provisioned.AppRole);

        _platformBaseUrl = await StartRealPlatformApiAsync(_platformContainer.GetConnectionString(), StrongS2SToken);
        (_, _consumerInstanceABaseUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl, StrongS2SToken);
        (_, _consumerInstanceBBaseUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl, StrongS2SToken);
    }

    public async Task DisposeAsync()
    {
        foreach (var proc in _spawnedProcesses)
        {
            await StopProcessSafeAsync(proc);
        }

        await Task.WhenAll(
            _platformContainer.DisposeAsync().AsTask(),
            _consumerContainer.DisposeAsync().AsTask());
    }

    [Fact]
    public async Task B732_H1_01_AntiforgeryBootstrap_IsolatesCookiesAndTokensAcrossMultipleBrowserUsers_AndRejectsCrossUserReuse()
    {
        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerA = CreateHttpClient(_consumerInstanceABaseUrl);
        using var consumerB = CreateHttpClient(_consumerInstanceBBaseUrl);

        var ana = await RegisterAndLoginSessionOnlyAsync(platformHttp, "Ana Browser");
        var ben = await RegisterAndLoginSessionOnlyAsync(platformHttp, "Ben Browser");
        var cara = await RegisterAndLoginSessionOnlyAsync(platformHttp, "Cara Browser");

        // 1. Bootstrap Ana on Consumer Instance A via /api/v1/personal/antiforgery/token (with injected foreign cookies that must NOT be forwarded).
        var anaCsrf = await BootstrapAntiforgeryViaConsumerAsync(
            consumerA,
            "/api/v1/personal/antiforgery/token",
            $"{ana.SessionCookie}; .ExItS.Business.Session=business.foreign; .ExItS.Admin.Antiforgery=admin-af; unrelated_tracker=xyz");
        Assert.True(anaCsrf.HadSetCookie, "Ana must receive Set-Cookie for .ExItS.Consumer.Antiforgery.");

        // 2. Immediately bootstrap Ben on the SAME Consumer Instance A via /api/v1/personal/antiforgery/token.
        //    Previously, unnamed HttpClient pooled Ana's .ExItS.Consumer.Antiforgery cookie so Ben received NO Set-Cookie
        //    and Ben's X-XSRF-TOKEN was bound to Ana's pooled cookie!
        var benCsrf = await BootstrapAntiforgeryViaConsumerAsync(
            consumerA,
            "/api/v1/personal/antiforgery/token",
            $"{ben.SessionCookie}; .ExItS.Business.Antiforgery=biz-af; arbitrary=1");
        Assert.True(benCsrf.HadSetCookie, "Ben must receive his own Set-Cookie for .ExItS.Consumer.Antiforgery without pooled cookie bleed from Ana.");
        Assert.NotEqual(anaCsrf.AntiforgeryCookie, benCsrf.AntiforgeryCookie);
        Assert.NotEqual(anaCsrf.RequestToken, benCsrf.RequestToken);

        // 3. Bootstrap Cara on Consumer Instance A via /api/v1/platform/antiforgery/token AND an anonymous browser caller.
        var caraCsrf = await BootstrapAntiforgeryViaConsumerAsync(
            consumerA,
            "/api/v1/platform/antiforgery/token",
            cara.SessionCookie);
        Assert.True(caraCsrf.HadSetCookie, "Cara must receive her own Set-Cookie for .ExItS.Consumer.Antiforgery.");
        Assert.NotEqual(anaCsrf.AntiforgeryCookie, caraCsrf.AntiforgeryCookie);
        Assert.NotEqual(benCsrf.AntiforgeryCookie, caraCsrf.AntiforgeryCookie);

        var anonCsrf = await BootstrapAntiforgeryViaConsumerAsync(
            consumerA,
            "/api/v1/personal/antiforgery/token",
            cookieHeader: null);
        Assert.True(anonCsrf.HadSetCookie, "Anonymous browser bootstrap must also receive its own .ExItS.Consumer.Antiforgery cookie.");
        Assert.NotEqual(benCsrf.AntiforgeryCookie, anonCsrf.AntiforgeryCookie);

        // 4. Every user's browser cookie mutation succeeds across BOTH Consumer Instance A and Consumer Instance B!
        foreach (var (client, user, csrf, title) in new[]
        {
            (consumerA, ana, anaCsrf, "Ana Todo on Instance A"),
            (consumerB, ben, benCsrf, "Ben Todo on Instance B"),
            (consumerA, ben, benCsrf, "Ben Todo on Instance A"),
            (consumerB, cara, caraCsrf, "Cara Todo on Instance B")
        })
        {
            using var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos");
            req.Headers.Host = ConsumerHost;
            req.Headers.TryAddWithoutValidation("Origin", ConsumerOrigin);
            req.Headers.TryAddWithoutValidation("Cookie", $"{user.SessionCookie}; {csrf.AntiforgeryCookie}");
            req.Headers.TryAddWithoutValidation(csrf.HeaderName, csrf.RequestToken);
            req.Content = JsonContent.Create(new { title });
            var res = await client.SendAsync(req);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        // 5. Cross-user CSRF contamination check: Ben's session + Ben's request token paired with Ana's antiforgery cookie MUST fail 400!
        using (var crossCookieReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            crossCookieReq.Headers.Host = ConsumerHost;
            crossCookieReq.Headers.TryAddWithoutValidation("Origin", ConsumerOrigin);
            crossCookieReq.Headers.TryAddWithoutValidation("Cookie", $"{ben.SessionCookie}; {anaCsrf.AntiforgeryCookie}");
            crossCookieReq.Headers.TryAddWithoutValidation(benCsrf.HeaderName, benCsrf.RequestToken);
            crossCookieReq.Content = JsonContent.Create(new { title = "Cross-User Bleed Must Fail" });
            var crossRes = await consumerA.SendAsync(crossCookieReq);
            Assert.Equal(HttpStatusCode.BadRequest, crossRes.StatusCode);
        }

        // 6. Ben's session + Ben's antiforgery cookie paired with Ana's request token MUST also fail 400!
        using (var crossTokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            crossTokenReq.Headers.Host = ConsumerHost;
            crossTokenReq.Headers.TryAddWithoutValidation("Origin", ConsumerOrigin);
            crossTokenReq.Headers.TryAddWithoutValidation("Cookie", $"{ben.SessionCookie}; {benCsrf.AntiforgeryCookie}");
            crossTokenReq.Headers.TryAddWithoutValidation(anaCsrf.HeaderName, anaCsrf.RequestToken);
            crossTokenReq.Content = JsonContent.Create(new { title = "Cross-Token Must Fail" });
            var crossTokenRes = await consumerB.SendAsync(crossTokenReq);
            Assert.Equal(HttpStatusCode.BadRequest, crossTokenRes.StatusCode);
        }
    }

    [Fact]
    public async Task B732_H1_02_BearerIntrospection_IsolatesInvalidTokenAbuse_SupportsHighThroughputLegitimateTraffic_AndPreservesPublicRateLimits()
    {
        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerA = CreateHttpClient(_consumerInstanceABaseUrl);
        using var consumerB = CreateHttpClient(_consumerInstanceBBaseUrl);

        var ana = await RegisterAndMintBearerAsync(platformHttp, "Ana Bearer");
        var ben = await RegisterAndMintBearerAsync(platformHttp, "Ben Bearer");
        var admin = await CreateAndMintPlatformAdminBearerAsync(platformHttp);

        // 1. Public Platform /api/v1/platform/auth/introspect MUST keep its public 60 / 15 min per-IP rate limit!
        //    Exhaust the public endpoint directly on Platform.Api and confirm request #61+ returns 429 Too Many Requests.
        var sawPublic429 = false;
        for (var i = 0; i < 65; i++)
        {
            var pubRes = await platformHttp.PostAsJsonAsync("/api/v1/platform/auth/introspect", new { token = "public-probe-token" });
            if (pubRes.StatusCode == HttpStatusCode.TooManyRequests)
            {
                sawPublic429 = true;
                break;
            }
        }

        Assert.True(sawPublic429, "Public /api/v1/platform/auth/introspect must preserve its 60/15m per-IP rate limit.");

        // 2. Unauthenticated attacker sends 80 invalid Bearer requests (both malformed strings AND random 43-char base64url tokens)
        //    across Consumer Instance A and Consumer Instance B. None may exhaust legitimate users' shared allowance!
        for (var i = 0; i < 40; i++)
        {
            using var garbageReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me");
            garbageReq.Headers.Host = ConsumerHost;
            garbageReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", $"invalid-garbage-{i}");
            var garbageRes = await consumerA.SendAsync(garbageReq);
            Assert.True(
                garbageRes.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.TooManyRequests,
                $"Expected 401/429 for garbage token #{i}, got {(int)garbageRes.StatusCode}");

            var randomOpaque = CreateRandomBase64UrlToken(32);
            using var randomReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me");
            randomReq.Headers.Host = ConsumerHost;
            randomReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", randomOpaque);
            var randomRes = await consumerB.SendAsync(randomReq);
            Assert.True(
                randomRes.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.TooManyRequests,
                $"Expected 401/429 for random token #{i}, got {(int)randomRes.StatusCode}");
        }

        // 3. Immediately send 120 legitimate Personal Bearer requests across Ana and Ben across Consumer Instances A & B
        //    (well past the old 60/15m public introspect limit AND even after the public endpoint on 127.0.0.1 is already at 429!).
        for (var i = 0; i < 120; i++)
        {
            var client = (i % 2 == 0) ? consumerA : consumerB;
            var bearer = (i % 2 == 0) ? ana.BearerToken : ben.BearerToken;
            var path = (i % 3 == 0) ? "/api/v1/personal/profile" : "/api/v1/personal/me";

            using var req = new HttpRequestMessage(HttpMethod.Get, path);
            req.Headers.Host = ConsumerHost;
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", bearer);
            var res = await client.SendAsync(req);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        // 3b. Caller invalid-Bearer abuse control: pushing invalid Bearer attempts on Instance A past the per-IP limit (150/min)
        //     throttles further abusive invalid tokens on Instance A with 429 Too Many Requests + Retry-After, while never
        //     exhausting Platform's S2S introspection allowance for Instance B!
        var sawAbuse429 = false;
        for (var i = 0; i < 120; i++)
        {
            using var floodReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me");
            floodReq.Headers.Host = ConsumerHost;
            floodReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", $"invalid-flood-token-{i:D4}");
            var floodRes = await consumerA.SendAsync(floodReq);
            if (floodRes.StatusCode == HttpStatusCode.TooManyRequests)
            {
                Assert.NotNull(floodRes.Headers.RetryAfter);
                sawAbuse429 = true;
                break;
            }

            Assert.Equal(HttpStatusCode.Unauthorized, floodRes.StatusCode);
        }

        Assert.True(sawAbuse429, "Abusive invalid Bearer flood from one caller IP must trigger 429 caller rate limiting.");

        for (var i = 0; i < 20; i++)
        {
            using var cleanLegitReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me");
            cleanLegitReq.Headers.Host = ConsumerHost;
            cleanLegitReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ana.BearerToken);
            var cleanLegitRes = await consumerB.SendAsync(cleanLegitReq);
            Assert.Equal(HttpStatusCode.OK, cleanLegitRes.StatusCode);
        }

        // 4. Unauthorized direct calls to /api/v1/platform/internal/auth/introspect MUST be rejected 401!
        using (var noSecretReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/internal/auth/introspect"))
        {
            noSecretReq.Content = JsonContent.Create(new { token = ana.BearerToken });
            Assert.Equal(HttpStatusCode.Unauthorized, (await platformHttp.SendAsync(noSecretReq)).StatusCode);
        }

        using (var userTokenAsSecretReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/internal/auth/introspect"))
        {
            userTokenAsSecretReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ana.BearerToken);
            userTokenAsSecretReq.Content = JsonContent.Create(new { token = ana.BearerToken });
            Assert.Equal(HttpStatusCode.Unauthorized, (await platformHttp.SendAsync(userTokenAsSecretReq)).StatusCode);
        }

        // 5. Authoritative account-class and live suspension checks remain strictly enforced!
        using (var adminReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me"))
        {
            adminReq.Headers.Host = ConsumerHost;
            adminReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", admin.BearerToken);
            Assert.Equal(HttpStatusCode.Forbidden, (await consumerB.SendAsync(adminReq)).StatusCode);
        }

        await SuspendPlatformUserDirectAsync(ben.UserId);
        using (var suspendedBenB = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/me"))
        {
            suspendedBenB.Headers.Host = ConsumerHost;
            suspendedBenB.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ben.BearerToken);
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumerB.SendAsync(suspendedBenB)).StatusCode);
        }
    }

    [Fact]
    public async Task B732_H3_01_InternalS2SRateLimiting_SeparatesAuthenticatedTrafficAbove240PerMin_ThrottlesUnauthorizedProbes_AndPreventsTransientThrottleDeadLetter()
    {
        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerA = CreateHttpClient(_consumerInstanceABaseUrl);

        var ana = await RegisterAndMintBearerAsync(platformHttp, "Ana S2S");

        // 1. Unauthorized S2S probes MUST NOT obtain internal rate-limit exemptions:
        //    Flooding /api/v1/platform/internal/* with invalid credentials must yield only 401 and 429 (never 200),
        //    must trigger per-IP throttling (429), and must consume ZERO permits from the authenticated S2S quota.
        var sawUnauth401 = false;
        var sawUnauth429 = false;
        for (var i = 0; i < 260; i++)
        {
            using var badReq = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/platform/internal/identities/{ana.UserId:D}/eligibility");
            badReq.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", $"wrong-secret-attempt-{i:D4}-padding-to-32-chars");
            var badRes = await platformHttp.SendAsync(badReq);
            Assert.True(badRes.StatusCode is HttpStatusCode.Unauthorized or HttpStatusCode.TooManyRequests);
            if (badRes.StatusCode == HttpStatusCode.Unauthorized)
            {
                sawUnauth401 = true;
            }
            else if (badRes.StatusCode == HttpStatusCode.TooManyRequests)
            {
                sawUnauth429 = true;
                break;
            }
        }

        Assert.True(sawUnauth401, "Unauthorized S2S request must be rejected with 401 before rate limit exhaustion.");
        Assert.True(sawUnauth429, "Repeated unauthorized S2S probes must be rate-limited (429) without internal exemption.");

        // 2. Immediately execute 320 authenticated S2S requests (> 240/min previous GlobalLimiter cap) from the SAME loopback IP!
        //    All 320 MUST succeed with 200 OK and 0 HTTP 429s, and Consumer.Api S2S-backed reads remain 200 OK!
        for (var i = 0; i < 320; i++)
        {
            var path = (i % 4 == 0)
                ? $"/api/v1/platform/internal/users/{ana.UserId:D}/authorized-organizations"
                : $"/api/v1/platform/internal/identities/{ana.UserId:D}/eligibility";
            using var s2sReq = new HttpRequestMessage(HttpMethod.Get, path);
            s2sReq.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", StrongS2SToken);
            var s2sRes = await platformHttp.SendAsync(s2sReq);
            Assert.Equal(HttpStatusCode.OK, s2sRes.StatusCode);
        }

        using (var postBurstConsumerReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/blocked-businesses"))
        {
            postBurstConsumerReq.Headers.Host = ConsumerHost;
            postBurstConsumerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ana.BearerToken);
            Assert.Equal(HttpStatusCode.OK, (await consumerA.SendAsync(postBurstConsumerReq)).StatusCode);
        }

        // 3. Transient S2S 429 throttling MUST NOT prematurely dead-letter legitimate reminders or todos:
        //    Spin up a controlled stub Platform S2S server that returns 429 Too Many Requests (Retry-After: 5) for 10 ticks,
        //    then returns 200 OK eligible=true on tick 11, while returning eligible=false (suspended) for a suspended user!
        var suspendedUserId = Guid.NewGuid();
        var throttleActive = true;
        await using var throttleServer = await StartTransientThrottlePlatformStubAsync(
            ana.UserId,
            suspendedUserId,
            () => throttleActive);

        var dueAt = DateTimeOffset.UtcNow.AddMinutes(-10);
        var contactId = Guid.NewGuid();
        var relId = Guid.NewGuid();
        var activeReminderId = Guid.NewGuid();
        var activeTodoId = Guid.NewGuid();
        var suspendedTodoId = Guid.NewGuid();

        await using (var seedDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerAppCs)))
        {
            if (!await seedDb.PersonalUserProfiles.AnyAsync(p => p.UserIdentityId == ana.UserId))
                seedDb.PersonalUserProfiles.Add(new PersonalUserProfileRecord { UserIdentityId = ana.UserId, CreatedAtUtc = dueAt, UpdatedAtUtc = dueAt });
            if (!await seedDb.PersonalUserProfiles.AnyAsync(p => p.UserIdentityId == suspendedUserId))
                seedDb.PersonalUserProfiles.Add(new PersonalUserProfileRecord { UserIdentityId = suspendedUserId, CreatedAtUtc = dueAt, UpdatedAtUtc = dueAt });
            seedDb.PersonalContacts.Add(new PersonalContactRecord
            {
                Id = contactId,
                OwnerUserIdentityId = ana.UserId,
                DisplayName = "Counterparty",
                Status = "LocalOnly",
                CreatedAtUtc = dueAt,
                UpdatedAtUtc = dueAt
            });
            seedDb.PersonalDebtRelationships.Add(new PersonalDebtRelationshipRecord
            {
                Id = relId,
                LedgerOwnerUserIdentityId = ana.UserId,
                DebtorUserIdentityId = ana.UserId,
                CreditorContactId = contactId,
                CurrencyCode = "PHP",
                CurrentBalance = 100m,
                Status = "Active",
                AggregateVersion = 1,
                CreatedAtUtc = dueAt,
                UpdatedAtUtc = dueAt
            });
            seedDb.PersonalReminders.Add(new PersonalReminderRecord
            {
                Id = activeReminderId,
                DebtRelationshipId = relId,
                CreatedByUserIdentityId = ana.UserId,
                ScheduleType = "OneTime",
                Audience = "Self",
                Message = "Pay electric bill",
                Status = "Scheduled",
                ScheduledForUtc = dueAt,
                NextDeliveryAtUtc = dueAt,
                CreatedAtUtc = dueAt,
                UpdatedAtUtc = dueAt
            });
            seedDb.PersonalTodos.AddRange(
                new PersonalTodoRecord
                {
                    Id = activeTodoId,
                    OwnerUserIdentityId = ana.UserId,
                    Title = "Legitimate throttled todo",
                    Status = "Open",
                    ReminderAtUtc = dueAt,
                    CreatedAtUtc = dueAt,
                    UpdatedAtUtc = dueAt
                },
                new PersonalTodoRecord
                {
                    Id = suspendedTodoId,
                    OwnerUserIdentityId = suspendedUserId,
                    Title = "Suspended recipient todo",
                    Status = "Open",
                    ReminderAtUtc = dueAt,
                    CreatedAtUtc = dueAt,
                    UpdatedAtUtc = dueAt
                });
            await seedDb.SaveChangesAsync();
        }

        // Run 10 worker ticks while S2S returns 429 for Ana and 200 (isDisabled=true) for suspendedUserId.
        var tickClock = DateTimeOffset.UtcNow;
        for (var tick = 0; tick < 10; tick++)
        {
            await RunSingleWorkerTickAgainstPlatformAsync(throttleServer.BaseUrl, $"throttle-worker-{tick}", tickClock);
            tickClock = tickClock.AddSeconds(20);
        }

        await using (var midCheck = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerAppCs)))
        {
            var rem = await midCheck.PersonalReminders.AsNoTracking().SingleAsync(x => x.Id == activeReminderId);
            var todo = await midCheck.PersonalTodos.AsNoTracking().SingleAsync(x => x.Id == activeTodoId);

            // Active user's reminder & todo MUST NOT be DeadLetter after 10 transient 429 ticks, and 0 notifications sent while throttled!
            Assert.Equal("Scheduled", rem.Status);
            Assert.Null(todo.ReminderNotifiedAtUtc);
            Assert.Equal(0, await midCheck.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == ana.UserId));
            Assert.Equal(0, await midCheck.PersonalNotificationDeliveries.CountAsync(x => x.RecipientUserIdentityId == ana.UserId && x.Status == "DeadLetter"));

            // Meanwhile, genuinely suspended user's todo MUST fail closed and reach DeadLetter at 8 attempts!
            Assert.Equal(0, await midCheck.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == suspendedUserId));
            Assert.Equal(1, await midCheck.PersonalNotificationDeliveries.CountAsync(x => x.RecipientUserIdentityId == suspendedUserId && x.Status == "DeadLetter"));
        }

        // Clear transient throttling -> next tick delivers Ana's reminder & todo cleanly (exact 1 notification each, deduplicated on repeat tick)!
        throttleActive = false;
        await RunSingleWorkerTickAgainstPlatformAsync(throttleServer.BaseUrl, "recovery-worker-1", tickClock.AddSeconds(30));
        await RunSingleWorkerTickAgainstPlatformAsync(throttleServer.BaseUrl, "recovery-worker-2", tickClock.AddSeconds(60));

        await using (var finalCheck = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerAppCs)))
        {
            var rem = await finalCheck.PersonalReminders.AsNoTracking().SingleAsync(x => x.Id == activeReminderId);
            var todo = await finalCheck.PersonalTodos.AsNoTracking().SingleAsync(x => x.Id == activeTodoId);
            Assert.Equal("Delivered", rem.Status);
            Assert.NotNull(todo.ReminderNotifiedAtUtc);
            Assert.Equal(1, await finalCheck.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == ana.UserId && x.RelatedId == activeReminderId.ToString("D")));
            Assert.Equal(1, await finalCheck.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == ana.UserId && x.RelatedId == activeTodoId.ToString("D")));
        }
    }

    private async Task RunSingleWorkerTickAgainstPlatformAsync(string platformUrl, string workerId, DateTimeOffset utcNow)
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["PlatformAuth:BaseUrl"] = platformUrl,
                ["PlatformAuth:InternalServiceToken"] = StrongS2SToken
            })
            .Build();

        using var handler = new SocketsHttpHandler { UseCookies = false, AllowAutoRedirect = false };
        using var http = new HttpClient(handler)
        {
            BaseAddress = new Uri(platformUrl.TrimEnd('/') + "/"),
            Timeout = TimeSpan.FromSeconds(10)
        };
        var identityClient = new ExItS.Consumer.Api.Identity.HttpPlatformIdentityClient(http, config);
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerAppCs));
        var store = new ConsumerStore(db, identityClient);
        await store.DeliverDueWorkAsync(workerId, utcNow, 50, CancellationToken.None);
    }

    private static async Task<TransientStubHandle> StartTransientThrottlePlatformStubAsync(
        Guid activeUserId,
        Guid suspendedUserId,
        Func<bool> isThrottled)
    {
        var port = GetFreeLoopbackPort();
        var baseUrl = $"http://127.0.0.1:{port}";
        var builder = WebApplication.CreateSlimBuilder();
        builder.WebHost.UseUrls(baseUrl);
        builder.Logging.ClearProviders();
        var app = builder.Build();

        app.MapGet("/api/v1/platform/internal/identities/{userId:guid}/eligibility", (Guid userId, HttpContext http) =>
        {
            var token = http.Request.Headers["X-ExItS-Internal-Token"].FirstOrDefault()
                ?? (http.Request.Headers.Authorization.ToString().StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase)
                    ? http.Request.Headers.Authorization.ToString()["Bearer ".Length..].Trim()
                    : null);
            if (token != StrongS2SToken)
            {
                return Results.Unauthorized();
            }

            if (userId == suspendedUserId)
            {
                return Results.Ok(new
                {
                    identityId = suspendedUserId,
                    status = "Suspended",
                    active = false,
                    isDisabled = true,
                    eligibleForConsumer = false,
                    accountClass = "Personal",
                    displayName = "Suspended User"
                });
            }

            if (userId == activeUserId && isThrottled())
            {
                http.Response.Headers.RetryAfter = "5";
                return Results.Json(
                    new { errorCode = "platform.rate_limit.exceeded", detail = "Rate limited" },
                    statusCode: StatusCodes.Status429TooManyRequests);
            }

            return Results.Ok(new
            {
                identityId = userId,
                status = "Active",
                active = true,
                isDisabled = false,
                eligibleForConsumer = true,
                accountClass = "Personal",
                accountProfileId = Guid.NewGuid(),
                displayName = "Active User"
            });
        });

        await app.StartAsync();
        return new TransientStubHandle(app, baseUrl);
    }

    private sealed class TransientStubHandle(WebApplication app, string baseUrl) : IAsyncDisposable
    {
        public string BaseUrl { get; } = baseUrl;

        public async ValueTask DisposeAsync()
        {
            await app.StopAsync();
            await app.DisposeAsync();
        }
    }

    private static async Task<(bool HadSetCookie, string AntiforgeryCookie, string HeaderName, string RequestToken)> BootstrapAntiforgeryViaConsumerAsync(
        HttpClient consumerHttp,
        string path,
        string? cookieHeader)
    {
        using var req = new HttpRequestMessage(HttpMethod.Get, path);
        req.Headers.Host = ConsumerHost;
        if (!string.IsNullOrWhiteSpace(cookieHeader))
        {
            req.Headers.TryAddWithoutValidation("Cookie", cookieHeader);
        }

        using var res = await consumerHttp.SendAsync(req);
        res.EnsureSuccessStatusCode();

        var json = await res.Content.ReadFromJsonAsync<JsonElement>();
        var headerName = json.GetProperty("headerName").GetString()!;
        var requestToken = json.GetProperty("token").GetString()!;

        string? afCookie = null;
        if (res.Headers.TryGetValues("Set-Cookie", out var setCookies))
        {
            afCookie = setCookies
                .Select(c => c.Split(';')[0].Trim())
                .FirstOrDefault(c => c.StartsWith(".ExItS.Consumer.Antiforgery=", StringComparison.Ordinal));
        }

        return (afCookie is not null, afCookie ?? string.Empty, headerName, requestToken);
    }

    private static async Task<(Guid UserId, string SessionToken, string SessionCookie)> RegisterAndLoginSessionOnlyAsync(
        HttpClient platformHttp,
        string displayName)
    {
        var email = $"b732d{Guid.NewGuid():N}"[..20] + "@example.com";
        const string password = "Correct-Horse-9!";

        var regRes = await platformHttp.PostAsJsonAsync("/api/v1/platform/auth/register", new { displayName, email });
        regRes.EnsureSuccessStatusCode();
        var debugToken = (await regRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("debugToken").GetString()!;

        var actRes = await platformHttp.PostAsJsonAsync("/api/v1/platform/auth/activate-account", new { token = debugToken, password });
        actRes.EnsureSuccessStatusCode();

        using var loginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login");
        loginReq.Headers.Host = ConsumerHost;
        loginReq.Content = JsonContent.Create(new { usernameOrEmail = email, password });
        var loginRes = await platformHttp.SendAsync(loginReq);
        loginRes.EnsureSuccessStatusCode();

        var loginJson = await loginRes.Content.ReadFromJsonAsync<JsonElement>();
        var userId = loginJson.GetProperty("userId").GetGuid();
        var sessionToken = loginJson.GetProperty("sessionToken").GetString()!;
        var sessionCookie = loginRes.Headers.GetValues("Set-Cookie")
            .Select(c => c.Split(';')[0].Trim())
            .First(c => c.StartsWith(".ExItS.Consumer.Session=", StringComparison.Ordinal));

        return (userId, sessionToken, sessionCookie);
    }

    private static async Task<(Guid UserId, string BearerToken)> RegisterAndMintBearerAsync(
        HttpClient platformHttp,
        string displayName)
    {
        var (userId, sessionToken, _) = await RegisterAndLoginSessionOnlyAsync(platformHttp, displayName);
        using var tokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token");
        tokenReq.Headers.Host = ConsumerHost;
        tokenReq.Headers.Add("X-ExItS-Session-Token", sessionToken);
        tokenReq.Content = JsonContent.Create(new { grantType = "session" });
        var tokenRes = await platformHttp.SendAsync(tokenReq);
        tokenRes.EnsureSuccessStatusCode();
        var bearerToken = (await tokenRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;
        return (userId, bearerToken);
    }

    private static async Task<(Guid UserId, string BearerToken)> CreateAndMintPlatformAdminBearerAsync(HttpClient platformHttp)
    {
        const string password = "Correct-Horse-9!";
        var adminUser = $"adm{Guid.NewGuid():N}"[..14];
        var createAdmin = await platformHttp.PostAsJsonAsync("/api/v1/platform/users", new
        {
            username = adminUser,
            firstName = "Plat",
            lastName = "Admin",
            displayName = "Plat Admin",
            email = $"{adminUser}@example.com",
            platformRole = "PlatformAdministrator"
        });
        createAdmin.EnsureSuccessStatusCode();
        var adminId = (await createAdmin.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        (await platformHttp.PutAsJsonAsync($"/api/v1/platform/users/{adminId:D}/credentials/password", new { password })).EnsureSuccessStatusCode();

        using var adminLoginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login");
        adminLoginReq.Headers.Host = AdminHost;
        adminLoginReq.Content = JsonContent.Create(new { usernameOrEmail = adminUser, password });
        var adminLoginRes = await platformHttp.SendAsync(adminLoginReq);
        adminLoginRes.EnsureSuccessStatusCode();
        var sessionToken = (await adminLoginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;

        using var tokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token");
        tokenReq.Headers.Host = AdminHost;
        tokenReq.Headers.Add("X-ExItS-Session-Token", sessionToken);
        tokenReq.Content = JsonContent.Create(new { grantType = "session" });
        var tokenRes = await platformHttp.SendAsync(tokenReq);
        tokenRes.EnsureSuccessStatusCode();
        var bearerToken = (await tokenRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;

        return (adminId, bearerToken);
    }

    private async Task SuspendPlatformUserDirectAsync(Guid userId)
    {
        await using var conn = new NpgsqlConnection(_platformContainer.GetConnectionString());
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE platform.platform_users SET status = 'Suspended' WHERE id = @uid;";
        cmd.Parameters.AddWithValue("uid", userId);
        await cmd.ExecuteNonQueryAsync();
    }

    private static string CreateRandomBase64UrlToken(int byteCount)
    {
        var bytes = RandomNumberGenerator.GetBytes(byteCount);
        return Convert.ToBase64String(bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_');
    }

    private static HttpClient CreateHttpClient(string baseUrl) =>
        new(new HttpClientHandler { UseCookies = false, AllowAutoRedirect = false })
        {
            BaseAddress = new Uri(baseUrl),
            Timeout = TimeSpan.FromSeconds(15)
        };

    private async Task<string> StartRealPlatformApiAsync(string platformCs, string s2sToken)
    {
        var repoRoot = FindRepoRoot();
        var configuration = GetBuildConfiguration();
        var platformApiDll = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0", "ExItS.Platform.Api.dll");

        await ApplyPlatformMigrationsAsync(platformCs, platformApiDll);

        var baseUrl = $"http://127.0.0.1:{GetFreeLoopbackPort()}";
        var psi = new ProcessStartInfo
        {
            FileName = "dotnet",
            WorkingDirectory = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api"),
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        psi.ArgumentList.Add(platformApiDll);
        psi.ArgumentList.Add("--urls");
        psi.ArgumentList.Add(baseUrl);
        psi.Environment["ASPNETCORE_ENVIRONMENT"] = "Testing";
        psi.Environment["ConnectionStrings__PlatformDatabase"] = platformCs;
        psi.Environment["Security__EnforceHttps"] = "false";
        psi.Environment["PlatformAuthentication__Lifecycle__ExposeDebugTokens"] = "true";
        psi.Environment["PlatformAuth__InternalServiceToken"] = s2sToken;
        psi.Environment["LocalValidation__Enabled"] = "false";
        psi.Environment["LocalValidation__RunHostedSeed"] = "false";
        psi.Environment["ExItSApplicationHosts__Consumer__0"] = "one.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Business__0"] = "pos.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Admin__0"] = "admin.exits.localhost";

        var proc = Process.Start(psi) ?? throw new InvalidOperationException("Failed to start ExItS.Platform.Api.");
        _spawnedProcesses.Add(proc);
        await WaitUntilHealthyAsync(proc, $"{baseUrl}/health", "ExItS.Platform.Api");
        return baseUrl;
    }

    private async Task<(Process Process, string BaseUrl)> StartRealConsumerApiAsync(
        string consumerAppCs,
        string platformBaseUrl,
        string s2sToken)
    {
        var repoRoot = FindRepoRoot();
        var configuration = GetBuildConfiguration();
        var consumerApiDll = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api", "bin", configuration, "net10.0", "ExItS.Consumer.Api.dll");

        var baseUrl = $"http://127.0.0.1:{GetFreeLoopbackPort()}";
        var psi = new ProcessStartInfo
        {
            FileName = "dotnet",
            WorkingDirectory = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api"),
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        psi.ArgumentList.Add(consumerApiDll);
        psi.ArgumentList.Add("--urls");
        psi.ArgumentList.Add(baseUrl);
        psi.Environment["ASPNETCORE_ENVIRONMENT"] = "Testing";
        psi.Environment["ConnectionStrings__ConsumerDatabase"] = consumerAppCs;
        psi.Environment["PlatformAuth__BaseUrl"] = platformBaseUrl;
        psi.Environment["PlatformAuth__InternalServiceToken"] = s2sToken;
        psi.Environment["LocalValidation__Enabled"] = "false";
        psi.Environment["ConsumerWorkers__Enabled"] = "false";
        psi.Environment["Consumer__MigrateOnStartup"] = "false";
        psi.Environment["ExItSApplicationHosts__Consumer__0"] = "one.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Business__0"] = "pos.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Admin__0"] = "admin.exits.localhost";

        var proc = Process.Start(psi) ?? throw new InvalidOperationException("Failed to start ExItS.Consumer.Api.");
        _spawnedProcesses.Add(proc);
        await WaitUntilHealthyAsync(proc, $"{baseUrl}/health", "ExItS.Consumer.Api");
        return (proc, baseUrl);
    }

    private static async Task ApplyPlatformMigrationsAsync(string platformCs, string platformApiDll)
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
    }

    private static string GetBuildConfiguration() =>
        typeof(B732DFinalSecurityRemediationTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Debug";

    private static async Task WaitUntilHealthyAsync(Process proc, string healthUrl, string name)
    {
        _ = proc.StandardOutput.ReadToEndAsync();
        var stderrTask = proc.StandardError.ReadToEndAsync();
        using var probe = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
        var deadline = DateTimeOffset.UtcNow.AddSeconds(30);
        while (DateTimeOffset.UtcNow < deadline)
        {
            if (proc.HasExited)
            {
                var err = await stderrTask;
                throw new InvalidOperationException($"{name} exited prematurely ({proc.ExitCode}): {err}");
            }

            try
            {
                var res = await probe.GetAsync(healthUrl);
                if (res.IsSuccessStatusCode)
                {
                    return;
                }
            }
            catch
            {
                // Still starting
            }

            await Task.Delay(150);
        }

        throw new TimeoutException($"Timed out waiting for {name} to become healthy at {healthUrl}.");
    }

    private static async Task StopProcessSafeAsync(Process proc)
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
            // Best effort cleanup
        }
        finally
        {
            proc.Dispose();
        }
    }

    private static int GetFreeLoopbackPort()
    {
        using var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        return ((IPEndPoint)listener.LocalEndpoint).Port;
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
}

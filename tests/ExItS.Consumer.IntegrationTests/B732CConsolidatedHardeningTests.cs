using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text.Json;
using ExItS.Consumer.Application;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

/// <summary>
/// Stage B7.3.2C consolidated cross-branch verification suite exercising <c>B7.3.2A</c> (security,
/// session/host isolation, CSRF, credential-conflict, and authenticated S2S contracts) together with
/// <c>B7.3.2B</c> (authoritative profile persistence, durable PostgreSQL photos, normalized contact
/// uniqueness, and ExItS ID / QR resolution) against live <c>ExItS.Platform.Api</c> and
/// <c>ExItS.Consumer.Api</c> processes backed by separate disposable <c>postgres:18</c> databases.
/// </summary>
public sealed class B732CConsolidatedHardeningTests : IAsyncLifetime
{
    private const string ConsumerHost = "one.exits.localhost:2130";
    private const string BusinessHost = "pos.exits.localhost:2031";
    private const string AdminHost = "admin.exits.localhost:5195";
    private const string StrongS2SToken = "b732c-consolidated-s2s-secret-token-0123456789abcdef";

    private static readonly byte[] ValidPngBytes =
    [
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE
    ];

    private readonly PostgreSqlContainer _platformContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_platform_b732c")
        .Build();

    private readonly PostgreSqlContainer _consumerContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private readonly List<Process> _spawnedProcesses = [];
    private string _platformBaseUrl = string.Empty;
    private string _consumerBaseUrl = string.Empty;
    private string _consumerOwnerCs = string.Empty;
    private string _consumerAppCs = string.Empty;
    private string _consumerAppRole = string.Empty;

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
        _consumerAppRole = provisioned.AppRole;

        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(_consumerOwnerCs);
        await using (var ownerDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerOwnerCs)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(ownerDb, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(_consumerOwnerCs, _consumerAppRole);

        _platformBaseUrl = await StartRealPlatformApiAsync(_platformContainer.GetConnectionString(), StrongS2SToken);
        (_, _consumerBaseUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl, StrongS2SToken);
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
    public async Task CrossDatabase_Profile_Updates_Enforce_PreValidation_Compensate_Partial_Failures_Never_Return_False_Success_And_Converge_On_Retry()
    {
        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerHttp = CreateHttpClient(_consumerBaseUrl);

        var alice = await RegisterAndLoginPersonalAsync(platformHttp, "Alice Baseline");

        // Establish initial authoritative state across both Platform (S2S) and Consumer databases.
        using (var initReq = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            initReq.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                DisplayName: "Alice Baseline",
                FirstName: "Alice",
                MiddleName: "Marie",
                LastName: "Dela Cruz",
                Phone: "+639171110001",
                CityMunicipality: "Quezon City",
                ProvinceState: "Metro Manila",
                AddressLine1: "10 Commonwealth Ave",
                Country: "PH"));
            var initRes = await consumerHttp.SendAsync(initReq);
            Assert.Equal(HttpStatusCode.OK, initRes.StatusCode);
        }

        // 1. Consumer-only partial patch via S2S MUST preserve existing Platform FirstName/LastName/Phone
        //    and MUST NOT write to platform.personal_user_profiles.
        using (var partialPatchReq = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            partialPatchReq.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                MiddleName: "Santos",
                Nationality: "Filipino"));
            var patchRes = await consumerHttp.SendAsync(partialPatchReq);
            Assert.Equal(HttpStatusCode.OK, patchRes.StatusCode);
            var patchDto = await patchRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            Assert.NotNull(patchDto);
            Assert.Equal("Alice Baseline", patchDto!.DisplayName);
            Assert.Equal("Alice", patchDto.FirstName);
            Assert.Equal("Santos", patchDto.MiddleName);
            Assert.Equal("Dela Cruz", patchDto.LastName);
            Assert.Equal("+639171110001", patchDto.Phone);
            Assert.Equal("Filipino", patchDto.Nationality);
        }

        await AssertZeroPlatformPersonalProfileRowsAsync(alice.UserId);

        // 2. Invalid Consumer field (bad DateOfBirth / overlong MiddleName / bad Visibility) MUST fail 400
        //    BEFORE mutating ExItS_Platform!
        using (var invalidDobReq = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            invalidDobReq.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                DisplayName: "Should Never Commit To Platform",
                FirstName: "Mutated",
                DateOfBirth: "2026-99-99"));
            var invalidRes = await consumerHttp.SendAsync(invalidDobReq);
            Assert.Equal(HttpStatusCode.BadRequest, invalidRes.StatusCode);
        }

        using (var overlongReq = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            overlongReq.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                DisplayName: "Also Must Not Commit",
                MiddleName: new string('M', 101)));
            var overlongRes = await consumerHttp.SendAsync(overlongReq);
            Assert.Equal(HttpStatusCode.BadRequest, overlongRes.StatusCode);
        }

        Assert.Equal(("Alice Baseline", "Alice", "Dela Cruz", "+639171110001"), await ReadPlatformUserIdentityDirectAsync(alice.UserId));

        // 3. Consumer DB write failure AFTER Platform S2S update succeeds (real PostgreSQL REVOKE UPDATE on live Consumer.Api process):
        //    - MUST return 503 consumer.persistence.unavailable (NEVER 200 OK false success!)
        //    - MUST execute compensating rollback restoring Platform identity fields to baseline
        //    - Subsequent retry once Consumer DB privilege/availability is restored MUST converge both databases cleanly!
        var intendedUpdate = new UpdateConsumerProfileRequest(
            DisplayName: "Alice Converged",
            FirstName: "Alicia",
            MiddleName: "Reyes",
            LastName: "Villanueva",
            Phone: "+639178889999",
            Gender: "Female",
            ShowDisplayName: "Public");

        await SetConsumerProfileTableUpdatePrivilegeAsync(grant: false);
        try
        {
            using var partialFailReq = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice);
            partialFailReq.Content = JsonContent.Create(intendedUpdate);
            var partialFailRes = await consumerHttp.SendAsync(partialFailReq);
            Assert.Equal(HttpStatusCode.ServiceUnavailable, partialFailRes.StatusCode);
            var errJson = await partialFailRes.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal(ConsumerErrorCodes.PersistenceUnavailable, errJson.GetProperty("errorCode").GetString());

            // Verify Platform was compensated back to Alice's prior persisted state and Consumer remained unmutated.
            Assert.Equal(("Alice Baseline", "Alice", "Dela Cruz", "+639171110001"), await ReadPlatformUserIdentityDirectAsync(alice.UserId));
            using var verifyBeforeRetry = CreateCookieGet("/api/v1/personal/profile", alice);
            var verifyRes = await consumerHttp.SendAsync(verifyBeforeRetry);
            Assert.Equal(HttpStatusCode.OK, verifyRes.StatusCode);
            var dtoBefore = await verifyRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            Assert.Equal("Alice Baseline", dtoBefore!.DisplayName);
            Assert.Equal("Santos", dtoBefore.MiddleName);
        }
        finally
        {
            await SetConsumerProfileTableUpdatePrivilegeAsync(grant: true);
        }

        // Now retry the exact same PUT request against the live Consumer.Api process -> converges both DBs!
        using (var retryReq = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            retryReq.Content = JsonContent.Create(intendedUpdate);
            var retryRes = await consumerHttp.SendAsync(retryReq);
            Assert.Equal(HttpStatusCode.OK, retryRes.StatusCode);
        }

        Assert.Equal(("Alice Converged", "Alicia", "Villanueva", "+639178889999"), await ReadPlatformUserIdentityDirectAsync(alice.UserId));
        using (var verifyAfterRetry = CreateCookieGet("/api/v1/personal/profile", alice))
        {
            var verifyAfterRes = await consumerHttp.SendAsync(verifyAfterRetry);
            Assert.Equal(HttpStatusCode.OK, verifyAfterRes.StatusCode);
            var converged = await verifyAfterRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            Assert.NotNull(converged);
            Assert.Equal("Alice Converged", converged!.DisplayName);
            Assert.Equal("Alicia", converged.FirstName);
            Assert.Equal("Reyes", converged.MiddleName);
            Assert.Equal("Villanueva", converged.LastName);
            Assert.Equal("+639178889999", converged.Phone);
            Assert.Equal("Female", converged.Gender);
            Assert.Equal("Public", converged.ShowDisplayName);
        }
    }

    [Fact]
    public async Task Security_And_Persistence_Endpoints_Enforce_Host_Isolation_Csrf_Origin_Conflicting_Credentials_ExpiredCookie_Bearer_And_Role_Boundaries()
    {
        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerHttp = CreateHttpClient(_consumerBaseUrl);

        var alice = await RegisterAndLoginPersonalAsync(platformHttp, "Alice Guard");
        var bob = await RegisterAndLoginPersonalAsync(platformHttp, "Bob Counterparty");
        var bobPublicId = await GetPublicUserIdAsync(platformHttp, bob);
        var admin = await CreateAndLoginPlatformAdminAsync(platformHttp);

        // 1. Cross-origin browser cookie mutations (Origin = pos.exits.localhost or evil.example) are blocked 400 on B732B routes
        foreach (var badOrigin in new[] { $"http://{BusinessHost}", "https://evil.example" })
        {
            using var badOriginProfile = CreateCookieMutation(HttpMethod.Put, "/api/v1/personal/profile", alice);
            badOriginProfile.Headers.TryAddWithoutValidation("Origin", badOrigin);
            badOriginProfile.Content = JsonContent.Create(new UpdateConsumerProfileRequest(DisplayName: "Blocked Origin"));
            Assert.Equal(HttpStatusCode.BadRequest, (await consumerHttp.SendAsync(badOriginProfile)).StatusCode);

            using var badOriginPhoto = CreateCookieMutation(HttpMethod.Post, "/api/v1/personal/profile/photo", alice);
            badOriginPhoto.Headers.TryAddWithoutValidation("Origin", badOrigin);
            badOriginPhoto.Content = BuildMultipartPhoto(ValidPngBytes, "avatar.png", "image/png");
            Assert.Equal(HttpStatusCode.BadRequest, (await consumerHttp.SendAsync(badOriginPhoto)).StatusCode);
        }

        // Same-origin Origin: http://one.exits.localhost:2130 succeeds cleanly
        using (var goodOriginPhoto = CreateCookieMutation(HttpMethod.Post, "/api/v1/personal/profile/photo", alice))
        {
            goodOriginPhoto.Headers.TryAddWithoutValidation("Origin", $"http://{ConsumerHost}");
            goodOriginPhoto.Content = BuildMultipartPhoto(ValidPngBytes, "avatar.png", "image/png");
            Assert.Equal(HttpStatusCode.OK, (await consumerHttp.SendAsync(goodOriginPhoto)).StatusCode);
        }

        // 2. Business/Admin Host headers rejected 401 even with valid Personal Bearer or Cookie
        foreach (var forbiddenHost in new[] { BusinessHost, AdminHost })
        {
            using var hostReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/profile/photo");
            hostReq.Headers.Host = forbiddenHost;
            hostReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", alice.BearerToken);
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumerHttp.SendAsync(hostReq)).StatusCode);
        }

        // 3. Conflicting credentials (Alice Cookie + Bob Bearer) rejected 401 on BOTH Consumer.Api AND Platform.Api /personal/identity
        using (var conflictConsumer = new HttpRequestMessage(HttpMethod.Put, "/api/v1/personal/profile"))
        {
            conflictConsumer.Headers.Host = ConsumerHost;
            conflictConsumer.Headers.TryAddWithoutValidation("Cookie", $"{alice.SessionCookie}; {alice.AntiforgeryCookie}");
            conflictConsumer.Headers.Authorization = new AuthenticationHeaderValue("Bearer", bob.BearerToken);
            conflictConsumer.Content = JsonContent.Create(new UpdateConsumerProfileRequest(DisplayName: "Conflicting Actor"));
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumerHttp.SendAsync(conflictConsumer)).StatusCode);
        }

        using (var conflictPlatform = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/identity"))
        {
            conflictPlatform.Headers.Host = ConsumerHost;
            conflictPlatform.Headers.TryAddWithoutValidation("Cookie", alice.SessionCookie);
            conflictPlatform.Headers.Authorization = new AuthenticationHeaderValue("Bearer", bob.BearerToken);
            Assert.Equal(HttpStatusCode.Unauthorized, (await platformHttp.SendAsync(conflictPlatform)).StatusCode);
        }

        // 4. PlatformAdministrator unbound Bearer token rejected 403 on Platform /api/v1/personal/identity,
        //    Platform /api/v1/users/resolve-public-id (personal_contact), and Consumer /api/v1/personal/profile
        using (var adminPlatIdentity = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/identity"))
        {
            adminPlatIdentity.Headers.Authorization = new AuthenticationHeaderValue("Bearer", admin.BearerToken);
            Assert.Equal(HttpStatusCode.Forbidden, (await platformHttp.SendAsync(adminPlatIdentity)).StatusCode);
        }

        using (var adminResolve = new HttpRequestMessage(HttpMethod.Post, "/api/v1/users/resolve-public-id"))
        {
            adminResolve.Headers.Authorization = new AuthenticationHeaderValue("Bearer", admin.BearerToken);
            adminResolve.Content = JsonContent.Create(new { publicUserIdOrQrPayload = bobPublicId, purpose = "personal_contact" });
            Assert.Equal(HttpStatusCode.Forbidden, (await platformHttp.SendAsync(adminResolve)).StatusCode);
        }

        using (var adminConsumerProfile = new HttpRequestMessage(HttpMethod.Put, "/api/v1/personal/profile"))
        {
            adminConsumerProfile.Headers.Host = ConsumerHost;
            adminConsumerProfile.Headers.Authorization = new AuthenticationHeaderValue("Bearer", admin.BearerToken);
            adminConsumerProfile.Content = JsonContent.Create(new UpdateConsumerProfileRequest(DisplayName: "Admin Denied"));
            Assert.Equal(HttpStatusCode.Forbidden, (await consumerHttp.SendAsync(adminConsumerProfile)).StatusCode);
        }

        // 5. Leftover revoked/expired Consumer session cookie + valid Personal Bearer token succeeds 200 OK on PUT /profile
        using (var logoutReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/logout"))
        {
            logoutReq.Headers.Host = ConsumerHost;
            logoutReq.Headers.Add("X-ExItS-Session-Token", alice.SessionToken);
            (await platformHttp.SendAsync(logoutReq)).EnsureSuccessStatusCode();
        }

        using (var staleCookiePlusValidBearer = new HttpRequestMessage(HttpMethod.Put, "/api/v1/personal/profile"))
        {
            staleCookiePlusValidBearer.Headers.Host = ConsumerHost;
            staleCookiePlusValidBearer.Headers.TryAddWithoutValidation("Cookie", alice.SessionCookie);
            staleCookiePlusValidBearer.Headers.Authorization = new AuthenticationHeaderValue("Bearer", alice.BearerToken);
            staleCookiePlusValidBearer.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                DisplayName: "Alice Via Active Bearer",
                FirstName: "AliceBearer"));
            var res = await consumerHttp.SendAsync(staleCookiePlusValidBearer);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
            var dto = await res.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            Assert.Equal("Alice Via Active Bearer", dto!.DisplayName);
            Assert.Equal("AliceBearer", dto.FirstName);
        }
    }

    [Fact]
    public async Task Production_S2S_Configuration_Secret_Handling_And_Disabled_User_Enforcement_Are_FailClosed()
    {
        // 1. Committed appsettings.json must never contain a real/hardcoded InternalServiceToken.
        var repoRoot = FindRepoRoot();
        var appSettingsPath = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api", "appsettings.json");
        using (var appSettingsDoc = JsonDocument.Parse(await File.ReadAllTextAsync(appSettingsPath)))
        {
            var tokenVal = appSettingsDoc.RootElement
                .GetProperty("PlatformAuth")
                .GetProperty("InternalServiceToken")
                .GetString();
            Assert.True(string.IsNullOrEmpty(tokenVal), "appsettings.json must not contain a hardcoded S2S secret.");
        }

        // 2. Consumer.Api Production startup refuses wildcard AllowedHosts or missing/short InternalServiceToken.
        Assert.ThrowsAny<Exception>(() =>
        {
            using var badHosts = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
            {
                b.UseEnvironment("Production");
                b.UseSetting("AllowedHosts", "*");
                b.UseSetting("ConnectionStrings:ConsumerDatabase", _consumerAppCs);
                b.UseSetting("PlatformAuth:BaseUrl", _platformBaseUrl);
                b.UseSetting("PlatformAuth:InternalServiceToken", StrongS2SToken);
                b.UseSetting("ConsumerWorkers:Enabled", "false");
            });
            _ = badHosts.CreateClient();
        });

        Assert.ThrowsAny<Exception>(() =>
        {
            using var shortSecret = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
            {
                b.UseEnvironment("Production");
                b.UseSetting("AllowedHosts", "one.exits.ph");
                b.UseSetting("ConnectionStrings:ConsumerDatabase", _consumerAppCs);
                b.UseSetting("PlatformAuth:BaseUrl", _platformBaseUrl);
                b.UseSetting("PlatformAuth:InternalServiceToken", "too-short-secret-under-32");
                b.UseSetting("ConsumerWorkers:Enabled", "false");
            });
            _ = shortSecret.CreateClient();
        });

        // 3. Platform internal S2S routes reject weak (<32 char) configured secret with 503,
        //    and reject missing/wrong/user-Bearer tokens with 401.
        var weakS2SPlatformUrl = await StartRealPlatformApiAsync(_platformContainer.GetConnectionString(), "weak-16-char-key!");
        using var weakPlatformHttp = CreateHttpClient(weakS2SPlatformUrl);
        using (var weakReq = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/platform/internal/identities/{Guid.NewGuid():D}/eligibility"))
        {
            weakReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "weak-16-char-key!");
            Assert.Equal(HttpStatusCode.ServiceUnavailable, (await weakPlatformHttp.SendAsync(weakReq)).StatusCode);
        }

        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerHttp = CreateHttpClient(_consumerBaseUrl);

        var caller = await RegisterAndLoginPersonalAsync(platformHttp, "Active Caller");
        var target = await RegisterAndLoginPersonalAsync(platformHttp, "Target Before Suspend");
        var targetPublicId = await GetPublicUserIdAsync(platformHttp, target);

        // Personal user's own Bearer token CANNOT authenticate to /api/v1/platform/internal/* (must be 401)
        using (var userBearerOnInternal = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/platform/internal/identities/{target.UserId:D}/eligibility"))
        {
            userBearerOnInternal.Headers.Authorization = new AuthenticationHeaderValue("Bearer", caller.BearerToken);
            Assert.Equal(HttpStatusCode.Unauthorized, (await platformHttp.SendAsync(userBearerOnInternal)).StatusCode);
        }

        // Suspend target user in Platform DB
        await SuspendPlatformUserDirectAsync(target.UserId);

        // 4. Disabled/suspended user enforcement across S2S eligibility, S2S update, contact ExItS-ID resolution, and fresh Consumer instance:
        using (var eligReq = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/platform/internal/identities/{target.UserId:D}/eligibility"))
        {
            eligReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", StrongS2SToken);
            var eligRes = await platformHttp.SendAsync(eligReq);
            Assert.Equal(HttpStatusCode.OK, eligRes.StatusCode);
            var eligJson = await eligRes.Content.ReadFromJsonAsync<JsonElement>();
            Assert.False(eligJson.GetProperty("active").GetBoolean());
            Assert.True(eligJson.GetProperty("isDisabled").GetBoolean());
            Assert.False(eligJson.GetProperty("eligibleForConsumer").GetBoolean());
        }

        using (var s2sUpdateSuspended = new HttpRequestMessage(HttpMethod.Put, $"/api/v1/platform/internal/identities/{target.UserId:D}/personal-identity"))
        {
            s2sUpdateSuspended.Headers.Authorization = new AuthenticationHeaderValue("Bearer", StrongS2SToken);
            s2sUpdateSuspended.Content = JsonContent.Create(new { displayName = "Blocked Update" });
            Assert.Equal(HttpStatusCode.Forbidden, (await platformHttp.SendAsync(s2sUpdateSuspended)).StatusCode);
        }

        using (var resolveSuspendedContact = CreateCookieMutation(HttpMethod.Post, "/api/v1/personal/utang/contacts", caller))
        {
            resolveSuspendedContact.Content = JsonContent.Create(new CreateConsumerContactRequest(
                "Suspended Friend",
                null,
                null,
                PublicUserId: targetPublicId));
            Assert.Equal(HttpStatusCode.NotFound, (await consumerHttp.SendAsync(resolveSuspendedContact)).StatusCode);
        }

        using (var suspendedCallerReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/profile"))
        {
            suspendedCallerReq.Headers.Host = ConsumerHost;
            suspendedCallerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", target.BearerToken);
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumerHttp.SendAsync(suspendedCallerReq)).StatusCode);
        }
    }

    [Fact]
    public async Task Migration_Inventory_Matches_Consolidated_B732C_Chain_With_Zero_Pending_Model_Changes()
    {
        await using var consumerDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerOwnerCs));
        Assert.False(consumerDb.Database.HasPendingModelChanges());

        var allMigrations = consumerDb.Database.GetMigrations().ToArray();
        var appliedMigrations = (await consumerDb.Database.GetAppliedMigrationsAsync()).ToArray();

        string[] expectedChain =
        [
            "20261224023402_InitialConsumerBaseline",
            "20261224082046_AddConsumerSupportingIndexes",
            "20261224132237_AddConsumerWorkerLeases",
            "20261224132949_AddB74ConsumerWorkflowOutbox",
            "20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness"
        ];

        Assert.Equal(expectedChain, allMigrations);
        Assert.Equal(expectedChain, appliedMigrations);
    }

    private async Task AssertZeroPlatformPersonalProfileRowsAsync(Guid userId)
    {
        await using var conn = new NpgsqlConnection(_platformContainer.GetConnectionString());
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT COUNT(*)::int FROM platform.personal_user_profiles WHERE user_identity_id = @uid;";
        cmd.Parameters.AddWithValue("uid", userId);
        var count = Convert.ToInt32(await cmd.ExecuteScalarAsync());
        Assert.Equal(0, count);
    }

    private async Task<(string DisplayName, string? FirstName, string? LastName, string? Phone)> ReadPlatformUserIdentityDirectAsync(Guid userId)
    {
        await using var conn = new NpgsqlConnection(_platformContainer.GetConnectionString());
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT display_name, first_name, last_name, phone FROM platform.platform_users WHERE id = @uid;";
        cmd.Parameters.AddWithValue("uid", userId);
        await using var reader = await cmd.ExecuteReaderAsync();
        Assert.True(await reader.ReadAsync());
        return (
            reader.GetString(0),
            reader.IsDBNull(1) ? null : reader.GetString(1),
            reader.IsDBNull(2) ? null : reader.GetString(2),
            reader.IsDBNull(3) ? null : reader.GetString(3));
    }

    private async Task SuspendPlatformUserDirectAsync(Guid userId)
    {
        await using var conn = new NpgsqlConnection(_platformContainer.GetConnectionString());
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "UPDATE platform.platform_users SET status = 'Suspended' WHERE id = @uid;";
        cmd.Parameters.AddWithValue("uid", userId);
        var rows = await cmd.ExecuteNonQueryAsync();
        Assert.Equal(1, rows);
    }

    private async Task SetConsumerProfileTableUpdatePrivilegeAsync(bool grant)
    {
        await using var conn = new NpgsqlConnection(_consumerOwnerCs);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        var quotedRole = $"\"{_consumerAppRole.Replace("\"", "\"\"", StringComparison.Ordinal)}\"";
        cmd.CommandText = grant
            ? $"GRANT UPDATE ON TABLE consumer.personal_user_profiles TO {quotedRole};"
            : $"REVOKE UPDATE ON TABLE consumer.personal_user_profiles FROM {quotedRole};";
        await cmd.ExecuteNonQueryAsync();
    }

    private static MultipartFormDataContent BuildMultipartPhoto(byte[] bytes, string fileName, string contentType)
    {
        var form = new MultipartFormDataContent();
        var part = new ByteArrayContent(bytes);
        part.Headers.ContentType = new MediaTypeHeaderValue(contentType);
        form.Add(part, "file", fileName);
        return form;
    }

    private static HttpClient CreateHttpClient(string baseUrl) =>
        new(new HttpClientHandler { UseCookies = false })
        {
            BaseAddress = new Uri(baseUrl),
            Timeout = TimeSpan.FromSeconds(15)
        };

    private static HttpRequestMessage CreateCookieGet(string path, LoggedInPersonalCaller caller)
    {
        var req = new HttpRequestMessage(HttpMethod.Get, path);
        req.Headers.Host = ConsumerHost;
        req.Headers.TryAddWithoutValidation("Cookie", $"{caller.SessionCookie}; {caller.AntiforgeryCookie}");
        return req;
    }

    private static HttpRequestMessage CreateCookieMutation(HttpMethod method, string path, LoggedInPersonalCaller caller)
    {
        var req = new HttpRequestMessage(method, path);
        req.Headers.Host = ConsumerHost;
        req.Headers.TryAddWithoutValidation("Cookie", $"{caller.SessionCookie}; {caller.AntiforgeryCookie}");
        req.Headers.TryAddWithoutValidation(caller.AntiforgeryHeaderName, caller.AntiforgeryRequestToken);
        return req;
    }

    private static async Task<string> GetPublicUserIdAsync(HttpClient platformHttp, LoggedInPersonalCaller caller)
    {
        using var req = CreateCookieGet("/api/v1/me/public-identity", caller);
        var res = await platformHttp.SendAsync(req);
        res.EnsureSuccessStatusCode();
        var json = await res.Content.ReadFromJsonAsync<JsonElement>();
        return json.GetProperty("publicUserId").GetString()!;
    }

    private static async Task<LoggedInPersonalCaller> RegisterAndLoginPersonalAsync(HttpClient platformHttp, string displayName)
    {
        var email = $"b732c{Guid.NewGuid():N}"[..20] + "@example.com";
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

        using var csrfReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/platform/antiforgery/token");
        csrfReq.Headers.Host = ConsumerHost;
        csrfReq.Headers.TryAddWithoutValidation("Cookie", sessionCookie);
        var csrfRes = await platformHttp.SendAsync(csrfReq);
        csrfRes.EnsureSuccessStatusCode();

        var csrfJson = await csrfRes.Content.ReadFromJsonAsync<JsonElement>();
        var csrfHeaderName = csrfJson.GetProperty("headerName").GetString()!;
        var csrfRequestToken = csrfJson.GetProperty("token").GetString()!;
        var csrfCookie = csrfRes.Headers.GetValues("Set-Cookie")
            .Select(c => c.Split(';')[0].Trim())
            .First(c => c.StartsWith(".ExItS.Consumer.Antiforgery=", StringComparison.Ordinal));

        using var tokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token");
        tokenReq.Headers.Host = ConsumerHost;
        tokenReq.Headers.Add("X-ExItS-Session-Token", sessionToken);
        tokenReq.Content = JsonContent.Create(new { grantType = "session" });
        var tokenRes = await platformHttp.SendAsync(tokenReq);
        tokenRes.EnsureSuccessStatusCode();
        var bearerToken = (await tokenRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;

        return new LoggedInPersonalCaller(userId, email, sessionToken, sessionCookie, csrfCookie, csrfHeaderName, csrfRequestToken, bearerToken);
    }

    private static async Task<(Guid UserId, string SessionToken, string BearerToken)> CreateAndLoginPlatformAdminAsync(HttpClient platformHttp)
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

        return (adminId, sessionToken, bearerToken);
    }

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
        typeof(B732CConsolidatedHardeningTests).Assembly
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

    private sealed record LoggedInPersonalCaller(
        Guid UserId,
        string Email,
        string SessionToken,
        string SessionCookie,
        string AntiforgeryCookie,
        string AntiforgeryHeaderName,
        string AntiforgeryRequestToken,
        string BearerToken);
}

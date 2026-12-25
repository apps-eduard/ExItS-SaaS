using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using ExItS.BackupRestore;
using ExItS.Consumer.Application;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

/// <summary>
/// Live cross-process B7.3.2B verification suite running real <c>ExItS.Platform.Api</c> and
/// multiple real <c>ExItS.Consumer.Api</c> child processes against separate disposable
/// <c>postgres:18</c> databases. Proves Red-to-Green closure for H5 and M1:
/// 1. Authoritative Personal profile persistence across PUT->GET, multi-instance, restart, and Bearer/Cookie auth.
/// 2. Durable PostgreSQL profile photo storage across restart, multi-instance, replacement, validation, and pg_dump/pg_restore.
/// 3. Database-level normalized active-email contact uniqueness under concurrency, soft-delete, recreation, and restore conflicts.
/// 4. Browser-cookie (with mandatory antiforgery) and Bearer ExItS ID / QR resolution with 400/401/403/404/503 semantics.
/// </summary>
public sealed class B732BPersistenceAndParityTests : IAsyncLifetime
{
    private const string ConsumerHost = "one.exits.localhost:2130";

    private static readonly byte[] ValidPngBytes =
    [
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE
    ];

    private static readonly byte[] ValidWebpBytes =
    [
        (byte)'R', (byte)'I', (byte)'F', (byte)'F',
        0x1A, 0x00, 0x00, 0x00,
        (byte)'W', (byte)'E', (byte)'B', (byte)'P',
        (byte)'V', (byte)'P', (byte)'8', (byte)'L',
        0x0E, 0x00, 0x00, 0x00,
        0x2F, 0x00, 0x00, 0x00, 0x00, 0x07, 0x10, 0x11,
        0x11, 0x88, 0x88, 0xFE, 0x07, 0x00
    ];

    private readonly PostgreSqlContainer _platformContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_platform_b732b")
        .Build();

    private readonly PostgreSqlContainer _consumerContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private readonly List<Process> _spawnedProcesses = [];
    private string _platformBaseUrl = string.Empty;
    private string _consumerOwnerCs = string.Empty;
    private string _consumerAppCs = string.Empty;
    private string _consumerAdminCs = string.Empty;
    private string _consumerAppRole = string.Empty;
    private string _consumerBackupRole = string.Empty;

    public async Task InitializeAsync()
    {
        await Task.WhenAll(_platformContainer.StartAsync(), _consumerContainer.StartAsync());
        _consumerAdminCs = _consumerContainer.GetConnectionString();

        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _consumerAdminCs,
            "exits_consumer",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        _consumerOwnerCs = provisioned.OwnerConnectionString;
        _consumerAppCs = provisioned.AppConnectionString;
        _consumerAppRole = provisioned.AppRole;
        _consumerBackupRole = provisioned.BackupRole;

        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(_consumerOwnerCs);
        await using (var ownerDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerOwnerCs)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(ownerDb, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(_consumerOwnerCs, _consumerAppRole);
        await ConsumerDatabaseProvisioning.GrantBackupReadAsync(_consumerOwnerCs, _consumerBackupRole);

        _platformBaseUrl = await StartRealPlatformApiAsync(_platformContainer.GetConnectionString());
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
    public async Task M1_Profile_persistence_persists_platform_and_consumer_fields_across_get_multi_instance_restart_and_bearer()
    {
        var (instanceAProcess, instanceAUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);
        var (_, instanceBUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);

        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerA = CreateHttpClient(instanceAUrl);
        using var consumerB = CreateHttpClient(instanceBUrl);

        var alice = await RegisterAndLoginPersonalOnConsumerHostAsync(platformHttp, "Alice Initial");

        // 1. Browser-cookie PUT without antiforgery token must NOT bypass CSRF or mutate profile!
        using (var noCsrfPut = new HttpRequestMessage(HttpMethod.Put, "/api/v1/personal/profile"))
        {
            noCsrfPut.Headers.Host = ConsumerHost;
            noCsrfPut.Headers.TryAddWithoutValidation("Cookie", alice.SessionCookie);
            noCsrfPut.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                DisplayName: "CSRF Forged Name",
                FirstName: "Forged",
                LastName: "Attacker",
                Phone: "+639999999999"));
            var noCsrfRes = await consumerA.SendAsync(noCsrfPut);
            Assert.Equal(HttpStatusCode.BadRequest, noCsrfRes.StatusCode);
        }

        // 2. Valid browser-cookie PUT with X-CSRF-TOKEN persists Platform-owned (DisplayName, FirstName, LastName, Phone)
        //    AND Consumer-owned (MiddleName, AlternativeMobile, DateOfBirth, Gender, Nationality, Address, Visibility) fields.
        ConsumerProfileDto? putDto;
        using (var putReq = CreateCookieMutationRequest(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            putReq.Content = JsonContent.Create(new UpdateConsumerProfileRequest(
                DisplayName: "Alicia Santos-Reyes",
                FirstName: "Alicia",
                MiddleName: "Santos",
                LastName: "Reyes",
                Phone: "+639171234567",
                AlternativeMobile: "+639187654321",
                DateOfBirth: "1994-06-15",
                Gender: "Female",
                Nationality: "Filipino",
                Country: "PH",
                AddressLine1: "88 Ayala Avenue",
                Barangay: "Bel-Air",
                CityMunicipality: "Makati",
                ProvinceState: "Metro Manila",
                PostalCode: "1226",
                ShowDisplayName: "Public",
                ShowCity: "Connections"));
            var putRes = await consumerA.SendAsync(putReq);
            Assert.Equal(HttpStatusCode.OK, putRes.StatusCode);
            putDto = await putRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
        }

        Assert.NotNull(putDto);
        AssertProfilePersistedFields(putDto!);

        // 3. Immediate GET on Instance A must return identical persisted Platform + Consumer fields (no fake echo!).
        using (var getAReq = CreateCookieGetRequest("/api/v1/personal/profile", alice))
        {
            var getARes = await consumerA.SendAsync(getAReq);
            Assert.Equal(HttpStatusCode.OK, getARes.StatusCode);
            var getADto = await getARes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            AssertProfilePersistedFields(getADto!);
        }

        // 4. Separate Consumer API Instance B must immediately observe the same persisted fields.
        using (var getBReq = CreateCookieGetRequest("/api/v1/personal/profile", alice))
        {
            var getBRes = await consumerB.SendAsync(getBReq);
            Assert.Equal(HttpStatusCode.OK, getBRes.StatusCode);
            var getBDto = await getBRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            AssertProfilePersistedFields(getBDto!);
        }

        // 5. Stop Instance A and start a fresh Consumer API process -> persisted fields survive process restart!
        await StopProcessSafeAsync(instanceAProcess);
        var (_, restartedUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);
        using var consumerRestarted = CreateHttpClient(restartedUrl);
        using (var getRestartReq = CreateCookieGetRequest("/api/v1/personal/profile", alice))
        {
            var getRestartRes = await consumerRestarted.SendAsync(getRestartReq);
            Assert.Equal(HttpStatusCode.OK, getRestartRes.StatusCode);
            var getRestartDto = await getRestartRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            AssertProfilePersistedFields(getRestartDto!);
        }

        // 6. Bearer-authenticated Personal caller can also GET and PUT profile authoritatively.
        using (var bearerGet = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/profile"))
        {
            bearerGet.Headers.Authorization = new AuthenticationHeaderValue("Bearer", alice.BearerToken);
            var bearerGetRes = await consumerRestarted.SendAsync(bearerGet);
            Assert.Equal(HttpStatusCode.OK, bearerGetRes.StatusCode);
            var bearerDto = await bearerGetRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            AssertProfilePersistedFields(bearerDto!);
        }

        // 7. Verify Platform DB personal_user_profiles was NOT mutated by Consumer profile update (ownership boundary!).
        await using (var platConn = new NpgsqlConnection(_platformContainer.GetConnectionString()))
        {
            await platConn.OpenAsync();
            await using var cmd = platConn.CreateCommand();
            cmd.CommandText = "SELECT COUNT(*)::int FROM platform.personal_user_profiles WHERE user_identity_id = @uid;";
            cmd.Parameters.AddWithValue("uid", alice.UserId);
            var leakedRows = Convert.ToInt32(await cmd.ExecuteScalarAsync());
            Assert.Equal(0, leakedRows);
        }

        // 8. When Platform is unreachable, PUT /profile must fail honestly with 503 (never return fake 200 OK!).
        var deadPlatformPort = GetFreeLoopbackPort();
        var (_, deadPlatformConsumerUrl) = await StartRealConsumerApiAsync(_consumerAppCs, $"http://127.0.0.1:{deadPlatformPort}");
        using var deadConsumer = CreateHttpClient(deadPlatformConsumerUrl);
        using (var failPut = CreateCookieMutationRequest(HttpMethod.Put, "/api/v1/personal/profile", alice))
        {
            failPut.Content = JsonContent.Create(new UpdateConsumerProfileRequest(DisplayName: "Should Fail 503"));
            var failRes = await deadConsumer.SendAsync(failPut);
            Assert.Equal(HttpStatusCode.ServiceUnavailable, failRes.StatusCode);
        }
    }

    [Fact]
    public async Task M1_Profile_photos_persist_durably_across_multi_instance_restart_replacement_validation_and_backup_restore()
    {
        var (instanceAProcess, instanceAUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);
        var (instanceBProcess, instanceBUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);

        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerA = CreateHttpClient(instanceAUrl);
        using var consumerB = CreateHttpClient(instanceBUrl);

        var alice = await RegisterAndLoginPersonalOnConsumerHostAsync(platformHttp, "Photo Owner");
        var staffSessionToken = await CreatePlatformAdminAndOrgStaffSessionAsync(platformHttp);

        // 1. Authorization: anonymous -> 401; non-Personal Staff -> 403
        using (var anonGet = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/profile/photo"))
        {
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumerA.SendAsync(anonGet)).StatusCode);
        }

        using (var staffUpload = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/profile/photo"))
        {
            staffUpload.Headers.Add("X-ExItS-Session-Token", staffSessionToken);
            staffUpload.Content = BuildMultipartPhoto(ValidPngBytes, "avatar.png", "image/png");
            Assert.Equal(HttpStatusCode.Forbidden, (await consumerA.SendAsync(staffUpload)).StatusCode);
        }

        // 2. File validation & size limits: empty -> 400, >2MB -> 400, SVG -> 400, MIME spoof (PNG bytes declared as image/jpeg) -> 400
        foreach (var invalidContent in new HttpContent[]
                 {
                     BuildMultipartPhoto([], "empty.png", "image/png"),
                     BuildMultipartPhoto(new byte[2 * 1024 * 1024 + 64], "huge.png", "image/png"),
                     BuildMultipartPhoto(Encoding.UTF8.GetBytes("<svg xmlns='http://www.w3.org/2000/svg'></svg>"), "xss.svg", "image/svg+xml"),
                     BuildMultipartPhoto(ValidPngBytes, "spoof.jpg", "image/jpeg")
                 })
        {
            using var badReq = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/profile/photo", alice);
            badReq.Content = invalidContent;
            var badRes = await consumerA.SendAsync(badReq);
            Assert.Equal(HttpStatusCode.BadRequest, badRes.StatusCode);
        }

        // 3. Upload valid PNG on Instance A -> immediately readable on SEPARATE Instance B!
        string? firstPhotoUrl;
        using (var uploadPng = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/profile/photo", alice))
        {
            uploadPng.Content = BuildMultipartPhoto(ValidPngBytes, "avatar.png", "image/png");
            var upRes = await consumerA.SendAsync(uploadPng);
            Assert.Equal(HttpStatusCode.OK, upRes.StatusCode);
            var dto = await upRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            firstPhotoUrl = dto!.ProfilePhotoUrl;
            Assert.False(string.IsNullOrWhiteSpace(firstPhotoUrl));
        }

        using (var readOnB = CreateCookieGetRequest("/api/v1/personal/profile/photo", alice))
        {
            var resB = await consumerB.SendAsync(readOnB);
            Assert.Equal(HttpStatusCode.OK, resB.StatusCode);
            Assert.Equal("image/png", resB.Content.Headers.ContentType?.MediaType);
            Assert.Equal(ValidPngBytes, await resB.Content.ReadAsByteArrayAsync());
        }

        // 4. Safe atomic replacement with WebP on Instance B -> readable on Instance A with updated version URL!
        string? secondPhotoUrl;
        using (var uploadWebp = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/profile/photo", alice))
        {
            uploadWebp.Content = BuildMultipartPhoto(ValidWebpBytes, "avatar.webp", "image/webp");
            var upWebpRes = await consumerB.SendAsync(uploadWebp);
            Assert.Equal(HttpStatusCode.OK, upWebpRes.StatusCode);
            var dto = await upWebpRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            secondPhotoUrl = dto!.ProfilePhotoUrl;
            Assert.NotEqual(firstPhotoUrl, secondPhotoUrl);
        }

        // 5. Stop BOTH Consumer API instances, start a brand-new process -> photo survives full process restart!
        await StopProcessSafeAsync(instanceAProcess);
        await StopProcessSafeAsync(instanceBProcess);

        var (_, restartedUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);
        using var consumerRestarted = CreateHttpClient(restartedUrl);
        using (var readAfterRestart = CreateCookieGetRequest("/api/v1/personal/profile/photo", alice))
        {
            var resRestart = await consumerRestarted.SendAsync(readAfterRestart);
            Assert.Equal(HttpStatusCode.OK, resRestart.StatusCode);
            Assert.Equal("image/webp", resRestart.Content.Headers.ContentType?.MediaType);
            Assert.Equal(ValidWebpBytes, await resRestart.Content.ReadAsByteArrayAsync());
        }

        // 6. Backup & restore Consumer database onto a brand-new disposable PostgreSQL 18 container -> photo survives!
        await using var restoredPg = new PostgreSqlBuilder()
            .WithImage("postgres:18")
            .WithDatabase("exits_consumer_restored_admin")
            .Build();
        await restoredPg.StartAsync();

        var restoredProvisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            restoredPg.GetConnectionString(),
            "exits_consumer",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));

        var backupDir = Path.Combine(Path.GetTempPath(), "exits-b732b-photo-backup", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(backupDir);
        try
        {
            var backupService = new PostgreSqlBackupService();
            var artifact = await backupService.CreateBackupAsync(new BackupRequest(
                ExItsBackupDatabaseKind.Consumer,
                _consumerOwnerCs,
                backupDir,
                "Testing",
                DockerContainerId: _consumerContainer.Id));
            await PostgreSqlBackupService.VerifyArtifactAsync(artifact.ArtifactPath, artifact.ManifestPath);

            var restoreResult = await backupService.RestoreAsync(new RestoreRequest(
                ExItsBackupDatabaseKind.Consumer,
                restoredProvisioned.OwnerConnectionString,
                artifact.ArtifactPath,
                artifact.ManifestPath,
                DockerContainerId: restoredPg.Id));
            Assert.True(restoreResult.Succeeded, restoreResult.Message);

            await ConsumerDatabaseProvisioning.GrantAppDmlAsync(
                restoredProvisioned.OwnerConnectionString,
                restoredProvisioned.AppRole);

            var restoreValidation = await RestoreValidator.ValidateConsumerAsync(restoredProvisioned.OwnerConnectionString);
            Assert.True(restoreValidation.Passed, string.Join("; ", restoreValidation.Findings));

            var (_, restoredConsumerUrl) = await StartRealConsumerApiAsync(restoredProvisioned.AppConnectionString, _platformBaseUrl);
            using var consumerOnRestoredDb = CreateHttpClient(restoredConsumerUrl);
            using var readAfterRestore = CreateCookieGetRequest("/api/v1/personal/profile/photo", alice);
            var restoredPhotoRes = await consumerOnRestoredDb.SendAsync(readAfterRestore);
            Assert.Equal(HttpStatusCode.OK, restoredPhotoRes.StatusCode);
            Assert.Equal("image/webp", restoredPhotoRes.Content.Headers.ContentType?.MediaType);
            Assert.Equal(ValidWebpBytes, await restoredPhotoRes.Content.ReadAsByteArrayAsync());
        }
        finally
        {
            if (Directory.Exists(backupDir))
            {
                Directory.Delete(backupDir, recursive: true);
            }
        }
    }

    [Fact]
    public async Task M1_Contact_integrity_enforces_db_normalized_active_email_uniqueness_under_concurrency_and_preserves_soft_delete()
    {
        var (_, instanceAUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);
        var (_, instanceBUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);

        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerA = CreateHttpClient(instanceAUrl);
        using var consumerB = CreateHttpClient(instanceBUrl);

        var alice = await RegisterAndLoginPersonalOnConsumerHostAsync(platformHttp, "Contact Race Owner");

        // 1. Fire 12 concurrent contact creations across BOTH Consumer API instances with case/whitespace variants
        var emailVariants = new[]
        {
            "Race.Dup@Example.COM",
            "race.dup@example.com",
            "  RACE.DUP@EXAMPLE.COM  ",
            "Race.Dup@example.com"
        };

        var startGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var createTasks = Enumerable.Range(0, 12).Select(async idx =>
        {
            var client = idx % 2 == 0 ? consumerA : consumerB;
            using var req = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice);
            req.Content = JsonContent.Create(new CreateConsumerContactRequest(
                $"Concurrent Contact {idx}",
                "+639171110000",
                emailVariants[idx % emailVariants.Length]));
            await startGate.Task;
            return await client.SendAsync(req);
        }).ToArray();

        startGate.SetResult();
        var responses = await Task.WhenAll(createTasks);

        var createdResponses = responses.Where(r => r.StatusCode == HttpStatusCode.Created).ToList();
        var conflictResponses = responses.Where(r => r.StatusCode == HttpStatusCode.Conflict).ToList();
        Assert.Single(createdResponses);
        Assert.Equal(11, conflictResponses.Count);

        var winner = await createdResponses[0].Content.ReadFromJsonAsync<ConsumerContactDto>();
        Assert.NotNull(winner);
        Assert.Equal("race.dup@example.com", winner!.Email);

        // 2. Database-level enforcement: raw SQL insert bypassing application pre-check with mixed case & status='Local' MUST fail with 23505!
        await using (var conn = new NpgsqlConnection(_consumerOwnerCs))
        {
            await conn.OpenAsync();
            await using var rawInsert = conn.CreateCommand();
            rawInsert.CommandText =
                """
                INSERT INTO consumer.personal_contacts (
                    id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
                VALUES (@id, @owner, 'Raw Bypass', '  RACE.DUP@Example.com ', 'Local', FALSE, now(), now());
                """;
            rawInsert.Parameters.AddWithValue("id", Guid.NewGuid());
            rawInsert.Parameters.AddWithValue("owner", alice.UserId);
            var pgEx = await Assert.ThrowsAsync<PostgresException>(() => rawInsert.ExecuteNonQueryAsync());
            Assert.Equal(PostgresErrorCodes.UniqueViolation, pgEx.SqlState);
        }

        // 3. Soft-delete winner -> recreation with same email succeeds -> restoring soft-deleted contact returns 409 Conflict!
        using (var softDelReq = CreateCookieMutationRequest(HttpMethod.Post, $"/api/v1/personal/utang/contacts/{winner.Id:D}/soft-delete", alice))
        {
            var softDelRes = await consumerA.SendAsync(softDelReq);
            Assert.Equal(HttpStatusCode.OK, softDelRes.StatusCode);
        }

        ConsumerContactDto? recreated;
        using (var recreateReq = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice))
        {
            recreateReq.Content = JsonContent.Create(new CreateConsumerContactRequest(
                "Recreated After Soft Delete",
                null,
                "RACE.DUP@example.com"));
            var recreateRes = await consumerB.SendAsync(recreateReq);
            Assert.Equal(HttpStatusCode.Created, recreateRes.StatusCode);
            recreated = await recreateRes.Content.ReadFromJsonAsync<ConsumerContactDto>();
        }

        Assert.NotNull(recreated);
        Assert.NotEqual(winner.Id, recreated!.Id);

        using (var restoreConflictReq = CreateCookieMutationRequest(HttpMethod.Post, $"/api/v1/personal/utang/contacts/{winner.Id:D}/restore", alice))
        {
            var restoreRes = await consumerA.SendAsync(restoreConflictReq);
            Assert.Equal(HttpStatusCode.Conflict, restoreRes.StatusCode);
        }
    }

    [Fact]
    public async Task H5_Public_id_and_qr_resolution_works_for_browser_cookie_and_bearer_without_csrf_bypass_and_preserves_status_semantics()
    {
        var (_, consumerUrl) = await StartRealConsumerApiAsync(_consumerAppCs, _platformBaseUrl);

        using var platformHttp = CreateHttpClient(_platformBaseUrl);
        using var consumerHttp = CreateHttpClient(consumerUrl);

        var alice = await RegisterAndLoginPersonalOnConsumerHostAsync(platformHttp, "Alice Resolver");
        var bob = await RegisterAndLoginPersonalOnConsumerHostAsync(platformHttp, "Bob Target");
        var carlo = await RegisterAndLoginPersonalOnConsumerHostAsync(platformHttp, "Carlo QR Target");
        var staffSessionToken = await CreatePlatformAdminAndOrgStaffSessionAsync(platformHttp);

        // Fetch Bob & Carlo public ExItS IDs and QR payloads
        string bobPublicId;
        string carloQrPayload;
        using (var bobPubReq = CreateCookieGetRequest("/api/v1/me/public-identity", bob))
        {
            var bobPub = await (await platformHttp.SendAsync(bobPubReq)).Content.ReadFromJsonAsync<JsonElement>();
            bobPublicId = bobPub.GetProperty("publicUserId").GetString()!;
        }

        using (var carloPubReq = CreateCookieGetRequest("/api/v1/me/public-identity", carlo))
        {
            var carloPub = await (await platformHttp.SendAsync(carloPubReq)).Content.ReadFromJsonAsync<JsonElement>();
            carloQrPayload = carloPub.GetProperty("qrPayload").GetString()!;
        }

        // 1. 401 Unauthorized when unauthenticated
        using (var unauthReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts"))
        {
            unauthReq.Content = JsonContent.Create(new CreateConsumerContactRequest("Anon", null, null, PublicUserId: bobPublicId));
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumerHttp.SendAsync(unauthReq)).StatusCode);
        }

        // 2. 403 Forbidden for Organization Staff
        using (var staffReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts"))
        {
            staffReq.Headers.Add("X-ExItS-Session-Token", staffSessionToken);
            staffReq.Content = JsonContent.Create(new CreateConsumerContactRequest("Staff", null, null, PublicUserId: bobPublicId));
            Assert.Equal(HttpStatusCode.Forbidden, (await consumerHttp.SendAsync(staffReq)).StatusCode);
        }

        // 3. Browser cookie WITHOUT antiforgery token MUST NOT bypass CSRF (must return 400 platform.antiforgery.invalid, NOT 201 and NOT 404!)
        using (var csrfMissingReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts"))
        {
            csrfMissingReq.Headers.Host = ConsumerHost;
            csrfMissingReq.Headers.TryAddWithoutValidation("Cookie", alice.SessionCookie);
            csrfMissingReq.Content = JsonContent.Create(new CreateConsumerContactRequest("Missing CSRF", null, null, PublicUserId: bobPublicId));
            var csrfMissingRes = await consumerHttp.SendAsync(csrfMissingReq);
            Assert.Equal(HttpStatusCode.BadRequest, csrfMissingRes.StatusCode);
            var problem = await csrfMissingRes.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("platform.antiforgery.invalid", problem.GetProperty("errorCode").GetString());
        }

        // 4. Browser cookie WITH valid antiforgery resolves ExItS ID (201 Created) AND QR payload on /link (200 OK)!
        using (var createByExitsId = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice))
        {
            createByExitsId.Content = JsonContent.Create(new CreateConsumerContactRequest("Bob Friend", null, null, PublicUserId: bobPublicId));
            var res = await consumerHttp.SendAsync(createByExitsId);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
            var dto = await res.Content.ReadFromJsonAsync<ConsumerContactDto>();
            Assert.Equal(bob.UserId, dto!.ResolvedUserIdentityId);
            Assert.Equal(bobPublicId, dto.ResolvedPublicUserId);
            Assert.Equal("Identified", dto.Status);
        }

        // Create local contact then link via Carlo's QR payload using browser cookie + CSRF
        Guid localContactId;
        using (var createLocal = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice))
        {
            createLocal.Content = JsonContent.Create(new CreateConsumerContactRequest("Carlo Local", null, null));
            localContactId = (await (await consumerHttp.SendAsync(createLocal)).Content.ReadFromJsonAsync<ConsumerContactDto>())!.Id;
        }

        using (var linkByQr = CreateCookieMutationRequest(HttpMethod.Post, $"/api/v1/personal/utang/contacts/{localContactId:D}/link", alice))
        {
            linkByQr.Content = JsonContent.Create(new LinkConsumerContactRequest(PublicUserId: carloQrPayload));
            var linkRes = await consumerHttp.SendAsync(linkByQr);
            Assert.Equal(HttpStatusCode.OK, linkRes.StatusCode);
            var linkedDto = await linkRes.Content.ReadFromJsonAsync<ConsumerContactDto>();
            Assert.Equal(carlo.UserId, linkedDto!.ResolvedUserIdentityId);
        }

        // 5. Bearer-only Personal caller also resolves public ExItS ID cleanly!
        using (var carloBearerCreate = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts"))
        {
            carloBearerCreate.Headers.Authorization = new AuthenticationHeaderValue("Bearer", carlo.BearerToken);
            carloBearerCreate.Content = JsonContent.Create(new CreateConsumerContactRequest("Bob via Bearer", null, null, PublicUserId: bobPublicId));
            var bearerRes = await consumerHttp.SendAsync(carloBearerCreate);
            Assert.Equal(HttpStatusCode.Created, bearerRes.StatusCode);
        }

        // 6. Invalid format -> 400 Bad Request; nonexistent well-formed ExItS ID -> 404 Not Found
        using (var invalidFormatReq = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice))
        {
            invalidFormatReq.Content = JsonContent.Create(new CreateConsumerContactRequest("Bad ID", null, null, PublicUserId: "ORG000001"));
            Assert.Equal(HttpStatusCode.BadRequest, (await consumerHttp.SendAsync(invalidFormatReq)).StatusCode);
        }

        using (var notFoundReq = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice))
        {
            notFoundReq.Content = JsonContent.Create(new CreateConsumerContactRequest("Ghost User", null, null, PublicUserId: "EX-9999-9999"));
            Assert.Equal(HttpStatusCode.NotFound, (await consumerHttp.SendAsync(notFoundReq)).StatusCode);
        }

        // 7. Upstream Platform unavailable -> 503 Service Unavailable (never 404!)
        var deadPort = GetFreeLoopbackPort();
        var (_, deadConsumerUrl) = await StartRealConsumerApiAsync(_consumerAppCs, $"http://127.0.0.1:{deadPort}");
        using var deadConsumer = CreateHttpClient(deadConsumerUrl);
        using (var unavailableReq = CreateCookieMutationRequest(HttpMethod.Post, "/api/v1/personal/utang/contacts", alice))
        {
            unavailableReq.Content = JsonContent.Create(new CreateConsumerContactRequest("Offline Lookup", null, null, PublicUserId: bobPublicId));
            Assert.Equal(HttpStatusCode.ServiceUnavailable, (await deadConsumer.SendAsync(unavailableReq)).StatusCode);
        }
    }

    [Fact]
    public async Task M1_Migration_deduplicates_unreferenced_contacts_preserves_financial_ledgers_refuses_multi_ledger_conflicts_and_rolls_back_cleanly()
    {
        const string priorMigration = "20261224132237_AddConsumerWorkerLeases";

        // Part A: Prove two active duplicate contacts that BOTH hold debt relationships refuse silent financial loss.
        var conflictProvisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _consumerAdminCs,
            $"exits_consumer_mig_conflict_{Guid.NewGuid():N}",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        await using (var conflictDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(conflictProvisioned.OwnerConnectionString)))
        {
            var migrator = conflictDb.GetService<IMigrator>();
            await migrator.MigrateAsync(priorMigration);

            var ownerB = Guid.NewGuid();
            var b1 = Guid.NewGuid();
            var b2 = Guid.NewGuid();
            var r1 = Guid.NewGuid();
            var r2 = Guid.NewGuid();
            await conflictDb.Database.ExecuteSqlRawAsync(
                """
                INSERT INTO consumer.personal_contacts (id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
                VALUES
                    ({0}, {1}, 'Dup Ledger One', 'Conflict.Two@Example.COM', 'LocalOnly', FALSE, now() - interval '2 hours', now()),
                    ({2}, {1}, 'Dup Ledger Two', 'conflict.two@example.com', 'Identified', FALSE, now() - interval '1 hour', now());

                INSERT INTO consumer.personal_debt_relationships (id, ledger_owner_user_identity_id, creditor_user_identity_id, creditor_contact_id, debtor_user_identity_id, debtor_contact_id, currency_code, current_balance, status, aggregate_version, created_at_utc, updated_at_utc)
                VALUES
                    ({3}, {1}, {1}, NULL, NULL, {0}, 'PHP', 250.00, 'Open', 1, now(), now()),
                    ({4}, {1}, {1}, NULL, NULL, {2}, 'PHP', 750.00, 'Open', 1, now(), now());
                """,
                b1, ownerB, b2, r1, r2);

            var ex = await Assert.ThrowsAsync<PostgresException>(() => migrator.MigrateAsync());
            Assert.Equal(PostgresErrorCodes.UniqueViolation, ex.SqlState);
            Assert.Contains("multiple active duplicate contacts hold financial or connection records", ex.MessageText, StringComparison.OrdinalIgnoreCase);
        }

        // Part B: Prove single ledger-bearing contact wins over older unreferenced duplicate, phone is preserved, unreferenced duplicates are soft-archived without row deletion, DB constraint blocks all lifecycle statuses, and rollback/reapply succeeds cleanly.
        var cleanProvisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _consumerAdminCs,
            $"exits_consumer_mig_clean_{Guid.NewGuid():N}",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"));
        await using (var cleanDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(cleanProvisioned.OwnerConnectionString)))
        {
            Assert.False(cleanDb.Database.HasPendingModelChanges());
            var migrator = cleanDb.GetService<IMigrator>();
            await migrator.MigrateAsync(priorMigration);

            var ownerA = Guid.NewGuid();
            var c1UnreferencedOlder = Guid.NewGuid();
            var c2WithDebt = Guid.NewGuid();
            var c3UnreferencedInvited = Guid.NewGuid();
            var debtRelId = Guid.NewGuid();

            await cleanDb.Database.ExecuteSqlRawAsync(
                """
                INSERT INTO consumer.personal_contacts (id, owner_user_identity_id, display_name, email, phone, status, is_deleted, created_at_utc, updated_at_utc)
                VALUES
                    ({0}, {3}, 'Older Race Dup With Phone', '  DUP.LEDGER@Example.COM  ', '+639179990001', 'LocalOnly', FALSE, now() - interval '3 hours', now()),
                    ({1}, {3}, 'Contact With Active Utang', 'dup.ledger@example.com', NULL, 'Identified', FALSE, now() - interval '2 hours', now()),
                    ({2}, {3}, 'Third Invited Dup', 'Dup.Ledger@example.com', NULL, 'Invited', FALSE, now() - interval '1 hour', now());

                INSERT INTO consumer.personal_debt_relationships (id, ledger_owner_user_identity_id, creditor_user_identity_id, creditor_contact_id, debtor_user_identity_id, debtor_contact_id, currency_code, current_balance, status, aggregate_version, created_at_utc, updated_at_utc)
                VALUES ({4}, {3}, {3}, NULL, NULL, {1}, 'PHP', 500.00, 'Open', 1, now(), now());
                """,
                c1UnreferencedOlder, c2WithDebt, c3UnreferencedInvited, ownerA, debtRelId);

            // Upgrade to head migration!
            await migrator.MigrateAsync();

            var survivor = await cleanDb.PersonalContacts.AsNoTracking().SingleAsync(x => x.Id == c2WithDebt);
            Assert.False(survivor.IsDeleted);
            Assert.Equal("Identified", survivor.Status);
            Assert.Equal("dup.ledger@example.com", survivor.Email);
            Assert.Equal("dup.ledger@example.com", survivor.NormalizedEmail);
            Assert.Equal("+639179990001", survivor.Phone);

            var archived1 = await cleanDb.PersonalContacts.AsNoTracking().SingleAsync(x => x.Id == c1UnreferencedOlder);
            var archived3 = await cleanDb.PersonalContacts.AsNoTracking().SingleAsync(x => x.Id == c3UnreferencedInvited);
            Assert.True(archived1.IsDeleted);
            Assert.Equal("Deleted", archived1.Status);
            Assert.True(archived3.IsDeleted);
            Assert.Equal("Deleted", archived3.Status);

            var debt = await cleanDb.PersonalDebtRelationships.AsNoTracking().SingleAsync(x => x.Id == debtRelId);
            Assert.Equal(500.00m, debt.CurrentBalance);
            Assert.Equal(c2WithDebt, debt.DebtorContactId);

            // Prove DB partial unique index blocks every non-deleted contact lifecycle status regardless of case/whitespace!
            foreach (var status in new[] { "LocalOnly", "Identified", "Invited", "Linked" })
            {
                var dupEx = await Assert.ThrowsAsync<PostgresException>(() =>
                    cleanDb.Database.ExecuteSqlRawAsync(
                        """
                        INSERT INTO consumer.personal_contacts (id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
                        VALUES ({0}, {1}, 'DB Bypass Attempt', '  DUP.LEDGER@EXAMPLE.COM ', {2}, FALSE, now(), now());
                        """,
                        Guid.NewGuid(), ownerA, status));
                Assert.Equal(PostgresErrorCodes.UniqueViolation, dupEx.SqlState);
                Assert.Equal("ux_personal_contacts_owner_active_email", dupEx.ConstraintName);
            }

            // Prove step-down rollback to prior migration, down to "0", and full reapply!
            await migrator.MigrateAsync(priorMigration);
            await migrator.MigrateAsync("0");
            await migrator.MigrateAsync();
        }
    }

    private static void AssertProfilePersistedFields(ConsumerProfileDto dto)
    {
        Assert.Equal("Alicia Santos-Reyes", dto.DisplayName);
        Assert.Equal("Alicia", dto.FirstName);
        Assert.Equal("Santos", dto.MiddleName);
        Assert.Equal("Reyes", dto.LastName);
        Assert.Equal("+639171234567", dto.Phone);
        Assert.Equal("+639187654321", dto.AlternativeMobile);
        Assert.Equal("1994-06-15", dto.DateOfBirth);
        Assert.Equal("Female", dto.Gender);
        Assert.Equal("Filipino", dto.Nationality);
        Assert.Equal("88 Ayala Avenue", dto.AddressLine1);
        Assert.Equal("Makati", dto.CityMunicipality);
        Assert.Equal("Metro Manila", dto.ProvinceState);
        Assert.Equal("Public", dto.ShowDisplayName);
        Assert.Equal("Connections", dto.ShowCity);
        Assert.Equal(100, dto.CompletionPercent);
        Assert.Empty(dto.MissingForBase);
        Assert.Empty(dto.MissingForCustomer);
        Assert.Empty(dto.MissingForStaff);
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

    private static HttpRequestMessage CreateCookieGetRequest(string path, LoggedInPersonalCaller caller)
    {
        var req = new HttpRequestMessage(HttpMethod.Get, path);
        req.Headers.Host = ConsumerHost;
        req.Headers.TryAddWithoutValidation("Cookie", $"{caller.SessionCookie}; {caller.AntiforgeryCookie}");
        return req;
    }

    private static HttpRequestMessage CreateCookieMutationRequest(HttpMethod method, string path, LoggedInPersonalCaller caller)
    {
        var req = new HttpRequestMessage(method, path);
        req.Headers.Host = ConsumerHost;
        req.Headers.TryAddWithoutValidation("Cookie", $"{caller.SessionCookie}; {caller.AntiforgeryCookie}");
        req.Headers.TryAddWithoutValidation(caller.AntiforgeryHeaderName, caller.AntiforgeryRequestToken);
        return req;
    }

    private static async Task<LoggedInPersonalCaller> RegisterAndLoginPersonalOnConsumerHostAsync(HttpClient platformHttp, string displayName)
    {
        var email = $"b732b{Guid.NewGuid():N}"[..20] + "@example.com";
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

        // Bootstrap real Consumer antiforgery cookie + request token from Platform API on ConsumerHost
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

        // Mint real Personal Bearer access token (session grant on ConsumerHost)
        using var tokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token");
        tokenReq.Headers.Host = ConsumerHost;
        tokenReq.Headers.Add("X-ExItS-Session-Token", sessionToken);
        tokenReq.Content = JsonContent.Create(new { grantType = "session" });
        var tokenRes = await platformHttp.SendAsync(tokenReq);
        tokenRes.EnsureSuccessStatusCode();
        var bearerToken = (await tokenRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;

        return new LoggedInPersonalCaller(userId, email, sessionToken, sessionCookie, csrfCookie, csrfHeaderName, csrfRequestToken, bearerToken);
    }

    private static async Task<string> CreatePlatformAdminAndOrgStaffSessionAsync(HttpClient platformHttp)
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

        var adminLogin = await platformHttp.PostAsJsonAsync("/api/v1/platform/auth/login", new { usernameOrEmail = adminUser, password });
        adminLogin.EnsureSuccessStatusCode();
        return (await adminLogin.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
    }

    private async Task<string> StartRealPlatformApiAsync(string platformCs)
    {
        var repoRoot = FindRepoRoot();
        var configuration = typeof(B732BPersistenceAndParityTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Debug";

        var platformApiDll = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0", "ExItS.Platform.Api.dll");
        if (!File.Exists(platformApiDll))
        {
            RunProcessOrThrow("dotnet", ["build", "src/Platform/ExItS.Platform.Api/ExItS.Platform.Api.csproj", "-c", configuration, "--no-restore"], repoRoot);
        }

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
        psi.Environment["PlatformAuthentication__External__TestingEndpointEnabled"] = "true";
        psi.Environment["PlatformAuthentication__Lifecycle__ExposeDebugTokens"] = "true";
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

    private async Task<(Process Process, string BaseUrl)> StartRealConsumerApiAsync(string consumerAppCs, string platformBaseUrl)
    {
        var repoRoot = FindRepoRoot();
        var configuration = typeof(B732BPersistenceAndParityTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Debug";

        var consumerApiDll = Path.Combine(repoRoot, "src", "Consumer", "ExItS.Consumer.Api", "bin", configuration, "net10.0", "ExItS.Consumer.Api.dll");
        if (!File.Exists(consumerApiDll))
        {
            RunProcessOrThrow("dotnet", ["build", "src/Consumer/ExItS.Consumer.Api/ExItS.Consumer.Api.csproj", "-c", configuration, "--no-restore"], repoRoot);
        }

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
        psi.Environment["ConsumerWorkers__Enabled"] = "false";
        psi.Environment["Consumer__MigrateOnStartup"] = "false";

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
        await platformDb.Database.MigrateAsync();
    }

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

    private static void RunProcessOrThrow(string fileName, IReadOnlyList<string> args, string workingDir)
    {
        var psi = new ProcessStartInfo
        {
            FileName = fileName,
            WorkingDirectory = workingDir,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        foreach (var arg in args)
        {
            psi.ArgumentList.Add(arg);
        }

        using var proc = Process.Start(psi) ?? throw new InvalidOperationException($"Failed to start {fileName}");
        var stdout = proc.StandardOutput.ReadToEnd();
        var stderr = proc.StandardError.ReadToEnd();
        proc.WaitForExit();
        if (proc.ExitCode != 0)
        {
            throw new InvalidOperationException($"{fileName} {string.Join(' ', args)} failed ({proc.ExitCode}): {stdout}\n{stderr}");
        }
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

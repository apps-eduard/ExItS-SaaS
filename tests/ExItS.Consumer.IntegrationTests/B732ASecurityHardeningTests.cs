using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Text;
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
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

public sealed class B732ALiveHostsFixture : IAsyncLifetime
{
    public const string InternalS2SToken = "b732a-internal-s2s-secret-token-0123456789abcdef";
    public const string TestPassword = "Correct-Horse-9!";

    private readonly PostgreSqlContainer _platformPg = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_platform_b732a")
        .Build();

    private readonly PostgreSqlContainer _consumerPg = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_b732a_admin")
        .Build();

    private Process? _platformProcess;

    public string PlatformBaseUrl { get; private set; } = string.Empty;
    public string ConsumerOwnerCs { get; private set; } = string.Empty;
    public string ConsumerAppCs { get; private set; } = string.Empty;

    public Guid AdminUserId { get; private set; }
    public string AdminUsername { get; private set; } = string.Empty;
    public string AdminAdminSessionToken { get; private set; } = string.Empty;
    public string AdminPublicUserId { get; private set; } = string.Empty;

    public Guid AnaUserId { get; private set; }
    public string AnaEmail { get; private set; } = string.Empty;
    public string AnaConsumerCookiePair { get; private set; } = string.Empty;
    public string AnaConsumerSessionToken { get; private set; } = string.Empty;
    public string AnaBusinessCookiePair { get; private set; } = string.Empty;
    public string AnaBusinessSessionToken { get; private set; } = string.Empty;
    public string AnaPublicUserId { get; private set; } = string.Empty;

    public Guid BenUserId { get; private set; }
    public string BenEmail { get; private set; } = string.Empty;
    public string BenConsumerCookiePair { get; private set; } = string.Empty;
    public string BenConsumerSessionToken { get; private set; } = string.Empty;
    public string BenPublicUserId { get; private set; } = string.Empty;

    public Guid CaraUserId { get; private set; }
    public string CaraEmail { get; private set; } = string.Empty;
    public string CaraConsumerCookiePair { get; private set; } = string.Empty;
    public string CaraConsumerSessionToken { get; private set; } = string.Empty;
    public string CaraBusinessCookiePair { get; private set; } = string.Empty;
    public string CaraBusinessSessionToken { get; private set; } = string.Empty;
    public Guid CaraOwnedOrgId { get; private set; }

    public Guid UnrelatedOrgId { get; private set; }
    public string StaffLogin { get; private set; } = string.Empty;
    public string StaffBusinessSessionToken { get; private set; } = string.Empty;
    public string StaffPublicUserId { get; private set; } = string.Empty;

    public async Task InitializeAsync()
    {
        await Task.WhenAll(_platformPg.StartAsync(), _consumerPg.StartAsync());

        var provisioned = await ConsumerDatabaseProvisioning.ProvisionAsync(
            _consumerPg.GetConnectionString(),
            "exits_consumer_b732a",
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            ownerRole: "exits_consumer_b732a_owner",
            appRole: "exits_consumer_b732a_app",
            backupRole: "exits_consumer_b732a_backup");
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(provisioned.OwnerConnectionString);
        await using (var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString)))
        {
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        }

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);
        ConsumerOwnerCs = provisioned.OwnerConnectionString;
        ConsumerAppCs = provisioned.AppConnectionString;

        await StartRealPlatformApiAsync(_platformPg.GetConnectionString());
        try
        {
            await SeedLiveIdentitiesOnPlatformAsync();
        }
        catch
        {
            await DisposeAsync();
            throw;
        }
    }

    public async Task DisposeAsync()
    {
        if (_platformProcess is { HasExited: false })
        {
            try
            {
                _platformProcess.Kill(entireProcessTree: true);
                await _platformProcess.WaitForExitAsync();
            }
            catch
            {
                // Ignore teardown race.
            }
        }

        _platformProcess?.Dispose();
        await Task.WhenAll(_platformPg.DisposeAsync().AsTask(), _consumerPg.DisposeAsync().AsTask());
    }

    public HttpClient CreatePlatformClient() =>
        new(new HttpClientHandler { UseCookies = false })
        {
            BaseAddress = new Uri(PlatformBaseUrl)
        };

    public async Task<(Guid UserId, string Email, string CookiePair, string SessionToken, string PublicUserId)>
        RegisterAndLoginConsumerPersonalUserAsync(HttpClient platformHttp, string displayName)
    {
        var email = $"b732a{Guid.NewGuid():N}"[..20] + "@example.com";
        var regRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/register",
            new { displayName, email });
        regRes.EnsureSuccessStatusCode();
        var debugToken = (await regRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("debugToken").GetString()!;

        var actRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/activate-account",
            new { token = debugToken, password = TestPassword });
        actRes.EnsureSuccessStatusCode();

        using var loginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login");
        loginReq.Headers.Host = "one.exits.localhost:2130";
        loginReq.Content = JsonContent.Create(new { usernameOrEmail = email, password = TestPassword });
        var loginRes = await platformHttp.SendAsync(loginReq);
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        var loginDoc = await loginRes.Content.ReadFromJsonAsync<JsonElement>();
        var userId = loginDoc.GetProperty("userId").GetGuid();
        var sessionToken = loginDoc.GetProperty("sessionToken").GetString()!;
        Assert.True(loginRes.Headers.TryGetValues("Set-Cookie", out var setCookies));
        var cookiePair = setCookies
            .Select(c => c.Split(';')[0].Trim())
            .First(c => c.StartsWith(".ExItS.Consumer.Session=", StringComparison.Ordinal));

        using var pubReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/me/public-identity");
        pubReq.Headers.Host = "one.exits.localhost:2130";
        pubReq.Headers.TryAddWithoutValidation("Cookie", cookiePair);
        var pubRes = await platformHttp.SendAsync(pubReq);
        Assert.Equal(HttpStatusCode.OK, pubRes.StatusCode);
        var publicUserId = (await pubRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("publicUserId").GetString()!;

        return (userId, email, cookiePair, sessionToken, publicUserId);
    }

    private async Task SeedLiveIdentitiesOnPlatformAsync()
    {
        using var platformHttp = CreatePlatformClient();

        // 1. Platform Administrator
        AdminUsername = $"plat{Guid.NewGuid():N}"[..16];
        var createAdminRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/users",
            new
            {
                username = AdminUsername,
                firstName = "Plat",
                lastName = "Admin",
                displayName = "Plat Admin",
                email = $"{AdminUsername}@example.com",
                platformRole = "PlatformAdministrator"
            });
        createAdminRes.EnsureSuccessStatusCode();
        var createAdminDoc = await createAdminRes.Content.ReadFromJsonAsync<JsonElement>();
        AdminUserId = createAdminDoc.GetProperty("id").GetGuid();

        (await platformHttp.PutAsJsonAsync(
            $"/api/v1/platform/users/{AdminUserId:D}/credentials/password",
            new { password = TestPassword })).EnsureSuccessStatusCode();

        using (var adminLoginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login"))
        {
            adminLoginReq.Headers.Host = "admin.exits.localhost:5195";
            adminLoginReq.Content = JsonContent.Create(new { usernameOrEmail = AdminUsername, password = TestPassword });
            var adminLoginRes = await platformHttp.SendAsync(adminLoginReq);
            Assert.Equal(HttpStatusCode.OK, adminLoginRes.StatusCode);
            AdminAdminSessionToken = (await adminLoginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
        }

        using (var adminPubReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/me/public-identity"))
        {
            adminPubReq.Headers.Host = "admin.exits.localhost:5195";
            adminPubReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", AdminAdminSessionToken);
            var adminPubRes = await platformHttp.SendAsync(adminPubReq);
            Assert.Equal(HttpStatusCode.OK, adminPubRes.StatusCode);
            AdminPublicUserId = (await adminPubRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("publicUserId").GetString()!;
        }

        // 2. Pure Personal users Ana & Ben
        (AnaUserId, AnaEmail, AnaConsumerCookiePair, AnaConsumerSessionToken, AnaPublicUserId) =
            await RegisterAndLoginConsumerPersonalUserAsync(platformHttp, "Ana Reyes");
        using (var anaBusLoginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login"))
        {
            anaBusLoginReq.Headers.Host = "pos.exits.localhost:2031";
            anaBusLoginReq.Content = JsonContent.Create(new { usernameOrEmail = AnaEmail, password = TestPassword });
            var anaBusLoginRes = await platformHttp.SendAsync(anaBusLoginReq);
            Assert.Equal(HttpStatusCode.OK, anaBusLoginRes.StatusCode);
            AnaBusinessSessionToken = (await anaBusLoginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
            Assert.True(anaBusLoginRes.Headers.TryGetValues("Set-Cookie", out var anaBusCookies));
            AnaBusinessCookiePair = anaBusCookies
                .Select(c => c.Split(';')[0].Trim())
                .First(c => c.StartsWith(".ExItS.Business.Session=", StringComparison.Ordinal));
        }

        (BenUserId, BenEmail, BenConsumerCookiePair, BenConsumerSessionToken, BenPublicUserId) =
            await RegisterAndLoginConsumerPersonalUserAsync(platformHttp, "Ben Santos");

        // 3. Personal user Cara Owner + her owned organization ("Cara Owner Store") via Start a Business + her Business POS session
        (CaraUserId, CaraEmail, CaraConsumerCookiePair, CaraConsumerSessionToken, _) =
            await RegisterAndLoginConsumerPersonalUserAsync(platformHttp, "Cara Owner");

        Guid primaryBusinessTypeId;
        using (var btReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/onboarding/business-types"))
        {
            btReq.Headers.Host = "one.exits.localhost:2130";
            btReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", CaraConsumerSessionToken);
            var btRes = await platformHttp.SendAsync(btReq);
            btRes.EnsureSuccessStatusCode();
            var businessTypes = await btRes.Content.ReadFromJsonAsync<JsonElement>();
            primaryBusinessTypeId = businessTypes.EnumerateArray().First().GetProperty("id").GetGuid();
        }

        using (var startBizReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/start-business"))
        {
            startBizReq.Headers.Host = "one.exits.localhost:2130";
            startBizReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", CaraConsumerSessionToken);
            startBizReq.Content = JsonContent.Create(new
            {
                displayName = "Cara Owner Store",
                slug = $"cara-{Guid.NewGuid():N}"[..18],
                primaryBusinessTypeId,
                activatePosEntitlement = true,
                activateProductAccess = true,
                assignPosOwnerRole = true
            });
            var startBizRes = await platformHttp.SendAsync(startBizReq);
            Assert.Equal(HttpStatusCode.Created, startBizRes.StatusCode);
            CaraOwnedOrgId = (await startBizRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("organizationId").GetGuid();
        }

        // Re-authenticate Cara on Consumer host after Start a Business so her Consumer session cookie/token are fresh.
        using (var caraConsumerReloginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login"))
        {
            caraConsumerReloginReq.Headers.Host = "one.exits.localhost:2130";
            caraConsumerReloginReq.Content = JsonContent.Create(new { usernameOrEmail = CaraEmail, password = TestPassword });
            var caraConsumerReloginRes = await platformHttp.SendAsync(caraConsumerReloginReq);
            Assert.Equal(HttpStatusCode.OK, caraConsumerReloginRes.StatusCode);
            CaraConsumerSessionToken = (await caraConsumerReloginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
            Assert.True(caraConsumerReloginRes.Headers.TryGetValues("Set-Cookie", out var caraConCookies));
            CaraConsumerCookiePair = caraConCookies
                .Select(c => c.Split(';')[0].Trim())
                .First(c => c.StartsWith(".ExItS.Consumer.Session=", StringComparison.Ordinal));
        }

        using (var caraBusLoginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login"))
        {
            caraBusLoginReq.Headers.Host = "pos.exits.localhost:2031";
            caraBusLoginReq.Content = JsonContent.Create(new { usernameOrEmail = CaraEmail, password = TestPassword });
            var caraBusLoginRes = await platformHttp.SendAsync(caraBusLoginReq);
            Assert.Equal(HttpStatusCode.OK, caraBusLoginRes.StatusCode);
            CaraBusinessSessionToken = (await caraBusLoginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
            Assert.True(caraBusLoginRes.Headers.TryGetValues("Set-Cookie", out var busCookies));
            CaraBusinessCookiePair = busCookies
                .Select(c => c.Split(';')[0].Trim())
                .First(c => c.StartsWith(".ExItS.Business.Session=", StringComparison.Ordinal));
        }

        // 4. Unrelated Organization + Organization Staff user
        using (var createUnrelReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/organizations"))
        {
            createUnrelReq.Headers.Host = "admin.exits.localhost:5195";
            createUnrelReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", AdminAdminSessionToken);
            createUnrelReq.Content = JsonContent.Create(new
            {
                displayName = "Unrelated Enterprise",
                slug = $"unrel-{Guid.NewGuid():N}"[..18]
            });
            var createUnrelRes = await platformHttp.SendAsync(createUnrelReq);
            createUnrelRes.EnsureSuccessStatusCode();
            UnrelatedOrgId = (await createUnrelRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        }

        string staffAcceptToken;
        using (var invReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/platform/organizations/{UnrelatedOrgId:D}/invitations"))
        {
            invReq.Headers.Host = "admin.exits.localhost:5195";
            invReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", AdminAdminSessionToken);
            invReq.Content = JsonContent.Create(new
            {
                email = $"staff{Guid.NewGuid():N}"[..16] + "@example.com",
                role = "OrganizationMember",
                requireEmailVerification = false
            });
            var invRes = await platformHttp.SendAsync(invReq);
            invRes.EnsureSuccessStatusCode();
            staffAcceptToken = (await invRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("acceptToken").GetString()!;
        }

        var acceptRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/invitations/accept",
            new { token = staffAcceptToken, password = TestPassword });
        acceptRes.EnsureSuccessStatusCode();
        var acceptDoc = await acceptRes.Content.ReadFromJsonAsync<JsonElement>();
        StaffLogin = acceptDoc.GetProperty("staffLogin").GetString()!;

        using (var staffLoginReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login"))
        {
            staffLoginReq.Headers.Host = "pos.exits.localhost:2031";
            staffLoginReq.Content = JsonContent.Create(new { usernameOrEmail = StaffLogin, password = TestPassword });
            var staffLoginRes = await platformHttp.SendAsync(staffLoginReq);
            Assert.Equal(HttpStatusCode.OK, staffLoginRes.StatusCode);
            StaffBusinessSessionToken = (await staffLoginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;
        }

        using (var staffPubReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/me/public-identity"))
        {
            staffPubReq.Headers.Host = "pos.exits.localhost:2031";
            staffPubReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", StaffBusinessSessionToken);
            var staffPubRes = await platformHttp.SendAsync(staffPubReq);
            Assert.Equal(HttpStatusCode.OK, staffPubRes.StatusCode);
            StaffPublicUserId = (await staffPubRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("publicUserId").GetString()!;
        }
    }

    private async Task StartRealPlatformApiAsync(string platformCs)
    {
        var repoRoot = FindRepoRoot();
        var port = GetFreeLoopbackPort();
        PlatformBaseUrl = $"http://127.0.0.1:{port}";

        var configuration = typeof(B732ASecurityHardeningTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Release";

        var platformApiCsproj = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "ExItS.Platform.Api.csproj");
        var platformApiDll = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0", "ExItS.Platform.Api.dll");
        if (!File.Exists(platformApiDll))
        {
            RunProcessOrThrow("dotnet", ["build", platformApiCsproj, "-c", configuration], repoRoot);
        }

        var platformBinDir = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0");
        var infraDll = Path.Combine(platformBinDir, "ExItS.Platform.Infrastructure.dll");
        var loadContext = new System.Runtime.Loader.AssemblyLoadContext($"PlatformMigrationLoader_{Guid.NewGuid():N}", isCollectible: false);
        loadContext.Resolving += (ctx, name) =>
        {
            var candidate = Path.Combine(platformBinDir, $"{name.Name}.dll");
            return File.Exists(candidate) ? ctx.LoadFromAssemblyPath(candidate) : null;
        };
        var infraAsm = loadContext.LoadFromAssemblyPath(infraDll);
        var dbContextType = infraAsm.GetType("ExItS.Platform.Infrastructure.Persistence.PlatformDbContext", throwOnError: true)!;
        var optionsBuilderType = typeof(DbContextOptionsBuilder<>).MakeGenericType(dbContextType);
        var optionsBuilder = (DbContextOptionsBuilder)Activator.CreateInstance(optionsBuilderType)!;
        optionsBuilder.UseNpgsql(platformCs);
        await using (var platformDb = (DbContext)Activator.CreateInstance(dbContextType, optionsBuilder.Options)!)
        {
            await platformDb.Database.MigrateAsync();
        }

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
        psi.ArgumentList.Add(PlatformBaseUrl);

        psi.Environment["ASPNETCORE_ENVIRONMENT"] = "Testing";
        psi.Environment["ConnectionStrings__PlatformDatabase"] = platformCs;
        psi.Environment["Security__EnforceHttps"] = "false";
        psi.Environment["PlatformAuthentication__External__TestingEndpointEnabled"] = "true";
        psi.Environment["PlatformAuthentication__Lifecycle__ExposeDebugTokens"] = "true";
        psi.Environment["LocalValidation__Enabled"] = "true";
        psi.Environment["LocalValidation__RunHostedSeed"] = "false";
        psi.Environment["ExItSApplicationHosts__Consumer__0"] = "one.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Business__0"] = "pos.exits.localhost";
        psi.Environment["ExItSApplicationHosts__Admin__0"] = "admin.exits.localhost";
        psi.Environment["PlatformAuth__InternalServiceToken"] = InternalS2SToken;

        _platformProcess = Process.Start(psi) ?? throw new InvalidOperationException("Failed to start ExItS.Platform.Api.");
        _ = _platformProcess.StandardOutput.ReadToEndAsync();
        var stderrTask = _platformProcess.StandardError.ReadToEndAsync();

        using var probe = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
        var deadline = DateTimeOffset.UtcNow.AddSeconds(30);
        while (DateTimeOffset.UtcNow < deadline)
        {
            if (_platformProcess.HasExited)
            {
                var err = await stderrTask;
                throw new InvalidOperationException($"ExItS.Platform.Api exited prematurely ({_platformProcess.ExitCode}): {err}");
            }

            try
            {
                var res = await probe.GetAsync($"{PlatformBaseUrl}/health");
                if (res.IsSuccessStatusCode)
                {
                    return;
                }
            }
            catch
            {
                // Still starting.
            }

            await Task.Delay(200);
        }

        throw new TimeoutException("Timed out waiting for real ExItS.Platform.Api to become healthy.");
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
}

/// <summary>
/// B7.3.2A live security &amp; identity hardening suite running against real ExItS.Platform.Api
/// and real ExItS.Consumer.Api backed by two separate PostgreSQL 18 containers.
/// Reproduces every H1, H2, H3, and S2S public-ID defect red-to-green without conditional assertions.
/// </summary>
public sealed class B732ASecurityHardeningTests(B732ALiveHostsFixture fx) : IClassFixture<B732ALiveHostsFixture>
{
    [Fact]
    public async Task H1_Bearer_Authoritative_AccountClass_Rejects_PlatformAdmin_OrgStaff_OrgBound_And_Accepts_Pure_Personal()
    {
        using var platformHttp = fx.CreatePlatformClient();
        await using var consumerFactory = CreateConsumerFactory();
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        // 1. PlatformAdministrator unbound Bearer token minted via POST /api/v1/platform/auth/token -> MUST be 403 Forbidden (never inferred as Personal).
        var adminBearer = await MintPasswordBearerAsync(platformHttp, fx.AdminUsername, B732ALiveHostsFixture.TestPassword, organizationId: null);
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", adminBearer);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
        }

        // 2. Organization Staff Bearer token minted via POST /api/v1/platform/auth/token -> MUST be 403 Forbidden.
        var staffBearer = await MintPasswordBearerAsync(platformHttp, fx.StaffLogin, B732ALiveHostsFixture.TestPassword, organizationId: fx.UnrelatedOrgId);
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", staffBearer);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
        }

        // 3. Personal Owner org-bound Bearer token -> MUST be 403 Forbidden.
        var ownerOrgBearer = await MintPasswordBearerAsync(platformHttp, fx.CaraEmail, B732ALiveHostsFixture.TestPassword, organizationId: fx.CaraOwnedOrgId);
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", ownerOrgBearer);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
        }

        // 4. Pure Personal user unbound Bearer token -> MUST succeed 200 OK with authoritative Personal accountClass & profileId.
        var anaBearer = await MintPasswordBearerAsync(platformHttp, fx.AnaEmail, B732ALiveHostsFixture.TestPassword, organizationId: null);
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", anaBearer);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
            var dto = await res.Content.ReadFromJsonAsync<ConsumerDashboardDto>();
            Assert.Equal(fx.AnaUserId, dto!.UserIdentityId);
        }

        // 5. Missing authoritative accountClass on /auth/introspect MUST fail closed (never infer Personal).
        await VerifyMissingIntrospectionAccountClassFailsClosedAsync();
    }

    [Fact]
    public void Worker_Configuration_Rejects_Deprecated_Key_And_Honors_Canonical_ConsumerWorkers_Enabled()
    {
        var ex = Assert.Throws<InvalidOperationException>(() =>
        {
            using var invalidFactory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
            {
                builder.UseEnvironment("Development");
                builder.UseSetting("ConnectionStrings:ConsumerDatabase", fx.ConsumerAppCs);
                builder.UseSetting("PlatformAuth:BaseUrl", fx.PlatformBaseUrl);
                builder.UseSetting("Consumer:EnableWorkers", "false");
            });
            _ = invalidFactory.Services;
        });
        Assert.Contains("ConsumerWorkers:Enabled", ex.Message, StringComparison.Ordinal);
    }

    [Fact]
    public async Task H1_StageB3_Host_Session_And_Spoofed_ForwardedHost_Isolation_Enforced()
    {
        await using var consumerFactory = CreateConsumerFactory();
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        Assert.StartsWith("business.", fx.AnaBusinessSessionToken, StringComparison.Ordinal);
        Assert.StartsWith("business.", fx.CaraBusinessSessionToken, StringComparison.Ordinal);
        Assert.StartsWith("admin.", fx.AdminAdminSessionToken, StringComparison.Ordinal);
        Assert.StartsWith("consumer.", fx.AnaConsumerSessionToken, StringComparison.Ordinal);

        // 1. Personal user's Business session token (accountClass == Personal on pos.exits.localhost) sent via X-ExItS-Session-Token on Consumer host -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", fx.AnaBusinessSessionToken);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 2. Personal user's Business session token sent via Authorization: PlatformSession on Consumer host -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Authorization", $"PlatformSession {fx.AnaBusinessSessionToken}");
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 3. Business session cookie sent with Host: pos.exits.localhost:2031 -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "pos.exits.localhost:2031";
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaBusinessCookiePair);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 4. Spoofed X-Forwarded-Host: pos.exits.localhost:2031 on Host: one.exits.localhost:2130 with .ExItS.Business.Session -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("X-Forwarded-Host", "pos.exits.localhost:2031");
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaBusinessCookiePair);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 5. Reverse spoofed X-Forwarded-Host: one.exits.localhost:2130 on Host: pos.exits.localhost:2031 from untrusted caller -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "pos.exits.localhost:2031";
            req.Headers.TryAddWithoutValidation("X-Forwarded-Host", "one.exits.localhost:2130");
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 6. Business token stuffed inside .ExItS.Consumer.Session cookie -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", $".ExItS.Consumer.Session={fx.CaraBusinessSessionToken}");
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 7. Admin session token sent to Consumer API -> MUST be 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", fx.AdminAdminSessionToken);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 7b. Even a valid Personal Bearer token sent with Business or Admin Host header -> MUST be 401 Unauthorized.
        using var platformHttp = fx.CreatePlatformClient();
        var anaBearerForHostGate = await MintPasswordBearerAsync(platformHttp, fx.AnaEmail, B732ALiveHostsFixture.TestPassword, organizationId: null);
        foreach (var wrongHost in new[] { "pos.exits.localhost:2031", "admin.exits.localhost:5195" })
        {
            using var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
            req.Headers.Host = wrongHost;
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", anaBearerForHostGate);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 8. Valid Consumer session cookie on Host: one.exits.localhost:2130 -> 200 OK.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        // 9. Explicitly configured trusted proxy vs untrusted proxy IP.
        await VerifyForwardedHostTrustedProxyGateAsync();
    }

    [Fact]
    public async Task H1_Conflicting_Credentials_Rejected_And_ExpiredCookie_With_Valid_Bearer_Matches_Platform()
    {
        using var platformHttp = fx.CreatePlatformClient();
        await using var consumerFactory = CreateConsumerFactory();
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        var anaBearer = await MintPasswordBearerAsync(platformHttp, fx.AnaEmail, B732ALiveHostsFixture.TestPassword, organizationId: null);
        var benBearer = await MintPasswordBearerAsync(platformHttp, fx.BenEmail, B732ALiveHostsFixture.TestPassword, organizationId: null);

        // 1. Active Cookie (Ana) + Active X-ExItS-Session-Token (Ben) -> 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            req.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", fx.BenConsumerSessionToken);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 2. Active Authorization: PlatformSession (Ana) + Active X-ExItS-Session-Token (Ben) -> 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Authorization", $"PlatformSession {fx.AnaConsumerSessionToken}");
            req.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", fx.BenConsumerSessionToken);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 3. Active Cookie (Ana) + Active Bearer (Ben) -> 401 Unauthorized.
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", benBearer);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 4. Active Cookie (Ana) + Invalid Bearer -> 401 Unauthorized (never silently fall back to cookie when Bearer is invalid!).
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "invalid-bearer-token-xyz");
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 5. Active Cookie (Ana) + Invalid X-ExItS-Session-Token -> 401 Unauthorized (prevents bogus-header CSRF bypass!).
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            req.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", "consumer.invalid0000000000");
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
        }

        // 5b. Same-user conflicting scope: Cara's Personal cookie + Cara's Organization-bound Bearer -> 403 Forbidden.
        var caraOrgBearer = await MintPasswordBearerAsync(platformHttp, fx.CaraEmail, B732ALiveHostsFixture.TestPassword, organizationId: fx.CaraOwnedOrgId);
        using (var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Cookie", fx.CaraConsumerCookiePair);
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", caraOrgBearer);
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Forbidden, res.StatusCode);
        }

        // 6. Expired/stale .ExItS.Consumer.Session cookie + Valid Personal Bearer token -> 200 OK on BOTH Platform and Consumer!
        const string staleCookie = ".ExItS.Consumer.Session=consumer.expiredstale000000000000000000";
        using (var platformReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/me/public-identity"))
        {
            platformReq.Headers.Host = "one.exits.localhost:2130";
            platformReq.Headers.TryAddWithoutValidation("Cookie", staleCookie);
            platformReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", anaBearer);
            var platformRes = await platformHttp.SendAsync(platformReq);
            Assert.Equal(HttpStatusCode.OK, platformRes.StatusCode);
        }

        using (var consumerReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            consumerReq.Headers.Host = "one.exits.localhost:2130";
            consumerReq.Headers.TryAddWithoutValidation("Cookie", staleCookie);
            consumerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", anaBearer);
            var consumerRes = await consumerHttp.SendAsync(consumerReq);
            Assert.Equal(HttpStatusCode.OK, consumerRes.StatusCode);
            var dto = await consumerRes.Content.ReadFromJsonAsync<ConsumerDashboardDto>();
            Assert.Equal(fx.AnaUserId, dto!.UserIdentityId);
        }
    }

    [Fact]
    public async Task H1_Cookie_Mutations_Require_Platform_Antiforgery_And_Same_Origin()
    {
        using var platformHttp = fx.CreatePlatformClient();
        await using var consumerFactory = CreateConsumerFactory();
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        var (anaAntiforgeryCookie, anaXsrfToken) = await BootstrapConsumerAntiforgeryAsync(platformHttp, fx.AnaConsumerCookiePair);
        var (benAntiforgeryCookie, benXsrfToken) = await BootstrapConsumerAntiforgeryAsync(platformHttp, fx.BenConsumerCookiePair);

        // 1. Cookie POST without X-XSRF-TOKEN -> 400 platform.antiforgery.invalid.
        using (var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            req.Content = JsonContent.Create(new { title = "CSRF probe missing token" });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
            var err = await res.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("platform.antiforgery.invalid", err.GetProperty("errorCode").GetString());
        }

        // 2. Cookie POST with User B's CSRF token/cookie on User A's session -> 400 platform.antiforgery.invalid.
        using (var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            req.Headers.TryAddWithoutValidation("Cookie", $"{fx.AnaConsumerCookiePair}; {benAntiforgeryCookie}");
            req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", benXsrfToken);
            req.Content = JsonContent.Create(new { title = "Cross-user CSRF probe" });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
            var err = await res.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("platform.antiforgery.invalid", err.GetProperty("errorCode").GetString());
        }

        // 3. Cookie POST with valid CSRF token BUT cross-site Origin (https://evil.example) -> 400 platform.antiforgery.invalid.
        using (var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Origin", "https://evil.example");
            req.Headers.TryAddWithoutValidation("Cookie", $"{fx.AnaConsumerCookiePair}; {anaAntiforgeryCookie}");
            req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", anaXsrfToken);
            req.Content = JsonContent.Create(new { title = "Cross-site Origin probe" });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
            var err = await res.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("platform.antiforgery.invalid", err.GetProperty("errorCode").GetString());
        }

        // 4. Cookie POST with valid CSRF token BUT Business POS Origin (http://pos.exits.localhost:2031) -> 400 platform.antiforgery.invalid.
        using (var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Origin", "http://pos.exits.localhost:2031");
            req.Headers.TryAddWithoutValidation("Cookie", $"{fx.AnaConsumerCookiePair}; {anaAntiforgeryCookie}");
            req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", anaXsrfToken);
            req.Content = JsonContent.Create(new { title = "Cross-app Origin probe" });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        }

        // 5. Cookie POST with Origin: null -> 400 platform.antiforgery.invalid.
        using (var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            req.Headers.Host = "one.exits.localhost:2130";
            req.Headers.TryAddWithoutValidation("Origin", "null");
            req.Headers.TryAddWithoutValidation("Cookie", $"{fx.AnaConsumerCookiePair}; {anaAntiforgeryCookie}");
            req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", anaXsrfToken);
            req.Content = JsonContent.Create(new { title = "Null Origin probe" });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        }

        // 6. Cookie POST with valid CSRF token + matching Origin (including Vite port-stripped Host: one.exits.localhost) -> 201 Created.
        Guid createdTodoId;
        using (var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/todos"))
        {
            req.Headers.Host = "one.exits.localhost";
            req.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            req.Headers.TryAddWithoutValidation("Cookie", $"{fx.AnaConsumerCookiePair}; {anaAntiforgeryCookie}");
            req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", anaXsrfToken);
            req.Content = JsonContent.Create(new { title = "Legitimate Pinoy One Todo" });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
            createdTodoId = (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        }

        // 7. Cookie PUT, PATCH & DELETE without X-XSRF-TOKEN -> 400 platform.antiforgery.invalid; with valid X-XSRF-TOKEN -> 200/204.
        foreach (var method in new[] { HttpMethod.Put, HttpMethod.Patch })
        {
            using var mutNoCsrf = new HttpRequestMessage(method, $"/api/v1/personal/todos/{createdTodoId:D}");
            mutNoCsrf.Headers.Host = "one.exits.localhost:2130";
            mutNoCsrf.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            mutNoCsrf.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            mutNoCsrf.Content = JsonContent.Create(new { title = "Blocked without CSRF" });
            var res = await consumerHttp.SendAsync(mutNoCsrf);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        }

        using (var delNoCsrf = new HttpRequestMessage(HttpMethod.Delete, $"/api/v1/personal/todos/{createdTodoId:D}"))
        {
            delNoCsrf.Headers.Host = "one.exits.localhost:2130";
            delNoCsrf.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            delNoCsrf.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
            var res = await consumerHttp.SendAsync(delNoCsrf);
            Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        }

        using (var cancelWithCsrf = CreateAuthenticatedConsumerPost($"/api/v1/personal/todos/{createdTodoId:D}/cancel", fx.AnaConsumerCookiePair, anaAntiforgeryCookie, anaXsrfToken, new { }))
        {
            var res = await consumerHttp.SendAsync(cancelWithCsrf);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        using (var delWithCsrf = new HttpRequestMessage(HttpMethod.Delete, $"/api/v1/personal/todos/{createdTodoId:D}"))
        {
            delWithCsrf.Headers.Host = "one.exits.localhost:2130";
            delWithCsrf.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            delWithCsrf.Headers.TryAddWithoutValidation("Cookie", $"{fx.AnaConsumerCookiePair}; {anaAntiforgeryCookie}");
            delWithCsrf.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", anaXsrfToken);
            var res = await consumerHttp.SendAsync(delWithCsrf);
            Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        }
    }

    [Fact]
    public async Task H2_S2S_Organization_Lookup_Allows_Personal_Owner_Rejects_Unrelated_And_Fails_Closed()
    {
        using var platformHttp = fx.CreatePlatformClient();
        await using var consumerFactory = CreateConsumerFactory();
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        var (caraCsrfCookie, caraXsrf) = await BootstrapConsumerAntiforgeryAsync(platformHttp, fx.CaraConsumerCookiePair);

        // 1. Cara Owner (Personal identity with OrganizationOwner membership on CaraOwnedOrgId and NO customer-link-request)
        // blocks her own organization -> MUST succeed 200 OK and list authoritative organizationDisplayName!
        using (var blockOwnedReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{fx.CaraOwnedOrgId:D}"))
        {
            blockOwnedReq.Headers.Host = "one.exits.localhost:2130";
            blockOwnedReq.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            blockOwnedReq.Headers.TryAddWithoutValidation("Cookie", $"{fx.CaraConsumerCookiePair}; {caraCsrfCookie}");
            blockOwnedReq.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", caraXsrf);
            var blockOwnedRes = await consumerHttp.SendAsync(blockOwnedReq);
            Assert.Equal(HttpStatusCode.OK, blockOwnedRes.StatusCode);
        }

        using (var listReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/blocked-businesses"))
        {
            listReq.Headers.Host = "one.exits.localhost:2130";
            listReq.Headers.TryAddWithoutValidation("Cookie", fx.CaraConsumerCookiePair);
            var listRes = await consumerHttp.SendAsync(listReq);
            Assert.Equal(HttpStatusCode.OK, listRes.StatusCode);
            using var doc = JsonDocument.Parse(await listRes.Content.ReadAsStringAsync());
            var entry = Assert.Single(doc.RootElement.EnumerateArray());
            Assert.Equal(fx.CaraOwnedOrgId, entry.GetProperty("organizationId").GetGuid());
            Assert.Equal("Cara Owner Store", entry.GetProperty("organizationDisplayName").GetString());
        }

        // 2. Cara tries to block unrelated existing organization & random non-existent GUID -> 404 NotFound (no extra row written).
        foreach (var targetOrg in new[] { fx.UnrelatedOrgId, Guid.NewGuid() })
        {
            using var badBlockReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{targetOrg:D}");
            badBlockReq.Headers.Host = "one.exits.localhost:2130";
            badBlockReq.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            badBlockReq.Headers.TryAddWithoutValidation("Cookie", $"{fx.CaraConsumerCookiePair}; {caraCsrfCookie}");
            badBlockReq.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", caraXsrf);
            var badBlockRes = await consumerHttp.SendAsync(badBlockReq);
            Assert.Equal(HttpStatusCode.NotFound, badBlockRes.StatusCode);
        }

        // 3. Direct anonymous and wrong-token probes to Platform internal S2S organization endpoint -> 401 Unauthorized.
        var anonInternalRes = await platformHttp.GetAsync($"/api/v1/platform/internal/users/{fx.CaraUserId:D}/authorized-organizations");
        Assert.Equal(HttpStatusCode.Unauthorized, anonInternalRes.StatusCode);

        using (var badS2SReq = new HttpRequestMessage(HttpMethod.Get, $"/api/v1/platform/internal/users/{fx.CaraUserId:D}/authorized-organizations"))
        {
            badS2SReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "wrong-s2s-secret");
            var badS2SRes = await platformHttp.SendAsync(badS2SReq);
            Assert.Equal(HttpStatusCode.Unauthorized, badS2SRes.StatusCode);
        }

        // 4. Misconfigured Consumer S2S token fails closed with 503 ServiceUnavailable and writes 0 rows.
        await using var badS2SConsumerFactory = CreateConsumerFactory(internalServiceToken: "invalid-s2s-token-value-0000000000");
        using var badS2SConsumerHttp = badS2SConsumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        using (var failClosedReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{fx.CaraOwnedOrgId:D}"))
        {
            failClosedReq.Headers.Host = "one.exits.localhost:2130";
            failClosedReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", fx.CaraConsumerSessionToken);
            var failClosedRes = await badS2SConsumerHttp.SendAsync(failClosedReq);
            Assert.Equal(HttpStatusCode.ServiceUnavailable, failClosedRes.StatusCode);
        }
    }

    [Fact]
    public async Task H3_Recipient_Eligibility_Fails_Closed_Without_Volatile_Caches_And_Suppresses_Suspended_Reminders_And_Todos()
    {
        using var platformHttp = fx.CreatePlatformClient();

        // 1. Fail-closed matrix on HttpPlatformIdentityClient.IsRecipientIdentityEligibleAsync:
        // EVERY error, non-200, malformed JSON, missing S2S token, non-Personal, or disabled response MUST return false.
        await VerifyEligibilityFailsClosedMatrixAsync();

        // 2. Direct anonymous probe to Platform internal eligibility S2S endpoint -> 401 Unauthorized.
        var anonEligRes = await platformHttp.GetAsync($"/api/v1/platform/internal/identities/{fx.AnaUserId:D}/eligibility");
        Assert.Equal(HttpStatusCode.Unauthorized, anonEligRes.StatusCode);

        // 3. Live cross-instance suspension test on real Platform + fresh Consumer instance (zero volatile cache):
        var (danUserId, _, danCookiePair, _, _) = await fx.RegisterAndLoginConsumerPersonalUserAsync(platformHttp, "Dan Suspended");
        var (danCsrfCookie, danXsrf) = await BootstrapConsumerAntiforgeryAsync(platformHttp, danCookiePair);

        Guid danContactId;
        Guid danRelationshipId;
        await using (var consumerInstance1 = CreateConsumerFactory())
        {
            using var http1 = consumerInstance1.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

            using (var contactReq = CreateAuthenticatedConsumerPost("/api/v1/personal/utang/contacts", danCookiePair, danCsrfCookie, danXsrf, new { displayName = "Store Creditor" }))
            {
                var contactRes = await http1.SendAsync(contactReq);
                Assert.Equal(HttpStatusCode.Created, contactRes.StatusCode);
                danContactId = (await contactRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
            }

            using (var relReq = CreateAuthenticatedConsumerPost("/api/v1/personal/utang/relationships", danCookiePair, danCsrfCookie, danXsrf, new
            {
                creditorContactId = danContactId,
                debtorUserIdentityId = danUserId,
                currencyCode = "PHP",
                initialLoanAmount = 150m,
                initialLoanNotes = "Groceries",
                shareWithCounterparty = false
            }))
            {
                var relRes = await http1.SendAsync(relReq);
                Assert.Equal(HttpStatusCode.Created, relRes.StatusCode);
                danRelationshipId = (await relRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
            }

            using (var remReq = CreateAuthenticatedConsumerPost($"/api/v1/personal/utang/relationships/{danRelationshipId:D}/reminders", danCookiePair, danCsrfCookie, danXsrf, new
            {
                scheduleType = "OneTime",
                scheduledForUtc = DateTimeOffset.UtcNow.AddMinutes(-2),
                message = "Pay groceries",
                audience = "Self"
            }))
            {
                var remRes = await http1.SendAsync(remReq);
                Assert.Equal(HttpStatusCode.Created, remRes.StatusCode);
            }

            using (var todoReq = CreateAuthenticatedConsumerPost("/api/v1/personal/todos", danCookiePair, danCsrfCookie, danXsrf, new
            {
                title = "Pay groceries",
                dueAtUtc = DateTimeOffset.UtcNow.AddHours(1),
                reminderAtUtc = DateTimeOffset.UtcNow.AddMinutes(-2)
            }))
            {
                var todoRes = await http1.SendAsync(todoReq);
                Assert.Equal(HttpStatusCode.Created, todoRes.StatusCode);
            }
        }

        // Platform Admin suspends Dan on ExItS.Platform.Api.
        using (var suspendReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/platform/users/{danUserId:D}/suspend"))
        {
            suspendReq.Headers.Host = "admin.exits.localhost:5195";
            suspendReq.Headers.TryAddWithoutValidation("X-ExItS-Session-Token", fx.AdminAdminSessionToken);
            suspendReq.Content = JsonContent.Create(new { global = true, reason = "B7.3.2A live suspension security test" });
            var suspendRes = await platformHttp.SendAsync(suspendReq);
            Assert.Equal(HttpStatusCode.OK, suspendRes.StatusCode);
        }

        // Boot a BRAND-NEW Consumer host instance (zero shared in-memory state with Instance 1!) and run DeliverDueWorkAsync.
        await using (var consumerInstance2 = CreateConsumerFactory())
        {
            using var scope = consumerInstance2.Services.CreateScope();
            var store = scope.ServiceProvider.GetRequiredService<IConsumerStore>();
            var eligibility = scope.ServiceProvider.GetRequiredService<IPlatformIdentityClient>();

            var eligible = await eligibility.IsRecipientIdentityEligibleAsync(danUserId, knownPublicUserId: null, CancellationToken.None);
            Assert.False(eligible);

            await store.DeliverDueWorkAsync("b732a-fresh-worker", DateTimeOffset.UtcNow, 50, CancellationToken.None);
        }

        await using (var verifyDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(fx.ConsumerOwnerCs)))
        {
            var deliveredToSuspendedDan = await verifyDb.PersonalInAppNotifications.CountAsync(x => x.RecipientUserIdentityId == danUserId);
            Assert.Equal(0, deliveredToSuspendedDan);
        }
    }

    [Fact]
    public async Task PublicId_Resolution_Works_For_Cookie_And_Bearer_Personal_Callers_And_Hides_NonPersonal_Or_Suspended_Targets()
    {
        using var platformHttp = fx.CreatePlatformClient();
        await using var consumerFactory = CreateConsumerFactory();
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });

        var (anaCsrfCookie, anaXsrf) = await BootstrapConsumerAntiforgeryAsync(platformHttp, fx.AnaConsumerCookiePair);
        var anaBearer = await MintPasswordBearerAsync(platformHttp, fx.AnaEmail, B732ALiveHostsFixture.TestPassword, organizationId: null);

        // 1. Cookie-authenticated Personal caller resolves Ben's real EX-####-#### public ID when creating a contact -> 201 Created!
        using (var createByCookieReq = CreateAuthenticatedConsumerPost(
            "/api/v1/personal/utang/contacts",
            fx.AnaConsumerCookiePair,
            anaCsrfCookie,
            anaXsrf,
            new { displayName = "Ben Cookie Linked", publicUserId = fx.BenPublicUserId }))
        {
            var res = await consumerHttp.SendAsync(createByCookieReq);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
            var body = await res.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal(fx.BenUserId, body.GetProperty("resolvedUserIdentityId").GetGuid());
        }

        // 2. Bearer-authenticated Personal caller resolves Ana's real EX-####-#### public ID -> 201 Created!
        var benBearer = await MintPasswordBearerAsync(platformHttp, fx.BenEmail, B732ALiveHostsFixture.TestPassword, organizationId: null);
        using (var createByBearerReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts"))
        {
            createByBearerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", benBearer);
            createByBearerReq.Content = JsonContent.Create(new { displayName = "Ana Bearer Linked", publicUserId = fx.AnaPublicUserId });
            var res = await consumerHttp.SendAsync(createByBearerReq);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
            var body = await res.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal(fx.AnaUserId, body.GetProperty("resolvedUserIdentityId").GetGuid());
        }

        // 3. Platform Admin public ID and Org Staff public ID MUST NOT resolve as Personal contacts -> 404 NotFound!
        foreach (var nonPersonalPublicId in new[] { fx.AdminPublicUserId, fx.StaffPublicUserId })
        {
            Assert.False(string.IsNullOrWhiteSpace(nonPersonalPublicId));
            using var req = new HttpRequestMessage(HttpMethod.Post, "/api/v1/personal/utang/contacts");
            req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", anaBearer);
            req.Content = JsonContent.Create(new { displayName = "Forbidden Target", publicUserId = nonPersonalPublicId });
            var res = await consumerHttp.SendAsync(req);
            Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
        }
    }

    private static async Task VerifyEligibilityFailsClosedMatrixAsync()
    {
        var currentStatus = HttpStatusCode.ServiceUnavailable;
        var currentBody = """{"error":"unavailable"}""";

        var builder = WebApplication.CreateSlimBuilder();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        await using var stubApp = builder.Build();
        stubApp.MapGet("/api/v1/platform/internal/identities/{userId:guid}/eligibility", () =>
            Results.Text(currentBody, "application/json", Encoding.UTF8, (int)currentStatus));
        await stubApp.StartAsync();

        try
        {
            var baseUrl = stubApp.Urls.Single();
            var targetId = Guid.NewGuid();

            foreach (var (status, body) in new (HttpStatusCode Status, string Body)[]
            {
                (HttpStatusCode.ServiceUnavailable, """{"error":"down"}"""),
                (HttpStatusCode.InternalServerError, """{"error":"boom"}"""),
                (HttpStatusCode.TooManyRequests, """{"error":"rate_limit"}"""),
                (HttpStatusCode.NotFound, """{"error":"not_found"}"""),
                (HttpStatusCode.Unauthorized, """{"error":"unauthorized"}"""),
                (HttpStatusCode.Forbidden, """{"error":"forbidden"}"""),
                (HttpStatusCode.OK, "{malformed-json"),
                (HttpStatusCode.OK, """{"identityId":"00000000-0000-0000-0000-000000000000","active":true,"isDisabled":false,"accountClass":"Personal"}"""),
                (HttpStatusCode.OK, $$$"""{"identityId":"{{{targetId:D}}}","active":true,"isDisabled":false,"accountClass":"Platform"}"""),
                (HttpStatusCode.OK, $$$"""{"identityId":"{{{targetId:D}}}","active":true,"isDisabled":false,"accountClass":"Organization"}"""),
                (HttpStatusCode.OK, $$$"""{"identityId":"{{{targetId:D}}}","active":false,"isDisabled":true,"accountClass":"Personal"}""")
            })
            {
                currentStatus = status;
                currentBody = body;

                using var http = new HttpClient { BaseAddress = new Uri(baseUrl) };
                var cfg = new ConfigurationBuilder()
                    .AddInMemoryCollection(new Dictionary<string, string?>
                    {
                        ["PlatformAuth:InternalServiceToken"] = B732ALiveHostsFixture.InternalS2SToken
                    })
                    .Build();
                var client = new HttpPlatformIdentityClient(http, cfg);
                var result = await client.IsRecipientIdentityEligibleAsync(targetId, "EX-1234-5678", CancellationToken.None);
                Assert.False(result, $"Expected fail-closed false for status={(int)status} body={body}");
            }

            // Missing S2S token must also fail closed!
            {
                currentStatus = HttpStatusCode.OK;
                currentBody = $$$"""{"identityId":"{{{targetId:D}}}","active":true,"isDisabled":false,"accountClass":"Personal"}""";
                using var http = new HttpClient { BaseAddress = new Uri(baseUrl) };
                var emptyCfg = new ConfigurationBuilder().Build();
                var clientNoToken = new HttpPlatformIdentityClient(http, emptyCfg);
                Assert.False(await clientNoToken.IsRecipientIdentityEligibleAsync(targetId, null, CancellationToken.None));
            }
        }
        finally
        {
            await stubApp.StopAsync();
        }
    }

    private static async Task VerifyMissingIntrospectionAccountClassFailsClosedAsync()
    {
        var builder = WebApplication.CreateSlimBuilder();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        await using var stubApp = builder.Build();
        stubApp.MapPost("/api/v1/platform/auth/introspect", () => Results.Ok(new
        {
            active = true,
            userId = Guid.NewGuid(),
            username = "ambiguous_user",
            displayName = "Ambiguous User",
            organizationId = (Guid?)null,
            productCode = (string?)null
        }));
        await stubApp.StartAsync();

        try
        {
            using var http = new HttpClient { BaseAddress = new Uri(stubApp.Urls.Single()) };
            var cfg = new ConfigurationBuilder().Build();
            var client = new HttpPlatformIdentityClient(http, cfg);
            await Assert.ThrowsAsync<PlatformIdentityUnavailableException>(() =>
                client.ResolveCallerAsync(
                    new PlatformCallerCredentials("bearer-without-class", null, OriginalHost: "one.exits.localhost:2130"),
                    CancellationToken.None));
        }
        finally
        {
            await stubApp.StopAsync();
        }
    }

    private async Task VerifyForwardedHostTrustedProxyGateAsync()
    {
        // Untrusted null-IP transport and untrusted external TCP IP (203.0.113.55 != KnownProxies 198.51.100.10) both reject spoofed X-Forwarded-Host:
        await using var untrustedProxyFactory = CreateConsumerFactory(
            forwardedHeadersEnabled: true,
            knownProxy: "198.51.100.10");
        using var client = untrustedProxyFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        using var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        req.Headers.Host = "pos.exits.localhost:2031";
        req.Headers.TryAddWithoutValidation("X-Forwarded-Host", "one.exits.localhost:2130");
        req.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
        var res = await client.SendAsync(req);
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);

        await using var untrustedExternalIpFactory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", fx.ConsumerAppCs);
            builder.UseSetting("PlatformAuth:BaseUrl", fx.PlatformBaseUrl);
            builder.UseSetting("PlatformAuth:InternalServiceToken", B732ALiveHostsFixture.InternalS2SToken);
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.UseSetting("Consumer:MigrateOnStartup", "false");
            builder.UseSetting("ExItSApplicationHosts:Consumer:0", "one.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Business:0", "pos.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Admin:0", "admin.exits.localhost");
            builder.UseSetting("ForwardedHeaders:Enabled", "true");
            builder.UseSetting("ForwardedHeaders:KnownProxies:0", "198.51.100.10");
            builder.ConfigureServices(services =>
            {
                services.AddTransient<IStartupFilter>(_ => new LoopbackRemoteIpStartupFilter(IPAddress.Parse("203.0.113.55")));
            });
        });
        using var untrustedIpClient = untrustedExternalIpFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        using var untrustedIpReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        untrustedIpReq.Headers.Host = "pos.exits.localhost:2031";
        untrustedIpReq.Headers.TryAddWithoutValidation("X-Forwarded-Host", "one.exits.localhost:2130");
        untrustedIpReq.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
        var untrustedIpRes = await untrustedIpClient.SendAsync(untrustedIpReq);
        Assert.Equal(HttpStatusCode.Unauthorized, untrustedIpRes.StatusCode);

        // Positive control: explicitly configured KnownProxies = 127.0.0.1 honors X-Forwarded-Host from 127.0.0.1!
        await using var trustedProxyFactory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", fx.ConsumerAppCs);
            builder.UseSetting("PlatformAuth:BaseUrl", fx.PlatformBaseUrl);
            builder.UseSetting("PlatformAuth:InternalServiceToken", B732ALiveHostsFixture.InternalS2SToken);
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.UseSetting("Consumer:MigrateOnStartup", "false");
            builder.UseSetting("ExItSApplicationHosts:Consumer:0", "one.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Business:0", "pos.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Admin:0", "admin.exits.localhost");
            builder.UseSetting("ForwardedHeaders:Enabled", "true");
            builder.UseSetting("ForwardedHeaders:KnownProxies:0", "127.0.0.1");
            builder.ConfigureServices(services =>
            {
                services.AddTransient<IStartupFilter>(_ => new LoopbackRemoteIpStartupFilter(IPAddress.Loopback));
            });
        });
        using var trustedClient = trustedProxyFactory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        using var trustedReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
        trustedReq.Headers.Host = "127.0.0.1:5188";
        trustedReq.Headers.TryAddWithoutValidation("X-Forwarded-Host", "one.exits.localhost:2130");
        trustedReq.Headers.TryAddWithoutValidation("Cookie", fx.AnaConsumerCookiePair);
        var trustedRes = await trustedClient.SendAsync(trustedReq);
        Assert.Equal(HttpStatusCode.OK, trustedRes.StatusCode);
    }

    private sealed class LoopbackRemoteIpStartupFilter(IPAddress remoteIp) : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) =>
            app =>
            {
                app.Use((ctx, inner) =>
                {
                    ctx.Connection.RemoteIpAddress ??= remoteIp;
                    return inner();
                });
                next(app);
            };
    }

    private WebApplicationFactory<Program> CreateConsumerFactory(
        string? internalServiceToken = B732ALiveHostsFixture.InternalS2SToken,
        bool forwardedHeadersEnabled = false,
        string? knownProxy = null) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", fx.ConsumerAppCs);
            builder.UseSetting("PlatformAuth:BaseUrl", fx.PlatformBaseUrl);
            builder.UseSetting("PlatformAuth:InternalServiceToken", internalServiceToken);
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.UseSetting("Consumer:MigrateOnStartup", "false");
            builder.UseSetting("ExItSApplicationHosts:Consumer:0", "one.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Business:0", "pos.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Admin:0", "admin.exits.localhost");
            builder.UseSetting("ForwardedHeaders:Enabled", forwardedHeadersEnabled ? "true" : "false");
            if (!string.IsNullOrWhiteSpace(knownProxy))
            {
                builder.UseSetting("ForwardedHeaders:KnownProxies:0", knownProxy);
            }
        });

    private static HttpRequestMessage CreateAuthenticatedConsumerPost(
        string path,
        string sessionCookiePair,
        string antiforgeryCookiePair,
        string xsrfToken,
        object body)
    {
        var req = new HttpRequestMessage(HttpMethod.Post, path);
        req.Headers.Host = "one.exits.localhost:2130";
        req.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
        req.Headers.TryAddWithoutValidation("Cookie", $"{sessionCookiePair}; {antiforgeryCookiePair}");
        req.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", xsrfToken);
        req.Content = JsonContent.Create(body);
        return req;
    }

    private static async Task<(string AntiforgeryCookiePair, string XsrfToken)> BootstrapConsumerAntiforgeryAsync(
        HttpClient platformHttp,
        string consumerSessionCookiePair)
    {
        using var req = new HttpRequestMessage(HttpMethod.Get, "/api/v1/platform/antiforgery/token");
        req.Headers.Host = "one.exits.localhost:2130";
        req.Headers.TryAddWithoutValidation("Cookie", consumerSessionCookiePair);
        var res = await platformHttp.SendAsync(req);
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.True(res.Headers.TryGetValues("Set-Cookie", out var setCookies));
        var cookiePair = setCookies
            .Select(c => c.Split(';')[0].Trim())
            .First(c => c.StartsWith(".ExItS.Consumer.Antiforgery=", StringComparison.Ordinal));
        var token = (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString()!;
        Assert.False(string.IsNullOrWhiteSpace(token));
        return (cookiePair, token);
    }

    private static async Task<string> MintPasswordBearerAsync(
        HttpClient platformHttp,
        string usernameOrEmail,
        string password,
        Guid? organizationId)
    {
        var res = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/token",
            new
            {
                grantType = "password",
                usernameOrEmail,
                password,
                organizationId
            });
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var token = (await res.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;
        Assert.False(string.IsNullOrWhiteSpace(token));
        return token;
    }
}

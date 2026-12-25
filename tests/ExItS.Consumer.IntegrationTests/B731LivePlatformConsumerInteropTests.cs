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
using Microsoft.Extensions.Configuration;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

/// <summary>
/// Live cross-process verification between the real <c>ExItS.Platform.Api</c> process (backed by a
/// disposable <c>postgres:18</c> Platform database) and <c>ExItS.Consumer.Api</c> (backed by a
/// separate disposable <c>postgres:18</c> Consumer database using its real <c>HttpPlatformIdentityClient</c>).
/// Proves Finding H1 &amp; H2 closure against unmocked Platform endpoints.
/// </summary>
public sealed class B731LivePlatformConsumerInteropTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _platformContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_platform_interop")
        .Build();

    private readonly PostgreSqlContainer _consumerContainer = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    private Process? _platformProcess;
    private string _platformBaseUrl = string.Empty;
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

        await StartRealPlatformApiAsync(_platformContainer.GetConnectionString());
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
                // Best effort cleanup
            }
        }

        _platformProcess?.Dispose();
        await Task.WhenAll(
            _platformContainer.DisposeAsync().AsTask(),
            _consumerContainer.DisposeAsync().AsTask());
    }

    [Fact]
    public async Task Real_platform_api_sessions_cookies_account_scopes_and_organization_blocks_work_end_to_end()
    {
        using var platformHttp = new HttpClient(new HttpClientHandler { UseCookies = false })
        {
            BaseAddress = new Uri(_platformBaseUrl)
        };

        const string s2sToken = "b732a-live-s2s-secret-token-0123456789abcdef";

        await using var consumerFactory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Development");
            builder.UseSetting("ConnectionStrings:ConsumerDatabase", _consumerAppCs);
            builder.UseSetting("PlatformAuth:BaseUrl", _platformBaseUrl);
            builder.UseSetting("PlatformAuth:InternalServiceToken", s2sToken);
            builder.UseSetting("ConsumerWorkers:Enabled", "false");
            builder.UseSetting("ExItSApplicationHosts:Consumer:0", "one.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Business:0", "pos.exits.localhost");
            builder.UseSetting("ExItSApplicationHosts:Admin:0", "admin.exits.localhost");
        });
        using var consumerHttp = consumerFactory.CreateClient(new WebApplicationFactoryClientOptions
        {
            HandleCookies = false
        });

        // 1. Register & activate a real Personal account on real Platform API, then log in ON Consumer host
        // (`one.exits.localhost`) so Platform issues a real `.ExItS.Consumer.Session` browser cookie!
        var personalEmail = $"b731person{Guid.NewGuid():N}"[..22] + "@example.com";
        const string password = "Correct-Horse-9!";

        var regRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/register",
            new { displayName = "Live Personal User", email = personalEmail });
        regRes.EnsureSuccessStatusCode();
        var debugToken = (await regRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("debugToken").GetString()!;

        var actRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/activate-account",
            new { token = debugToken, password });
        actRes.EnsureSuccessStatusCode();

        using var loginOnConsumerHost = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/login");
        loginOnConsumerHost.Headers.Host = "one.exits.localhost:2130";
        loginOnConsumerHost.Content = JsonContent.Create(new { usernameOrEmail = personalEmail, password });
        var loginRes = await platformHttp.SendAsync(loginOnConsumerHost);
        Assert.Equal(HttpStatusCode.OK, loginRes.StatusCode);

        var loginBody = await loginRes.Content.ReadFromJsonAsync<JsonElement>();
        var personalUserId = loginBody.GetProperty("userId").GetGuid();
        var consumerSessionToken = loginBody.GetProperty("sessionToken").GetString()!;
        Assert.True(loginRes.Headers.TryGetValues("Set-Cookie", out var setCookies));
        var consumerCookiePair = setCookies
            .Select(c => c.Split(';')[0].Trim())
            .First(c => c.StartsWith(".ExItS.Consumer.Session=", StringComparison.Ordinal));

        // 2. Call Consumer API using ONLY the real `.ExItS.Consumer.Session` cookie (no Bearer token, no header token!)
        using (var dashCookieReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            dashCookieReq.Headers.Host = "one.exits.localhost:2130";
            dashCookieReq.Headers.TryAddWithoutValidation("Cookie", consumerCookiePair);
            var dashRes = await consumerHttp.SendAsync(dashCookieReq);
            Assert.Equal(HttpStatusCode.OK, dashRes.StatusCode);
            var dashDto = await dashRes.Content.ReadFromJsonAsync<ConsumerDashboardDto>();
            Assert.Equal(personalUserId, dashDto!.UserIdentityId);
            Assert.True(dashDto.UtangAvailable);
        }

        // 3. Call Consumer API using `X-ExItS-Session-Token` header on `one.exits.localhost` -> 200 OK
        using (var profileHeaderReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/profile"))
        {
            profileHeaderReq.Headers.Host = "one.exits.localhost:2130";
            profileHeaderReq.Headers.Add("X-ExItS-Session-Token", consumerSessionToken);
            var profRes = await consumerHttp.SendAsync(profileHeaderReq);
            Assert.Equal(HttpStatusCode.OK, profRes.StatusCode);
            var profDto = await profRes.Content.ReadFromJsonAsync<ConsumerProfileDto>();
            Assert.Equal(personalEmail, profDto!.Email);
            Assert.False(string.IsNullOrWhiteSpace(profDto.PublicUserId));
        }

        // 4. Create a real Platform Staff user and real Organization + Organization Staff user on Platform API;
        // verify Consumer API rejects BOTH Platform Staff and Organization Staff with 403 Forbidden!
        var staffUsername = $"plat{Guid.NewGuid():N}"[..16];
        var createPlatStaff = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/users",
            new
            {
                username = staffUsername,
                firstName = "Plat",
                lastName = "Admin",
                displayName = "Plat Admin",
                email = $"{staffUsername}@example.com",
                platformRole = "PlatformAdministrator"
            });
        createPlatStaff.EnsureSuccessStatusCode();
        var platStaffId = (await createPlatStaff.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();
        (await platformHttp.PutAsJsonAsync(
            $"/api/v1/platform/users/{platStaffId}/credentials/password",
            new { password })).EnsureSuccessStatusCode();

        var platLoginRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/login",
            new { usernameOrEmail = staffUsername, password });
        platLoginRes.EnsureSuccessStatusCode();
        var platSessionToken = (await platLoginRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("sessionToken").GetString()!;

        using (var platDashReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            platDashReq.Headers.Add("X-ExItS-Session-Token", platSessionToken);
            var platDashRes = await consumerHttp.SendAsync(platDashReq);
            Assert.Equal(HttpStatusCode.Forbidden, platDashRes.StatusCode);
        }

        // Create a real Organization on Platform API (unauthorized to our Personal user) + Org Staff user via invite
        using var createOrgReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/organizations");
        createOrgReq.Headers.Add("X-ExItS-Session-Token", platSessionToken);
        createOrgReq.Content = JsonContent.Create(new
        {
            displayName = "Unrelated Corp",
            slug = $"unrel-{Guid.NewGuid():N}"[..18]
        });
        var createOrgRes = await platformHttp.SendAsync(createOrgReq);
        createOrgRes.EnsureSuccessStatusCode();
        var unrelatedOrgId = (await createOrgRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetGuid();

        using var invOrgStaffReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/platform/organizations/{unrelatedOrgId}/invitations");
        invOrgStaffReq.Headers.Add("X-ExItS-Session-Token", platSessionToken);
        invOrgStaffReq.Content = JsonContent.Create(new
        {
            email = $"staff{Guid.NewGuid():N}"[..16] + "@example.com",
            role = "OrganizationMember",
            requireEmailVerification = false
        });
        var invOrgRes = await platformHttp.SendAsync(invOrgStaffReq);
        invOrgRes.EnsureSuccessStatusCode();
        var staffAcceptToken = (await invOrgRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("acceptToken").GetString()!;

        var acceptStaffRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/invitations/accept",
            new { token = staffAcceptToken, password });
        acceptStaffRes.EnsureSuccessStatusCode();
        var staffLogin = (await acceptStaffRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("staffLogin").GetString()!;

        var orgStaffLoginRes = await platformHttp.PostAsJsonAsync(
            "/api/v1/platform/auth/login",
            new { usernameOrEmail = staffLogin, password });
        orgStaffLoginRes.EnsureSuccessStatusCode();
        var orgStaffBody = await orgStaffLoginRes.Content.ReadFromJsonAsync<JsonElement>();
        var orgStaffSessionToken = orgStaffBody.GetProperty("sessionToken").GetString()!;

        // Org staff session -> 403 Forbidden on Consumer API
        using (var orgStaffDashReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard"))
        {
            orgStaffDashReq.Headers.Add("X-ExItS-Session-Token", orgStaffSessionToken);
            var orgStaffDashRes = await consumerHttp.SendAsync(orgStaffDashReq);
            Assert.Equal(HttpStatusCode.Forbidden, orgStaffDashRes.StatusCode);
        }

        // Mint a real Bearer access token for Org staff via Platform POST /api/v1/platform/auth/token -> 403 Forbidden on Consumer API!
        using (var mintStaffTokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token"))
        {
            mintStaffTokenReq.Headers.Add("X-ExItS-Session-Token", orgStaffSessionToken);
            mintStaffTokenReq.Content = JsonContent.Create(new { grantType = "session", organizationId = unrelatedOrgId });
            var mintRes = await platformHttp.SendAsync(mintStaffTokenReq);
            Assert.Equal(HttpStatusCode.OK, mintRes.StatusCode);

            var accessToken = (await mintRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;
            Assert.False(string.IsNullOrWhiteSpace(accessToken));

            using var bearerOrgReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
            bearerOrgReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            var bearerOrgRes = await consumerHttp.SendAsync(bearerOrgReq);
            Assert.Equal(HttpStatusCode.Forbidden, bearerOrgRes.StatusCode);
        }

        // Also mint an unbound Bearer access token for PlatformAdministrator via POST /api/v1/platform/auth/token -> 403 Forbidden on Consumer API!
        using (var mintAdminTokenReq = new HttpRequestMessage(HttpMethod.Post, "/api/v1/platform/auth/token"))
        {
            mintAdminTokenReq.Content = JsonContent.Create(new
            {
                grantType = "password",
                usernameOrEmail = staffUsername,
                password,
                organizationId = (Guid?)null
            });
            var mintAdminRes = await platformHttp.SendAsync(mintAdminTokenReq);
            Assert.Equal(HttpStatusCode.OK, mintAdminRes.StatusCode);

            var adminBearer = (await mintAdminRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("accessToken").GetString()!;
            Assert.False(string.IsNullOrWhiteSpace(adminBearer));

            using var adminBearerReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/personal/dashboard");
            adminBearerReq.Headers.Authorization = new AuthenticationHeaderValue("Bearer", adminBearer);
            var adminBearerRes = await consumerHttp.SendAsync(adminBearerReq);
            Assert.Equal(HttpStatusCode.Forbidden, adminBearerRes.StatusCode);
        }

        // Bootstrap real Consumer antiforgery cookie + X-XSRF-TOKEN from Platform for cookie-authenticated POST mutations
        string antiforgeryCookiePair;
        string xsrfToken;
        using (var csrfReq = new HttpRequestMessage(HttpMethod.Get, "/api/v1/platform/antiforgery/token"))
        {
            csrfReq.Headers.Host = "one.exits.localhost:2130";
            csrfReq.Headers.TryAddWithoutValidation("Cookie", consumerCookiePair);
            var csrfRes = await platformHttp.SendAsync(csrfReq);
            Assert.Equal(HttpStatusCode.OK, csrfRes.StatusCode);
            Assert.True(csrfRes.Headers.TryGetValues("Set-Cookie", out var csrfCookies));
            antiforgeryCookiePair = csrfCookies
                .Select(c => c.Split(';')[0].Trim())
                .First(c => c.StartsWith(".ExItS.Consumer.Antiforgery=", StringComparison.Ordinal));
            xsrfToken = (await csrfRes.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString()!;
            Assert.False(string.IsNullOrWhiteSpace(xsrfToken));
        }

        // 5. Finding H2 against REAL Platform API:
        // Personal user tries to block random non-existent org Guid -> 404 NotFound (zero rows in Consumer DB!)
        // Personal user tries to block `unrelatedOrgId` (exists on Platform, but Personal user has NO relationship/membership) -> 404 NotFound (zero rows!)
        var randomOrgId = Guid.NewGuid();
        foreach (var forbiddenTarget in new[] { randomOrgId, unrelatedOrgId })
        {
            using var blockReq = new HttpRequestMessage(HttpMethod.Post, $"/api/v1/personal/blocked-businesses/{forbiddenTarget}");
            blockReq.Headers.Host = "one.exits.localhost:2130";
            blockReq.Headers.TryAddWithoutValidation("Origin", "http://one.exits.localhost:2130");
            blockReq.Headers.TryAddWithoutValidation("Cookie", $"{consumerCookiePair}; {antiforgeryCookiePair}");
            blockReq.Headers.TryAddWithoutValidation("X-XSRF-TOKEN", xsrfToken);
            var blockRes = await consumerHttp.SendAsync(blockReq);
            Assert.Equal(HttpStatusCode.NotFound, blockRes.StatusCode);
        }

        await using (var verifyDb = new ConsumerDbContext(ConsumerPersistence.CreateOptions(_consumerOwnerCs)))
        {
            Assert.Equal(0, await verifyDb.PersonalOrganizationConnectionBlocks.CountAsync());
        }
    }

    private async Task StartRealPlatformApiAsync(string platformCs)
    {
        var repoRoot = FindRepoRoot();
        var port = GetFreeLoopbackPort();
        _platformBaseUrl = $"http://127.0.0.1:{port}";

        // Apply Platform migrations via dotnet ef or Platform.IntegrationTests assembly?
        // Let's apply migrations cleanly by invoking Platform's own compiled DbContext from its bin directory!
        var configuration = typeof(B731LivePlatformConsumerInteropTests).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyConfigurationAttribute), false)
            .OfType<System.Reflection.AssemblyConfigurationAttribute>()
            .FirstOrDefault()?.Configuration ?? "Release";

        var platformApiCsproj = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "ExItS.Platform.Api.csproj");
        var platformApiDll = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0", "ExItS.Platform.Api.dll");
        if (!File.Exists(platformApiDll))
        {
            RunProcessOrThrow("dotnet", ["build", platformApiCsproj, "-c", configuration], repoRoot);
        }

        // Apply Platform EF Core migrations onto the disposable PostgreSQL 18 container via AssemblyLoadContext with dependency resolution
        var platformBinDir = Path.Combine(repoRoot, "src", "Platform", "ExItS.Platform.Api", "bin", configuration, "net10.0");
        var infraDll = Path.Combine(platformBinDir, "ExItS.Platform.Infrastructure.dll");
        var loadContext = new System.Runtime.Loader.AssemblyLoadContext("PlatformMigrationLoader", isCollectible: false);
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
        psi.ArgumentList.Add(_platformBaseUrl);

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
        psi.Environment["PlatformAuth__InternalServiceToken"] = "b732a-live-s2s-secret-token-0123456789abcdef";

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
                var res = await probe.GetAsync($"{_platformBaseUrl}/health");
                if (res.IsSuccessStatusCode)
                {
                    return;
                }
            }
            catch
            {
                // Still starting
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

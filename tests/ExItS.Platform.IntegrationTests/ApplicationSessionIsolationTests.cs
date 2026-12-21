using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Domain.Authorization;
using ExItS.Platform.IntegrationTests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;

namespace ExItS.Platform.IntegrationTests;

/// <summary>
/// Stage B3 / A2-D10: Consumer, Business and Platform Admin hold independent sessions on distinct hosts.
/// Uses synthetic identities on the disposable Testcontainers database and isolated *.localhost hosts.
/// </summary>
[Collection(PostgreSqlCollection.Name)]
public sealed class ApplicationSessionIsolationTests(PostgreSqlFixture fixture) : IAsyncLifetime
{
    private const string ConsumerHost = "consumer.exits-b3.localhost";
    private const string BusinessHost = "business.exits-b3.localhost";
    private const string AdminHost = "admin.exits-b3.localhost";
    private const string ConsumerCookie = ".ExItS.Consumer.Session";
    private const string BusinessCookie = ".ExItS.Business.Session";
    private const string AdminCookie = ".ExItS.Admin.Session";
    private const string LegacyCookie = ".ExItS.Platform.Auth";
    private const string BusinessAntiforgeryCookie = ".ExItS.Business.Antiforgery";

    private IsolatedApplicationsApiFactory _factory = null!;
    private HttpClient _setup = null!;

    public Task InitializeAsync()
    {
        _factory = new IsolatedApplicationsApiFactory(fixture.ConnectionString);
        _setup = _factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        return Task.CompletedTask;
    }

    public Task DisposeAsync()
    {
        _setup.Dispose();
        _factory.Dispose();
        return Task.CompletedTask;
    }

    private HttpClient Browser(string host) =>
        _factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri($"http://{host}"),
            HandleCookies = false,
            AllowAutoRedirect = false
        });

    private static async Task<(HttpResponseMessage Response, JsonElement Body)> LoginAsync(
        HttpClient client,
        string login,
        string password)
    {
        var response = await client.PostAsJsonAsync(
            "/api/v1/platform/auth/login",
            new { usernameOrEmail = login, password });
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        return (response, body);
    }

    private static string? SetCookieValue(HttpResponseMessage response, string name)
    {
        if (!response.Headers.TryGetValues("Set-Cookie", out var values))
        {
            return null;
        }

        var header = values.FirstOrDefault(v => v.StartsWith(name + "=", StringComparison.Ordinal));
        return header?[(name.Length + 1)..].Split(';')[0];
    }

    private static IReadOnlyList<string> SetCookieHeaders(HttpResponseMessage response) =>
        response.Headers.TryGetValues("Set-Cookie", out var values) ? values.ToList() : [];

    private static HttpRequestMessage WithCookies(HttpMethod method, string url, params (string Name, string Value)[] cookies)
    {
        var request = new HttpRequestMessage(method, url);
        request.Headers.Add("Cookie", string.Join("; ", cookies.Select(c => $"{c.Name}={c.Value}")));
        return request;
    }

    private static HttpRequestMessage WithHeaderToken(HttpMethod method, string url, string token)
    {
        var request = new HttpRequestMessage(method, url);
        request.Headers.Add("X-ExItS-Session-Token", token);
        return request;
    }

    private async Task<(string Login, string Password)> SeedPersonalAsync(string prefix)
    {
        var (_, email, password) = await PlatformIntegrationTestUsers.RegisterPersonalWithPasswordAsync(_setup, prefix);
        return (email, password);
    }

    private async Task<(string Login, string Password, Guid OrganizationId)> SeedStaffAsync(string prefix)
    {
        var (_, _, staffLogin, password, organizationId) =
            await PlatformIntegrationTestUsers.SeedOrgMemberViaInvitationAsync(_setup, _setup, prefix);
        return (staffLogin, password, organizationId);
    }

    private async Task<(string Login, string Password)> SeedPlatformAdministratorAsync(string prefix)
    {
        var (userId, username, password) =
            await PlatformIntegrationTestUsers.CreatePlatformStaffWithPasswordAsync(_setup, prefix);
        var assign = await _setup.PostAsJsonAsync(
            "/api/v1/platform/authorization/assignments",
            new { platformUserId = userId, role = nameof(PlatformSystemRole.PlatformAdministrator) });
        Assert.Equal(HttpStatusCode.Created, assign.StatusCode);
        return (username, password);
    }

    [Fact]
    public async Task Consumer_business_and_admin_sessions_coexist_with_host_only_application_cookies()
    {
        var personal = await SeedPersonalAsync("b3co");
        var staff = await SeedStaffAsync("b3cs");
        var administrator = await SeedPlatformAdministratorAsync("b3ca");
        using var consumer = Browser(ConsumerHost);
        using var business = Browser(BusinessHost);
        using var admin = Browser(AdminHost);

        var (consumerLogin, consumerBody) = await LoginAsync(consumer, personal.Login, personal.Password);
        var (businessLogin, businessBody) = await LoginAsync(business, staff.Login, staff.Password);
        var (adminLogin, adminBody) = await LoginAsync(admin, administrator.Login, administrator.Password);
        Assert.Equal(HttpStatusCode.OK, consumerLogin.StatusCode);
        Assert.Equal(HttpStatusCode.OK, businessLogin.StatusCode);
        Assert.Equal(HttpStatusCode.OK, adminLogin.StatusCode);
        Assert.Equal("Personal", consumerBody.GetProperty("accountClass").GetString());
        Assert.Equal("Organization", businessBody.GetProperty("accountClass").GetString());
        Assert.Equal("Platform", adminBody.GetProperty("accountClass").GetString());

        var consumerToken = SetCookieValue(consumerLogin, ConsumerCookie);
        var businessToken = SetCookieValue(businessLogin, BusinessCookie);
        var adminToken = SetCookieValue(adminLogin, AdminCookie);
        Assert.StartsWith("consumer.", consumerToken);
        Assert.StartsWith("business.", businessToken);
        Assert.StartsWith("admin.", adminToken);
        foreach (var header in SetCookieHeaders(consumerLogin)
                     .Concat(SetCookieHeaders(businessLogin))
                     .Concat(SetCookieHeaders(adminLogin)))
        {
            Assert.DoesNotContain("domain=", header, StringComparison.OrdinalIgnoreCase);
            Assert.False(header.StartsWith(LegacyCookie + "=", StringComparison.Ordinal), "Isolated hosts never write the legacy cookie.");
        }

        using (var me = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (ConsumerCookie, consumerToken!)))
        {
            Assert.Equal(HttpStatusCode.OK, (await consumer.SendAsync(me)).StatusCode);
        }

        using (var me = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (BusinessCookie, businessToken!)))
        {
            Assert.Equal(HttpStatusCode.OK, (await business.SendAsync(me)).StatusCode);
        }

        using (var users = WithCookies(HttpMethod.Get, "/api/v1/platform/users?page=1&pageSize=5", (AdminCookie, adminToken!)))
        {
            Assert.Equal(HttpStatusCode.OK, (await admin.SendAsync(users)).StatusCode);
        }
    }

    [Fact]
    public async Task Sessions_are_rejected_on_every_other_application_host_by_cookie_header_or_legacy_name()
    {
        var personal = await SeedPersonalAsync("b3x");
        using var consumer = Browser(ConsumerHost);
        using var business = Browser(BusinessHost);
        using var admin = Browser(AdminHost);
        var (login, _) = await LoginAsync(consumer, personal.Login, personal.Password);
        var consumerToken = SetCookieValue(login, ConsumerCookie)!;

        foreach (var (client, ownCookie) in new[] { (business, BusinessCookie), (admin, AdminCookie) })
        {
            // Renamed into the target application's cookie, presented under the source name, as a header,
            // or under the legacy name: the session stays bound to Consumer and is never adopted.
            using var renamed = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (ownCookie, consumerToken));
            using var sourceName = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (ConsumerCookie, consumerToken));
            using var legacyName = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (LegacyCookie, consumerToken));
            using var header = WithHeaderToken(HttpMethod.Get, "/api/v1/platform/auth/me", consumerToken);
            foreach (var request in new[] { renamed, sourceName, legacyName, header })
            {
                var response = await client.SendAsync(request);
                Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
                Assert.DoesNotContain(SetCookieHeaders(response), h => h.Contains("Session=", StringComparison.Ordinal));
            }
        }

        // Token exchange from another application's session is refused.
        using var exchange = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/token", consumerToken);
        exchange.Content = JsonContent.Create(new { grantType = "session" });
        var exchanged = await business.SendAsync(exchange);
        Assert.Equal(HttpStatusCode.Unauthorized, exchanged.StatusCode);
    }

    [Fact]
    public async Task Legacy_session_is_not_accepted_on_isolated_hosts_and_isolated_cookie_is_not_adopted_by_legacy_host()
    {
        var personal = await SeedPersonalAsync("b3l");
        using var legacy = Browser("localhost");
        using var consumer = Browser(ConsumerHost);

        var (legacyLogin, legacyBody) = await LoginAsync(legacy, personal.Login, personal.Password);
        Assert.Equal(HttpStatusCode.OK, legacyLogin.StatusCode);
        var legacyToken = SetCookieValue(legacyLogin, LegacyCookie);
        Assert.False(string.IsNullOrWhiteSpace(legacyToken));
        Assert.DoesNotContain('.', legacyToken);
        Assert.Equal(legacyToken, legacyBody.GetProperty("sessionToken").GetString());

        using (var onConsumer = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (ConsumerCookie, legacyToken!)))
        {
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumer.SendAsync(onConsumer)).StatusCode);
        }

        var (consumerLogin, _) = await LoginAsync(consumer, personal.Login, personal.Password);
        var consumerToken = SetCookieValue(consumerLogin, ConsumerCookie)!;
        using var adopt = WithHeaderToken(HttpMethod.Get, "/api/v1/platform/auth/me", consumerToken);
        var adopted = await legacy.SendAsync(adopt);
        Assert.Equal(HttpStatusCode.OK, adopted.StatusCode);
        Assert.Null(SetCookieValue(adopted, LegacyCookie));
    }

    [Fact]
    public async Task Logout_is_independent_per_application_and_renewal_keeps_each_session()
    {
        var personal = await SeedPersonalAsync("b3o");
        using var consumer = Browser(ConsumerHost);
        using var business = Browser(BusinessHost);
        var (consumerLogin, _) = await LoginAsync(consumer, personal.Login, personal.Password);
        var (businessLogin, _) = await LoginAsync(business, personal.Login, personal.Password);
        var consumerToken = SetCookieValue(consumerLogin, ConsumerCookie)!;
        var businessToken = SetCookieValue(businessLogin, BusinessCookie)!;

        for (var i = 0; i < 2; i++)
        {
            using var renew = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (BusinessCookie, businessToken));
            var renewed = await business.SendAsync(renew);
            Assert.Equal(HttpStatusCode.OK, renewed.StatusCode);
            var info = await renewed.Content.ReadFromJsonAsync<JsonElement>();
            Assert.True(info.GetProperty("expiresAtUtc").GetDateTimeOffset() > DateTimeOffset.UtcNow);
        }

        using (var logout = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/logout", consumerToken))
        {
            var response = await consumer.SendAsync(logout);
            Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
            Assert.Contains(SetCookieHeaders(response), h => h.StartsWith(ConsumerCookie + "=;", StringComparison.Ordinal));
        }

        using (var consumerMe = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (ConsumerCookie, consumerToken)))
        {
            Assert.Equal(HttpStatusCode.Unauthorized, (await consumer.SendAsync(consumerMe)).StatusCode);
        }

        using (var businessMe = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (BusinessCookie, businessToken)))
        {
            Assert.Equal(HttpStatusCode.OK, (await business.SendAsync(businessMe)).StatusCode);
        }

        // A Consumer-host logout cannot revoke a Business session presented to it.
        using (var foreignLogout = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/logout", businessToken))
        {
            Assert.Equal(HttpStatusCode.NoContent, (await consumer.SendAsync(foreignLogout)).StatusCode);
        }

        using (var stillActive = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (BusinessCookie, businessToken)))
        {
            Assert.Equal(HttpStatusCode.OK, (await business.SendAsync(stillActive)).StatusCode);
        }
    }

    [Fact]
    public async Task Cookie_mutations_require_the_application_antiforgery_token()
    {
        var personal = await SeedPersonalAsync("b3f");
        using var consumer = Browser(ConsumerHost);
        using var business = Browser(BusinessHost);
        var (businessLogin, _) = await LoginAsync(business, personal.Login, personal.Password);
        var businessToken = SetCookieValue(businessLogin, BusinessCookie)!;
        var (consumerLogin, _) = await LoginAsync(consumer, personal.Login, personal.Password);
        var consumerToken = SetCookieValue(consumerLogin, ConsumerCookie)!;

        using (var missing = WithCookies(HttpMethod.Post, "/api/v1/platform/auth/logout", (BusinessCookie, businessToken)))
        {
            var response = await business.SendAsync(missing);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            Assert.Equal("platform.antiforgery.invalid", body.GetProperty("errorCode").GetString());
        }

        // Antiforgery issued to the Consumer application cannot authorize a Business mutation.
        using var consumerTokenRequest = WithCookies(HttpMethod.Get, "/api/v1/platform/antiforgery/token", (ConsumerCookie, consumerToken));
        var consumerAntiforgery = await consumer.SendAsync(consumerTokenRequest);
        var consumerAfCookie = SetCookieValue(consumerAntiforgery, ".ExItS.Consumer.Antiforgery")!;
        var consumerAfToken = (await consumerAntiforgery.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString()!;
        using (var crossed = WithCookies(
                   HttpMethod.Post,
                   "/api/v1/platform/auth/logout",
                   (BusinessCookie, businessToken),
                   (".ExItS.Consumer.Antiforgery", consumerAfCookie)))
        {
            crossed.Headers.Add("X-XSRF-TOKEN", consumerAfToken);
            Assert.Equal(HttpStatusCode.BadRequest, (await business.SendAsync(crossed)).StatusCode);
        }

        using var tokenRequest = WithCookies(HttpMethod.Get, "/api/v1/platform/antiforgery/token", (BusinessCookie, businessToken));
        var antiforgery = await business.SendAsync(tokenRequest);
        Assert.Equal(HttpStatusCode.OK, antiforgery.StatusCode);
        var afCookie = SetCookieValue(antiforgery, BusinessAntiforgeryCookie);
        Assert.False(string.IsNullOrWhiteSpace(afCookie));
        Assert.Null(SetCookieValue(antiforgery, ".ExItS.Platform.Antiforgery"));
        var afToken = (await antiforgery.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("token").GetString()!;

        using var valid = WithCookies(
            HttpMethod.Post,
            "/api/v1/platform/auth/logout",
            (BusinessCookie, businessToken),
            (BusinessAntiforgeryCookie, afCookie!));
        valid.Headers.Add("X-XSRF-TOKEN", afToken);
        Assert.Equal(HttpStatusCode.NoContent, (await business.SendAsync(valid)).StatusCode);
    }

    [Fact]
    public async Task Application_bound_profiles_govern_login_and_platform_authority()
    {
        var staff = await SeedStaffAsync("b3p");
        var administrator = await SeedPlatformAdministratorAsync("b3pa");
        using var consumer = Browser(ConsumerHost);
        using var admin = Browser(AdminHost);
        using var legacy = Browser("localhost");

        // Organization-scoped staff have no Personal profile, so they cannot hold a Consumer session.
        var (staffOnConsumer, staffBody) = await LoginAsync(consumer, staff.Login, staff.Password);
        Assert.NotEqual(HttpStatusCode.OK, staffOnConsumer.StatusCode);
        Assert.Equal(ApplicationErrorCodes.AccountProfileNotAvailable, staffBody.GetProperty("errorCode").GetString());
        Assert.Null(SetCookieValue(staffOnConsumer, ConsumerCookie));

        // Platform staff cannot hold a Consumer session either; their Admin session keeps Platform authority,
        // including when presented to the legacy compatibility host (authority follows the session binding).
        var (adminOnConsumer, _) = await LoginAsync(consumer, administrator.Login, administrator.Password);
        Assert.NotEqual(HttpStatusCode.OK, adminOnConsumer.StatusCode);
        var (adminLogin, _) = await LoginAsync(admin, administrator.Login, administrator.Password);
        var adminToken = SetCookieValue(adminLogin, AdminCookie)!;
        using var users = WithHeaderToken(HttpMethod.Get, "/api/v1/platform/users?page=1&pageSize=5", adminToken);
        Assert.Equal(HttpStatusCode.OK, (await legacy.SendAsync(users)).StatusCode);
    }

    [Fact]
    public async Task Business_session_cannot_be_handed_to_consumer_and_handoff_mints_a_target_bound_session()
    {
        var staff = await SeedStaffAsync("b3h");
        using var business = Browser(BusinessHost);
        using var consumer = Browser(ConsumerHost);
        var (login, _) = await LoginAsync(business, staff.Login, staff.Password);
        var businessToken = SetCookieValue(login, BusinessCookie)!;

        async Task<string> CreateTicketAsync()
        {
            using var create = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/web-handoff", businessToken);
            create.Content = JsonContent.Create(new { targetApp = "organization", organizationId = staff.OrganizationId });
            var created = await business.SendAsync(create);
            Assert.Equal(HttpStatusCode.OK, created.StatusCode);
            return (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("ticket").GetString()!;
        }

        // A ticket for the Business application cannot be redeemed by the Consumer host.
        var stolen = await CreateTicketAsync();
        var refused = await consumer.PostAsJsonAsync("/api/v1/platform/auth/web-handoff/redeem", new { ticket = stolen });
        Assert.NotEqual(HttpStatusCode.OK, refused.StatusCode);
        Assert.Equal(
            ApplicationErrorCodes.WebHandoffUnauthorized,
            (await refused.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errorCode").GetString());
        Assert.DoesNotContain(SetCookieHeaders(refused), h => h.Contains("Session=", StringComparison.Ordinal));

        var ticket = await CreateTicketAsync();
        var redeemed = await business.PostAsJsonAsync("/api/v1/platform/auth/web-handoff/redeem", new { ticket });
        Assert.Equal(HttpStatusCode.OK, redeemed.StatusCode);
        var handedToken = SetCookieValue(redeemed, BusinessCookie);
        Assert.StartsWith("business.", handedToken);
        Assert.NotEqual(businessToken, handedToken);

        // The source session is never revoked or shared by an isolated handoff.
        using var source = WithCookies(HttpMethod.Get, "/api/v1/platform/auth/me", (BusinessCookie, businessToken));
        Assert.Equal(HttpStatusCode.OK, (await business.SendAsync(source)).StatusCode);
    }

    [Fact]
    public async Task Consumer_session_keeps_buyer_token_exchange_but_not_organization_grants()
    {
        var personal = await SeedPersonalAsync("b3b");
        var staff = await SeedStaffAsync("b3bs");
        using var consumer = Browser(ConsumerHost);
        using var business = Browser(BusinessHost);
        var (consumerLogin, _) = await LoginAsync(consumer, personal.Login, personal.Password);
        var consumerToken = SetCookieValue(consumerLogin, ConsumerCookie)!;

        using (var buyer = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/token", consumerToken))
        {
            buyer.Content = JsonContent.Create(new { grantType = "session" });
            var response = await consumer.SendAsync(buyer);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            Assert.False(string.IsNullOrWhiteSpace(body.GetProperty("accessToken").GetString()));
        }

        using (var orgGrant = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/token", consumerToken))
        {
            orgGrant.Content = JsonContent.Create(new { grantType = "session", organizationId = staff.OrganizationId });
            var response = await consumer.SendAsync(orgGrant);
            Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
            Assert.Equal(
                ApplicationErrorCodes.OrganizationContextNotEligible,
                (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errorCode").GetString());
        }

        var (staffLogin, _) = await LoginAsync(business, staff.Login, staff.Password);
        var staffToken = SetCookieValue(staffLogin, BusinessCookie)!;
        using var staffGrant = WithHeaderToken(HttpMethod.Post, "/api/v1/platform/auth/token", staffToken);
        staffGrant.Content = JsonContent.Create(new { grantType = "session", organizationId = staff.OrganizationId });
        var granted = await business.SendAsync(staffGrant);
        Assert.NotEqual(HttpStatusCode.Unauthorized, granted.StatusCode);
        if (!granted.IsSuccessStatusCode)
        {
            Assert.NotEqual(
                ApplicationErrorCodes.OrganizationContextNotEligible,
                (await granted.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errorCode").GetString());
        }
    }
}

internal sealed class IsolatedApplicationsApiFactory(string connectionString) : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("ConnectionStrings:PlatformDatabase", connectionString);
        builder.UseEnvironment("Testing");
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:PlatformDatabase"] = connectionString,
                ["Security:EnforceHttps"] = "false",
                ["PlatformAuthentication:Lifecycle:ExposeDebugTokens"] = "true",
                ["LocalValidation:Enabled"] = "false",
                ["LocalValidation:RunHostedSeed"] = "false",
                ["ExItSApplicationHosts:Consumer:0"] = "consumer.exits-b3.localhost",
                ["ExItSApplicationHosts:Business:0"] = "business.exits-b3.localhost",
                ["ExItSApplicationHosts:Admin:0"] = "admin.exits-b3.localhost"
            });
        });
    }
}

using ExItS.Platform.Api.Authentication;
using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Identity;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace ExItS.Platform.UnitTests.Authentication;

public sealed class PlatformApplicationIsolationTests
{
    private const string InternalSession = ".ExItS.Platform.Auth";
    private const string InternalAntiforgery = ".ExItS.Platform.Antiforgery";

    [Theory]
    [InlineData(PlatformApplicationCodes.Consumer)]
    [InlineData(PlatformApplicationCodes.Business)]
    [InlineData(PlatformApplicationCodes.Admin)]
    public void Isolated_session_tokens_carry_their_application(string application)
    {
        var token = PlatformApplicationCodes.FormatSessionToken(application, "Ab-_9");

        Assert.Equal($"{application}.Ab-_9", token);
        Assert.Equal(application, PlatformApplicationCodes.FromSessionToken(token));
    }

    [Theory]
    [InlineData(null, "Ab-_9")]
    [InlineData(PlatformApplicationCodes.Legacy, "Ab-_9")]
    [InlineData("unknown", "Ab-_9")]
    public void Legacy_and_unknown_applications_issue_unprefixed_tokens(string? application, string opaque)
    {
        var token = PlatformApplicationCodes.FormatSessionToken(application, opaque);

        Assert.Equal(opaque, token);
        Assert.Equal(PlatformApplicationCodes.Legacy, PlatformApplicationCodes.FromSessionToken(token));
    }

    [Theory]
    [InlineData("")]
    [InlineData(".abc")]
    [InlineData("platform.abc")]
    [InlineData("CONSUMER.abc")]
    public void Unrecognised_prefixes_are_legacy(string token) =>
        Assert.Equal(PlatformApplicationCodes.Legacy, PlatformApplicationCodes.FromSessionToken(token));

    [Theory]
    [InlineData(PlatformApplicationCodes.Consumer, PlatformApplicationCodes.Consumer, true)]
    [InlineData(PlatformApplicationCodes.Consumer, PlatformApplicationCodes.Business, false)]
    [InlineData(PlatformApplicationCodes.Consumer, PlatformApplicationCodes.Legacy, false)]
    [InlineData(PlatformApplicationCodes.Business, PlatformApplicationCodes.Admin, false)]
    [InlineData(PlatformApplicationCodes.Admin, PlatformApplicationCodes.Consumer, false)]
    [InlineData(PlatformApplicationCodes.Legacy, PlatformApplicationCodes.Consumer, true)]
    [InlineData(PlatformApplicationCodes.Legacy, PlatformApplicationCodes.Legacy, true)]
    public void Isolated_hosts_accept_only_their_own_sessions(string request, string token, bool accepted) =>
        Assert.Equal(accepted, PlatformApplicationCodes.IsSessionAcceptedOn(request, token));

    [Theory]
    [InlineData(PlatformApplicationCodes.Consumer, AccountClass.Personal, true)]
    [InlineData(PlatformApplicationCodes.Consumer, AccountClass.Organization, false)]
    [InlineData(PlatformApplicationCodes.Consumer, AccountClass.Platform, false)]
    [InlineData(PlatformApplicationCodes.Business, AccountClass.Organization, true)]
    [InlineData(PlatformApplicationCodes.Business, AccountClass.Personal, true)]
    [InlineData(PlatformApplicationCodes.Business, AccountClass.Platform, false)]
    [InlineData(PlatformApplicationCodes.Admin, AccountClass.Platform, true)]
    [InlineData(PlatformApplicationCodes.Admin, AccountClass.Personal, false)]
    [InlineData(PlatformApplicationCodes.Legacy, AccountClass.Organization, true)]
    public void Applications_hold_only_their_account_classes(string application, AccountClass accountClass, bool allowed) =>
        Assert.Equal(allowed, PlatformApplicationCodes.AllowsAccountClass(application, accountClass));

    [Fact]
    public void Platform_staff_authority_and_organization_context_follow_the_application()
    {
        Assert.True(PlatformApplicationCodes.AllowsPlatformStaffAuthority(PlatformApplicationCodes.Admin));
        Assert.True(PlatformApplicationCodes.AllowsPlatformStaffAuthority(PlatformApplicationCodes.Legacy));
        Assert.False(PlatformApplicationCodes.AllowsPlatformStaffAuthority(PlatformApplicationCodes.Consumer));
        Assert.False(PlatformApplicationCodes.AllowsPlatformStaffAuthority(PlatformApplicationCodes.Business));
        Assert.True(PlatformApplicationCodes.AllowsOrganizationContext(PlatformApplicationCodes.Business));
        Assert.False(PlatformApplicationCodes.AllowsOrganizationContext(PlatformApplicationCodes.Consumer));
        Assert.False(PlatformApplicationCodes.AllowsOrganizationContext(PlatformApplicationCodes.Admin));
    }

    [Theory]
    [InlineData(PlatformApplicationCodes.Consumer)]
    [InlineData(PlatformApplicationCodes.Business)]
    public async Task Platform_permissions_resolve_empty_outside_the_admin_application(string application)
    {
        // Repositories are never reached: the application binding denies Platform authority first.
        var service = new PlatformAuthorizationService(
            null!,
            null!,
            null!,
            Options.Create(new DevelopmentAuthorizationOptions()));
        var actor = new PlatformActorContext(
            "platform-user:test",
            AuditActorType.PlatformUser,
            PlatformUserId.From(Guid.NewGuid()),
            null,
            Application: application);

        Assert.False(actor.CanExercisePlatformPermissions);
        Assert.Empty(await service.ResolvePermissionsForActorAsync(actor));
    }

    [Fact]
    public void Host_registry_matches_host_names_without_ports_and_defaults_to_legacy()
    {
        var registry = Registry(consumer: ["Consumer.Example.Test"], business: ["business.example.test"]);

        Assert.Equal(PlatformApplicationCodes.Consumer, registry.Resolve(new HostString("consumer.example.test", 5177)));
        Assert.Equal(PlatformApplicationCodes.Business, registry.Resolve(new HostString("business.example.test")));
        Assert.Equal(PlatformApplicationCodes.Legacy, registry.Resolve(new HostString("127.0.0.1", 8091)));
        Assert.Equal(PlatformApplicationCodes.Legacy, registry.Resolve(default));
    }

    [Fact]
    public void Host_registry_rejects_ambiguous_or_port_bound_entries()
    {
        Assert.Throws<InvalidOperationException>(() => Registry(consumer: ["shared.test"], business: ["shared.test"]));
        Assert.Throws<InvalidOperationException>(() => Registry(consumer: ["consumer.test:5177"]));
        Assert.Throws<InvalidOperationException>(() => Registry(admin: ["*.test"]));
    }

    [Fact]
    public void Request_keeps_only_the_application_cookies_under_internal_names()
    {
        var http = new DefaultHttpContext();
        http.Request.Headers.Cookie =
            ".ExItS.Consumer.Session=c1; .ExItS.Platform.Auth=legacy; .ExItS.Business.Session=b1; "
            + "__Host-ExItS.Admin.Session=a1; .ExItS.Business.Antiforgery=baf; .ExItS.Platform.Antiforgery=laf; other=keep";

        PlatformApplicationCookieBoundaryMiddleware.RewriteRequestCookies(
            http.Request,
            PlatformApplicationCodes.Business,
            InternalSession,
            InternalAntiforgery);

        Assert.Equal("b1", http.Request.Cookies[InternalSession]);
        Assert.Equal("baf", http.Request.Cookies[InternalAntiforgery]);
        Assert.Equal("keep", http.Request.Cookies["other"]);
        Assert.False(http.Request.Cookies.ContainsKey(".ExItS.Consumer.Session"));
        Assert.False(http.Request.Cookies.ContainsKey("__Host-ExItS.Admin.Session"));
        Assert.False(http.Request.Cookies.ContainsKey(".ExItS.Business.Session"));
        Assert.Equal(3, http.Request.Cookies.Count);
    }

    [Fact]
    public void Request_without_the_application_cookie_has_no_session_even_when_others_are_present()
    {
        var http = new DefaultHttpContext();
        http.Request.Headers.Cookie = ".ExItS.Consumer.Session=c1; .ExItS.Platform.Auth=legacy";

        PlatformApplicationCookieBoundaryMiddleware.RewriteRequestCookies(
            http.Request,
            PlatformApplicationCodes.Admin,
            InternalSession,
            InternalAntiforgery);

        Assert.Empty(http.Request.Cookies);
    }

    [Fact]
    public void Response_writes_application_names_with_host_prefix_when_secure()
    {
        var http = new DefaultHttpContext();
        http.Response.Headers.Append("Set-Cookie", ".ExItS.Platform.Auth=consumer.x; path=/; secure; samesite=lax; httponly");
        http.Response.Headers.Append("Set-Cookie", ".ExItS.Platform.Antiforgery=af; path=/; samesite=lax; httponly");
        http.Response.Headers.Append("Set-Cookie", "unrelated=1; path=/");

        PlatformApplicationCookieBoundaryMiddleware.RewriteResponseCookies(
            http.Response,
            PlatformApplicationCodes.Consumer,
            InternalSession,
            InternalAntiforgery);

        var values = http.Response.Headers.SetCookie.ToArray();
        Assert.Equal("__Host-ExItS.Consumer.Session=consumer.x; path=/; secure; samesite=lax; httponly", values[0]);
        Assert.Equal(".ExItS.Consumer.Antiforgery=af; path=/; samesite=lax; httponly", values[1]);
        Assert.Equal("unrelated=1; path=/", values[2]);
    }

    private static PlatformApplicationHostRegistry Registry(
        string[]? consumer = null,
        string[]? business = null,
        string[]? admin = null) =>
        new(Options.Create(new PlatformApplicationHostOptions
        {
            Consumer = consumer ?? [],
            Business = business ?? [],
            Admin = admin ?? []
        }));
}

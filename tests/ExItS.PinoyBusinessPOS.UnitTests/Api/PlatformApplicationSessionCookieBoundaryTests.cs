using ExItS.PinoyBusinessPOS.Api.Common;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace ExItS.PinoyBusinessPOS.UnitTests.Api;

public sealed class PlatformApplicationSessionCookieBoundaryTests
{
    private static PlatformApplicationSessionCookieBoundaryMiddleware Middleware(RequestDelegate next) =>
        new(next, Options.Create(new PosApplicationHostOptions
        {
            Consumer = ["consumer.example.test"],
            Business = ["business.example.test"],
            Admin = ["admin.example.test"]
        }));

    private static async Task<HttpRequest> SendAsync(string host, string cookie)
    {
        HttpRequest? seen = null;
        var http = new DefaultHttpContext();
        http.Request.Host = new HostString(host, 5177);
        http.Request.Headers.Cookie = cookie;
        await Middleware(ctx =>
        {
            seen = ctx.Request;
            return Task.CompletedTask;
        }).InvokeAsync(http);
        return seen!;
    }

    [Fact]
    public async Task Business_host_forwards_only_the_business_session_under_the_platform_cookie_name()
    {
        var request = await SendAsync(
            "business.example.test",
            ".ExItS.Consumer.Session=consumer.c; .ExItS.Platform.Auth=legacy; __Host-ExItS.Business.Session=business.b; pref=1");

        Assert.Equal("business.b", PlatformCallerCredentialForwarder.ResolvePlatformSessionToken(request));
        Assert.Equal("1", request.Cookies["pref"]);
        Assert.False(request.Cookies.ContainsKey(".ExItS.Consumer.Session"));
        Assert.Equal(2, request.Cookies.Count);
    }

    [Fact]
    public async Task Consumer_host_never_forwards_a_business_or_legacy_session()
    {
        var request = await SendAsync(
            "consumer.example.test",
            ".ExItS.Business.Session=business.b; .ExItS.Platform.Auth=legacy");

        Assert.Null(PlatformCallerCredentialForwarder.ResolvePlatformSessionToken(request));
        Assert.Empty(request.Cookies);
    }

    [Fact]
    public async Task Legacy_hosts_keep_the_combined_client_cookie_unchanged()
    {
        var request = await SendAsync("127.0.0.1", ".ExItS.Platform.Auth=legacy; .ExItS.Business.Session=business.b");

        Assert.Equal("legacy", PlatformCallerCredentialForwarder.ResolvePlatformSessionToken(request));
        Assert.Equal(2, request.Cookies.Count);
    }

    [Fact]
    public void Ambiguous_or_port_bound_hosts_are_rejected()
    {
        Assert.Throws<InvalidOperationException>(() => new PlatformApplicationSessionCookieBoundaryMiddleware(
            _ => Task.CompletedTask,
            Options.Create(new PosApplicationHostOptions { Consumer = ["a.test"], Business = ["a.test"] })));
        Assert.Throws<InvalidOperationException>(() => new PlatformApplicationSessionCookieBoundaryMiddleware(
            _ => Task.CompletedTask,
            Options.Create(new PosApplicationHostOptions { Admin = ["admin.test:8095"] })));
    }
}

using ExItS.Platform.Application.Identity;

namespace ExItS.Platform.UnitTests.Identity;

public sealed class ExternalAuthReturnUrlTests
{
    [Fact]
    public void Sanitize_defaults_blank_to_admin_callback()
    {
        Assert.Equal(ExternalAuthReturnUrl.DefaultAdminCallback, ExternalAuthReturnUrl.Sanitize(null, false));
        Assert.Equal(ExternalAuthReturnUrl.DefaultAdminCallback, ExternalAuthReturnUrl.Sanitize("  ", true));
    }

    [Fact]
    public void Sanitize_keeps_relative_admin_paths()
    {
        Assert.Equal("/admin/external-login-callback", ExternalAuthReturnUrl.Sanitize("/admin/external-login-callback", false));
    }

    [Fact]
    public void Sanitize_keeps_personal_callback_and_rejects_open_redirects()
    {
        Assert.Equal(
            "/external-login-callback?target=personal",
            ExternalAuthReturnUrl.Sanitize("/external-login-callback?target=personal", false));
        Assert.Equal(ExternalAuthReturnUrl.DefaultAdminCallback, ExternalAuthReturnUrl.Sanitize("//evil.example", false));
        Assert.Equal(ExternalAuthReturnUrl.DefaultAdminCallback, ExternalAuthReturnUrl.Sanitize("/\\evil.example", false));
        Assert.Equal(ExternalAuthReturnUrl.DefaultAdminCallback, ExternalAuthReturnUrl.Sanitize("javascript:alert(1)", false));
        Assert.Equal(ExternalAuthReturnUrl.DefaultAdminCallback, ExternalAuthReturnUrl.Sanitize("data:text/html,hi", false));
    }

    [Fact]
    public void Sanitize_rejects_retired_maui_callback_scheme()
    {
        Assert.Equal(
            ExternalAuthReturnUrl.DefaultAdminCallback,
            ExternalAuthReturnUrl.Sanitize("exitspos://auth/callback?ignored=1", allowDevLocalhostAbsolute: false));
        Assert.Equal(
            ExternalAuthReturnUrl.DefaultAdminCallback,
            ExternalAuthReturnUrl.Sanitize("exitspos://auth/callback?ignored=1", allowDevLocalhostAbsolute: true));
    }

    [Fact]
    public void Sanitize_blocks_arbitrary_absolute_urls()
    {
        Assert.Equal(
            ExternalAuthReturnUrl.DefaultAdminCallback,
            ExternalAuthReturnUrl.Sanitize("https://evil.example/phish", allowDevLocalhostAbsolute: true));
    }

    [Fact]
    public void Sanitize_allows_localhost_only_when_dev_flag_set()
    {
        Assert.Equal(
            "http://localhost:5100/admin/external-login-callback",
            ExternalAuthReturnUrl.Sanitize("http://localhost:5100/admin/external-login-callback", true));
        Assert.Equal(
            ExternalAuthReturnUrl.DefaultAdminCallback,
            ExternalAuthReturnUrl.Sanitize("http://localhost:5100/admin/external-login-callback", false));
    }
}

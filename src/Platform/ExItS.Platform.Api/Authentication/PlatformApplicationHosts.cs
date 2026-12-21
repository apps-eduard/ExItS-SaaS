using ExItS.Platform.Application.Identity;
using Microsoft.Extensions.Options;

namespace ExItS.Platform.Api.Authentication;

/// <summary>
/// Host names (no ports) served as isolated browser applications (A2-D10 / Stage B3).
/// Requests on any other host use the legacy combined-client compatibility boundary.
/// </summary>
public sealed class PlatformApplicationHostOptions
{
    public const string SectionName = "ExItSApplicationHosts";

    public string[] Consumer { get; set; } = [];

    public string[] Business { get; set; } = [];

    public string[] Admin { get; set; } = [];
}

public sealed class PlatformApplicationHostRegistry
{
    public const string RequestItemKey = "ExItS:Application";

    private readonly Dictionary<string, string> _hosts = new(StringComparer.OrdinalIgnoreCase);

    public PlatformApplicationHostRegistry(IOptions<PlatformApplicationHostOptions> options)
    {
        var value = options.Value;
        Register(value.Consumer, PlatformApplicationCodes.Consumer);
        Register(value.Business, PlatformApplicationCodes.Business);
        Register(value.Admin, PlatformApplicationCodes.Admin);
    }

    public bool HasIsolatedHosts => _hosts.Count > 0;

    public string Resolve(HostString host) =>
        host.HasValue && _hosts.TryGetValue(host.Host, out var application)
            ? application
            : PlatformApplicationCodes.Legacy;

    public static string Current(HttpContext http) =>
        http.Items.TryGetValue(RequestItemKey, out var value) && value is string application
            ? application
            : PlatformApplicationCodes.Legacy;

    private void Register(IEnumerable<string>? hosts, string application)
    {
        foreach (var raw in hosts ?? [])
        {
            var host = raw?.Trim();
            if (string.IsNullOrEmpty(host))
            {
                continue;
            }

            if (host.Contains(':') || host.Contains('/') || host.Contains('*'))
            {
                throw new InvalidOperationException(
                    $"{PlatformApplicationHostOptions.SectionName} entries must be exact host names without port, path or wildcard ('{host}').");
            }

            if (_hosts.TryGetValue(host, out var existing) && existing != application)
            {
                throw new InvalidOperationException(
                    $"Host '{host}' is assigned to both '{existing}' and '{application}' applications.");
            }

            _hosts[host] = application;
        }
    }
}

internal sealed class HttpPlatformRequestApplication(IHttpContextAccessor accessor) : IPlatformRequestApplication
{
    public string Current =>
        accessor.HttpContext is { } http
            ? PlatformApplicationHostRegistry.Current(http)
            : PlatformApplicationCodes.Legacy;

    public string Session =>
        accessor.HttpContext?.User.FindFirst(PlatformSessionClaimTypes.Application)?.Value ?? Current;
}

/// <summary>Accepts a presented session token only when it is bound to the application serving the request.</summary>
public static class PlatformApplicationSessionGate
{
    public static string? Accept(HttpContext http, string? token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return null;
        }

        var request = PlatformApplicationHostRegistry.Current(http);
        return PlatformApplicationCodes.IsSessionAcceptedOn(request, PlatformApplicationCodes.FromSessionToken(token))
            ? token
            : null;
    }

    /// <summary>A browser cookie may only hold a session bound to the application serving this host.</summary>
    public static bool MayStoreInCookie(HttpContext http, string? token) =>
        !string.IsNullOrWhiteSpace(token)
        && string.Equals(
            PlatformApplicationHostRegistry.Current(http),
            PlatformApplicationCodes.FromSessionToken(token),
            StringComparison.Ordinal);
}

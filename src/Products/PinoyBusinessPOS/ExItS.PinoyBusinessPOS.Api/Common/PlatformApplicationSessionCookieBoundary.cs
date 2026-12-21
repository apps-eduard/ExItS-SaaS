using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace ExItS.PinoyBusinessPOS.Api.Common;

/// <summary>
/// Isolated browser application hosts (A2-D10 / Stage B3). Same configuration section as the Platform API;
/// host names only (no ports). Requests on other hosts keep the legacy combined-client cookie.
/// </summary>
public sealed class PosApplicationHostOptions
{
    public const string SectionName = "ExItSApplicationHosts";

    public string[] Consumer { get; set; } = [];

    public string[] Business { get; set; } = [];

    public string[] Admin { get; set; } = [];
}

/// <summary>
/// On an isolated application host the POS API forwards only that application's Platform session cookie,
/// presented under the internal name its Platform clients read. Other applications' and legacy session cookies
/// are dropped. The Platform API still enforces the session's server-side application binding.
/// </summary>
internal sealed class PlatformApplicationSessionCookieBoundaryMiddleware
{
    private static readonly string[] Labels = ["Consumer", "Business", "Admin"];

    private readonly RequestDelegate _next;
    private readonly Dictionary<string, string> _hosts = new(StringComparer.OrdinalIgnoreCase);

    public PlatformApplicationSessionCookieBoundaryMiddleware(RequestDelegate next, IOptions<PosApplicationHostOptions> options)
    {
        _next = next;
        Register(options.Value.Consumer, "Consumer");
        Register(options.Value.Business, "Business");
        Register(options.Value.Admin, "Admin");
    }

    public Task InvokeAsync(HttpContext context)
    {
        if (context.Request.Host.HasValue && _hosts.TryGetValue(context.Request.Host.Host, out var label))
        {
            RewriteRequestCookies(context.Request, label);
        }

        return _next(context);
    }

    internal static string SessionCookieName(string label, bool secure) =>
        secure ? $"__Host-ExItS.{label}.Session" : $".ExItS.{label}.Session";

    internal static void RewriteRequestCookies(HttpRequest request, string label)
    {
        var raw = request.Headers.Cookie;
        if (raw.Count == 0)
        {
            return;
        }

        var internalName = PlatformCallerCredentialForwarder.PlatformAuthCookieName;
        var own = new HashSet<string>(StringComparer.Ordinal)
        {
            SessionCookieName(label, secure: true),
            SessionCookieName(label, secure: false)
        };
        var foreign = new HashSet<string>(StringComparer.Ordinal) { internalName };
        foreach (var other in Labels.Where(l => l != label))
        {
            foreign.Add(SessionCookieName(other, secure: true));
            foreign.Add(SessionCookieName(other, secure: false));
        }

        var kept = new List<string>();
        var mapped = false;
        foreach (var header in raw)
        {
            foreach (var part in (header ?? string.Empty).Split(';'))
            {
                var pair = part.Trim();
                var separator = pair.IndexOf('=');
                if (separator <= 0)
                {
                    continue;
                }

                var name = pair[..separator].Trim();
                if (foreign.Contains(name))
                {
                    continue;
                }

                if (own.Contains(name))
                {
                    if (!mapped)
                    {
                        kept.Add(string.Concat(internalName, pair.AsSpan(separator)));
                        mapped = true;
                    }

                    continue;
                }

                kept.Add(pair);
            }
        }

        request.Headers.Cookie = kept.Count == 0 ? default : string.Join("; ", kept);
    }

    private void Register(IEnumerable<string>? hosts, string label)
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
                    $"{PosApplicationHostOptions.SectionName} entries must be exact host names without port, path or wildcard ('{host}').");
            }

            if (_hosts.TryGetValue(host, out var existing) && existing != label)
            {
                throw new InvalidOperationException($"Host '{host}' is assigned to both '{existing}' and '{label}' applications.");
            }

            _hosts[host] = label;
        }
    }
}

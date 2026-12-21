using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Identity;
using Microsoft.Extensions.Options;
using Microsoft.Net.Http.Headers;

namespace ExItS.Platform.Api.Authentication;

/// <summary>
/// Host-only, application-specific browser cookie names for isolated applications.
/// Secure responses use the <c>__Host-</c> prefix (Secure, Path=/, no Domain).
/// </summary>
public static class PlatformApplicationCookieNames
{
    public static string Session(string application, bool secure) => Name(application, "Session", secure);

    public static string Antiforgery(string application, bool secure) => Name(application, "Antiforgery", secure);

    internal static IEnumerable<string> All(string application) =>
    [
        Session(application, secure: false),
        Session(application, secure: true),
        Antiforgery(application, secure: false),
        Antiforgery(application, secure: true)
    ];

    private static string Name(string application, string kind, bool secure)
    {
        var label = application switch
        {
            PlatformApplicationCodes.Consumer => "Consumer",
            PlatformApplicationCodes.Business => "Business",
            PlatformApplicationCodes.Admin => "Admin",
            _ => throw new ArgumentOutOfRangeException(nameof(application), application, "Only isolated applications own cookies.")
        };

        return secure ? $"__Host-ExItS.{label}.{kind}" : $".ExItS.{label}.{kind}";
    }
}

/// <summary>
/// Resolves the application for the request host. On isolated application hosts the request keeps only that
/// application's own session/antiforgery cookies (presented to the pipeline under the internal names), and
/// responses write them back under the application's own names. Other applications' and legacy cookies are dropped.
/// Authority still comes from the session's server-side application binding, never from the cookie name.
/// </summary>
internal sealed class PlatformApplicationCookieBoundaryMiddleware(
    RequestDelegate next,
    PlatformApplicationHostRegistry registry,
    IOptions<PlatformSessionOptions> sessionOptions)
{
    public Task InvokeAsync(HttpContext context)
    {
        var application = registry.Resolve(context.Request.Host);
        context.Items[PlatformApplicationHostRegistry.RequestItemKey] = application;
        if (!PlatformApplicationCodes.IsIsolated(application))
        {
            return next(context);
        }

        var internalSession = sessionOptions.Value.CookieName;
        var internalAntiforgery = PlatformAntiforgeryDefaults.CookieName;
        RewriteRequestCookies(context.Request, application, internalSession, internalAntiforgery);
        context.Response.OnStarting(() =>
        {
            RewriteResponseCookies(context.Response, application, internalSession, internalAntiforgery);
            return Task.CompletedTask;
        });

        return next(context);
    }

    internal static void RewriteRequestCookies(
        HttpRequest request,
        string application,
        string internalSession,
        string internalAntiforgery)
    {
        var raw = request.Headers.Cookie;
        if (raw.Count == 0)
        {
            return;
        }

        var foreign = new HashSet<string>(StringComparer.Ordinal) { internalSession, internalAntiforgery };
        foreach (var other in PlatformApplicationCodes.Isolated.Where(a => a != application))
        {
            foreign.UnionWith(PlatformApplicationCookieNames.All(other));
        }

        var own = new Dictionary<string, string>(StringComparer.Ordinal)
        {
            [PlatformApplicationCookieNames.Session(application, secure: true)] = internalSession,
            [PlatformApplicationCookieNames.Session(application, secure: false)] = internalSession,
            [PlatformApplicationCookieNames.Antiforgery(application, secure: true)] = internalAntiforgery,
            [PlatformApplicationCookieNames.Antiforgery(application, secure: false)] = internalAntiforgery
        };

        var kept = new List<string>();
        var mapped = new HashSet<string>(StringComparer.Ordinal);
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

                if (own.TryGetValue(name, out var internalName))
                {
                    if (mapped.Add(internalName))
                    {
                        kept.Add(string.Concat(internalName, pair.AsSpan(separator)));
                    }

                    continue;
                }

                kept.Add(pair);
            }
        }

        request.Headers.Cookie = kept.Count == 0 ? default : string.Join("; ", kept);
    }

    internal static void RewriteResponseCookies(
        HttpResponse response,
        string application,
        string internalSession,
        string internalAntiforgery)
    {
        var values = response.Headers.SetCookie;
        if (values.Count == 0)
        {
            return;
        }

        var rewritten = new string?[values.Count];
        for (var i = 0; i < values.Count; i++)
        {
            var value = values[i] ?? string.Empty;
            var secure = value.Contains("; secure", StringComparison.OrdinalIgnoreCase);
            if (value.StartsWith(internalSession + "=", StringComparison.Ordinal))
            {
                rewritten[i] = PlatformApplicationCookieNames.Session(application, secure) + value[internalSession.Length..];
            }
            else if (value.StartsWith(internalAntiforgery + "=", StringComparison.Ordinal))
            {
                rewritten[i] = PlatformApplicationCookieNames.Antiforgery(application, secure) + value[internalAntiforgery.Length..];
            }
            else
            {
                rewritten[i] = value;
            }
        }

        response.Headers[HeaderNames.SetCookie] = rewritten;
    }
}

internal static class PlatformApplicationCookieBoundaryExtensions
{
    internal static IServiceCollection AddPlatformApplicationHosts(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.Configure<PlatformApplicationHostOptions>(
            configuration.GetSection(PlatformApplicationHostOptions.SectionName));
        services.AddSingleton<PlatformApplicationHostRegistry>();
        services.AddHttpContextAccessor();
        services.AddScoped<IPlatformRequestApplication, HttpPlatformRequestApplication>();
        return services;
    }

    internal static IApplicationBuilder UsePlatformApplicationCookieBoundary(this IApplicationBuilder app) =>
        app.UseMiddleware<PlatformApplicationCookieBoundaryMiddleware>();
}

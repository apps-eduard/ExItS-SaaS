namespace ExItS.Consumer.Api.Security;

public sealed class ConsumerApplicationHostsOptions
{
    public const string SectionName = "ExItSApplicationHosts";

    public string[] Consumer { get; set; } = [];
    public string[] Business { get; set; } = [];
    public string[] Admin { get; set; } = [];
}

public static class ConsumerApplicationCodes
{
    public const string Consumer = "consumer";
    public const string Business = "business";
    public const string Admin = "admin";
    public const string Legacy = "legacy";

    public static string FromSessionToken(string? rawToken)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            return Legacy;
        }

        var token = rawToken.Trim();
        var dot = token.IndexOf('.');
        if (dot <= 0)
        {
            return Legacy;
        }

        var prefix = token[..dot];
        return prefix switch
        {
            Consumer => Consumer,
            Business => Business,
            Admin => Admin,
            _ => Legacy
        };
    }

    public static bool IsSessionTokenAllowedOnConsumerHost(
        string? rawToken,
        string resolvedApplication,
        bool hasIsolatedHostsConfigured)
    {
        if (string.IsNullOrWhiteSpace(rawToken))
        {
            return false;
        }

        if (resolvedApplication is Business or Admin)
        {
            return false;
        }

        var tokenApp = FromSessionToken(rawToken);
        if (tokenApp is Business or Admin)
        {
            return false;
        }

        if (hasIsolatedHostsConfigured && resolvedApplication == Consumer)
        {
            return tokenApp == Consumer;
        }

        return tokenApp is Consumer or Legacy;
    }
}

public sealed class ConsumerApplicationHostRegistry
{
    public const string ResolvedApplicationItemKey = "ExItS.Consumer.ResolvedApplication";
    public const string HasIsolatedHostsItemKey = "ExItS.Consumer.HasIsolatedHosts";

    public const string ConsumerDevSessionCookieName = ".ExItS.Consumer.Session";
    public const string ConsumerProdSessionCookieName = "__Host-ExItS.Consumer.Session";
    public const string ConsumerDevAntiforgeryCookieName = ".ExItS.Consumer.Antiforgery";
    public const string ConsumerProdAntiforgeryCookieName = "__Host-ExItS.Consumer.Antiforgery";
    public const string LegacySessionCookieName = ".ExItS.Platform.Auth";
    public const string LegacyAntiforgeryCookieName = ".ExItS.Platform.Antiforgery";

    private static readonly HashSet<string> ForeignCookieNames = new(StringComparer.Ordinal)
    {
        ".ExItS.Business.Session",
        "__Host-ExItS.Business.Session",
        ".ExItS.Business.Antiforgery",
        "__Host-ExItS.Business.Antiforgery",
        ".ExItS.Admin.Session",
        "__Host-ExItS.Admin.Session",
        ".ExItS.Admin.Antiforgery",
        "__Host-ExItS.Admin.Antiforgery"
    };

    private readonly Dictionary<string, string> _hostToApplication;

    public ConsumerApplicationHostRegistry(IConfiguration configuration)
        : this(BindOptions(configuration))
    {
    }

    public ConsumerApplicationHostRegistry(ConsumerApplicationHostsOptions options)
    {
        ArgumentNullException.ThrowIfNull(options);

        var map = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        Register(map, options.Consumer, ConsumerApplicationCodes.Consumer);
        Register(map, options.Business, ConsumerApplicationCodes.Business);
        Register(map, options.Admin, ConsumerApplicationCodes.Admin);
        _hostToApplication = map;
    }

    public bool HasIsolatedHosts => _hostToApplication.Count > 0;

    public string ResolveApplication(HostString host)
    {
        if (!host.HasValue || string.IsNullOrWhiteSpace(host.Host))
        {
            return ConsumerApplicationCodes.Legacy;
        }

        return _hostToApplication.TryGetValue(host.Host, out var application)
            ? application
            : ConsumerApplicationCodes.Legacy;
    }

    public string ResolveApplicationForHostName(string? hostName)
    {
        if (string.IsNullOrWhiteSpace(hostName))
        {
            return ConsumerApplicationCodes.Legacy;
        }

        return _hostToApplication.TryGetValue(hostName.Trim(), out var application)
            ? application
            : ConsumerApplicationCodes.Legacy;
    }

    public static bool IsForeignApplicationCookie(string cookieName) =>
        ForeignCookieNames.Contains(cookieName);

    private static ConsumerApplicationHostsOptions BindOptions(IConfiguration configuration)
    {
        var options = new ConsumerApplicationHostsOptions();
        configuration.GetSection(ConsumerApplicationHostsOptions.SectionName).Bind(options);
        return options;
    }

    private static void Register(Dictionary<string, string> map, string[]? hosts, string application)
    {
        if (hosts is null)
        {
            return;
        }

        foreach (var raw in hosts)
        {
            var host = NormalizeConfiguredHost(raw);
            if (host is null)
            {
                continue;
            }

            if (map.TryGetValue(host, out var existing) && existing != application)
            {
                throw new InvalidOperationException(
                    $"Host '{host}' is configured for both '{existing}' and '{application}' in {ConsumerApplicationHostsOptions.SectionName}.");
            }

            map[host] = application;
        }
    }

    private static string? NormalizeConfiguredHost(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        var trimmed = raw.Trim();
        if (trimmed.Contains(':', StringComparison.Ordinal)
            || trimmed.Contains('/', StringComparison.Ordinal)
            || trimmed.Contains('*', StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                $"{ConsumerApplicationHostsOptions.SectionName} entries must be exact host names without scheme, port, path, or wildcard. Invalid value: '{raw}'.");
        }

        return trimmed;
    }
}

/// <summary>
/// Enforces Stage B3 application host and cookie isolation on ExItS.Consumer.Api.
/// Drops foreign Business/Admin cookies on all hosts, drops legacy Platform cookies on isolated Consumer hosts,
/// and marks Business/Admin hosts as disallowed for Consumer routes.
/// </summary>
internal sealed class ConsumerApplicationCookieBoundaryMiddleware(
    RequestDelegate next,
    ConsumerApplicationHostRegistry hosts)
{
    public async Task InvokeAsync(HttpContext context)
    {
        var application = hosts.ResolveApplication(context.Request.Host);
        context.Items[ConsumerApplicationHostRegistry.ResolvedApplicationItemKey] = application;
        context.Items[ConsumerApplicationHostRegistry.HasIsolatedHostsItemKey] = hosts.HasIsolatedHosts;

        var rawCookie = context.Request.Headers.Cookie.ToString();
        if (!string.IsNullOrWhiteSpace(rawCookie))
        {
            context.Request.Headers.Cookie = FilterCookiesForConsumerBoundary(
                rawCookie,
                application,
                hosts.HasIsolatedHosts);
        }

        await next(context).ConfigureAwait(false);
    }

    private static string FilterCookiesForConsumerBoundary(
        string rawCookieHeader,
        string application,
        bool hasIsolatedHosts)
    {
        if (application is ConsumerApplicationCodes.Business or ConsumerApplicationCodes.Admin)
        {
            return string.Empty;
        }

        var parts = rawCookieHeader.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        var rewritten = new List<string>(parts.Length);

        foreach (var part in parts)
        {
            var eq = part.IndexOf('=');
            if (eq <= 0)
            {
                continue;
            }

            var name = part[..eq].Trim();
            if (ConsumerApplicationHostRegistry.IsForeignApplicationCookie(name))
            {
                continue;
            }

            if (hasIsolatedHosts && application == ConsumerApplicationCodes.Consumer)
            {
                if (name is ConsumerApplicationHostRegistry.LegacySessionCookieName
                    or ConsumerApplicationHostRegistry.LegacyAntiforgeryCookieName)
                {
                    continue;
                }
            }
            else if (hasIsolatedHosts && application == ConsumerApplicationCodes.Legacy)
            {
                if (name is ConsumerApplicationHostRegistry.ConsumerDevSessionCookieName
                    or ConsumerApplicationHostRegistry.ConsumerProdSessionCookieName
                    or ConsumerApplicationHostRegistry.ConsumerDevAntiforgeryCookieName
                    or ConsumerApplicationHostRegistry.ConsumerProdAntiforgeryCookieName)
                {
                    continue;
                }
            }

            rewritten.Add(part);
        }

        return string.Join("; ", rewritten);
    }
}

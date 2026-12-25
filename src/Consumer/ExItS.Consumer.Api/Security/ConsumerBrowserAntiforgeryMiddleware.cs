using ExItS.Consumer.Api.Identity;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Security;

/// <summary>
/// Enforces Platform antiforgery token validation and Origin/Referer protection on
/// cookie-authenticated state-changing requests to ExItS.Consumer.Api.
/// </summary>
internal sealed class ConsumerBrowserAntiforgeryMiddleware(
    RequestDelegate next,
    ConsumerApplicationHostRegistry hosts,
    IConfiguration configuration)
{
    public const string AntiforgeryHeaderName = "X-XSRF-TOKEN";
    public const string InvalidErrorCode = "platform.antiforgery.invalid";

    private static readonly HashSet<string> ExemptPaths = new(StringComparer.OrdinalIgnoreCase)
    {
        "/api/v1/platform/antiforgery/token",
        "/api/v1/personal/antiforgery/token"
    };

    public async Task InvokeAsync(HttpContext context, IPlatformIdentityClient identityClient)
    {
        if (IsSafeMethod(context.Request.Method))
        {
            await next(context).ConfigureAwait(false);
            return;
        }

        var path = context.Request.Path.Value ?? string.Empty;
        if (ExemptPaths.Contains(path))
        {
            await next(context).ConfigureAwait(false);
            return;
        }

        var credentials = ConsumerAuthentication.ReadCredentials(context);

        if (credentials.IsDisallowedApplicationHost || credentials.HasMalformedCredentialHeader)
        {
            await next(context).ConfigureAwait(false);
            return;
        }

        var hasSessionCookie = credentials.CookieSessionTokens.Count > 0;
        var hasExplicitHeaderAuth =
            !string.IsNullOrWhiteSpace(credentials.SessionTokenHeader)
            || !string.IsNullOrWhiteSpace(credentials.PlatformSessionToken)
            || !string.IsNullOrWhiteSpace(credentials.BearerToken);

        // Browser cookie mutations (without explicit header/Bearer credentials) require Origin + CSRF token validation.
        // Note: if any explicit header/Bearer credential IS supplied alongside a cookie, ResolveCallerAsync validates
        // every supplied credential and rejects invalid or conflicting headers with 401.
        if (!hasSessionCookie || hasExplicitHeaderAuth)
        {
            await next(context).ConfigureAwait(false);
            return;
        }

        if (!ValidateOriginOrReferer(context, credentials.ResolvedApplication))
        {
            await WriteAntiforgeryFailureAsync(context).ConfigureAwait(false);
            return;
        }

        if (string.IsNullOrWhiteSpace(credentials.AntiforgeryTokenHeader)
            || string.IsNullOrWhiteSpace(credentials.RawAntiforgeryCookieHeader))
        {
            await WriteAntiforgeryFailureAsync(context).ConfigureAwait(false);
            return;
        }

        var validationStatus = await identityClient
            .ValidateBrowserAntiforgeryAsync(credentials, context.RequestAborted)
            .ConfigureAwait(false);

        switch (validationStatus)
        {
            case BrowserAntiforgeryValidationStatus.Valid:
                await next(context).ConfigureAwait(false);
                return;

            case BrowserAntiforgeryValidationStatus.Unauthorized:
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await context.Response.WriteAsJsonAsync(
                    new
                    {
                        errorCode = ConsumerErrorCodes.SessionInvalid,
                        message = "Authentication is required."
                    },
                    context.RequestAborted).ConfigureAwait(false);
                return;

            case BrowserAntiforgeryValidationStatus.Unavailable:
                context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
                await context.Response.WriteAsJsonAsync(
                    new
                    {
                        errorCode = ConsumerErrorCodes.IdentityUnavailable,
                        message = "Platform identity verification is temporarily unavailable."
                    },
                    context.RequestAborted).ConfigureAwait(false);
                return;

            default:
                await WriteAntiforgeryFailureAsync(context).ConfigureAwait(false);
                return;
        }
    }

    private bool ValidateOriginOrReferer(HttpContext context, string resolvedApplication)
    {
        var originHeaders = context.Request.Headers.Origin;
        if (originHeaders.Count > 1)
        {
            return false;
        }

        if (originHeaders.Count == 1)
        {
            var rawOrigin = originHeaders[0]?.Trim();
            if (string.IsNullOrWhiteSpace(rawOrigin)
                || string.Equals(rawOrigin, "null", StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            return IsAllowedOriginUri(rawOrigin, context.Request, resolvedApplication);
        }

        var refererHeaders = context.Request.Headers.Referer;
        if (refererHeaders.Count > 0)
        {
            var rawReferer = refererHeaders[0]?.Trim();
            if (string.IsNullOrWhiteSpace(rawReferer))
            {
                return false;
            }

            return IsAllowedOriginUri(rawReferer, context.Request, resolvedApplication);
        }

        return true;
    }

    private bool IsAllowedOriginUri(string rawUri, HttpRequest request, string resolvedApplication)
    {
        if (!Uri.TryCreate(rawUri, UriKind.Absolute, out var uri)
            || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            return false;
        }

        // Never accept an Origin belonging to a configured Business or Admin application host.
        var originHostApp = hosts.ResolveApplicationForHostName(uri.Host);
        if (originHostApp is ConsumerApplicationCodes.Business or ConsumerApplicationCodes.Admin)
        {
            return false;
        }

        var normalizedOrigin = FormatOrigin(uri);
        var configuredOrigins = configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
        foreach (var allowed in configuredOrigins)
        {
            if (Uri.TryCreate(allowed?.Trim(), UriKind.Absolute, out var allowedUri)
                && string.Equals(FormatOrigin(allowedUri), normalizedOrigin, StringComparison.OrdinalIgnoreCase))
            {
                return true;
            }
        }

        if (!string.Equals(uri.Scheme, request.Scheme, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        if (!string.Equals(uri.Host, request.Host.Host, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        if (resolvedApplication == ConsumerApplicationCodes.Consumer)
        {
            // Vite's preserveIsolatedApplicationHost sets Host: <name> without port while browser sends Origin with port.
            // If Request.Host explicitly includes a port, require it to match Origin's port.
            if (request.Host.Port is int requestPort && requestPort != uri.Port)
            {
                return false;
            }

            return true;
        }

        var expectedPort = request.Host.Port ?? (string.Equals(request.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase) ? 443 : 80);
        return uri.Port == expectedPort;
    }

    private static string FormatOrigin(Uri uri) =>
        uri.IsDefaultPort
            ? $"{uri.Scheme.ToLowerInvariant()}://{uri.Host.ToLowerInvariant()}"
            : $"{uri.Scheme.ToLowerInvariant()}://{uri.Host.ToLowerInvariant()}:{uri.Port}";

    private static Task WriteAntiforgeryFailureAsync(HttpContext context)
    {
        context.Response.StatusCode = StatusCodes.Status400BadRequest;
        context.Response.ContentType = "application/problem+json";
        return context.Response.WriteAsJsonAsync(
            new
            {
                title = "Antiforgery token validation failed.",
                status = StatusCodes.Status400BadRequest,
                detail = "A valid browser antiforgery token and origin are required for this request.",
                errorCode = InvalidErrorCode,
                traceId = context.TraceIdentifier
            },
            context.RequestAborted);
    }

    private static bool IsSafeMethod(string method) =>
        HttpMethods.IsGet(method)
        || HttpMethods.IsHead(method)
        || HttpMethods.IsOptions(method)
        || HttpMethods.IsTrace(method);
}

internal static class ConsumerAntiforgeryEndpoints
{
    public const string HttpClientName = "PlatformAntiforgeryProxy";

    private static readonly HashSet<string> AllowedResponseAntiforgeryCookieNames = new(StringComparer.Ordinal)
    {
        ConsumerApplicationHostRegistry.ConsumerDevAntiforgeryCookieName,
        ConsumerApplicationHostRegistry.ConsumerProdAntiforgeryCookieName,
        ConsumerApplicationHostRegistry.LegacyAntiforgeryCookieName
    };

    public static IEndpointRouteBuilder MapConsumerAntiforgeryEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/v1/personal/antiforgery/token", ProxyAntiforgeryTokenAsync);
        app.MapGet("/api/v1/platform/antiforgery/token", ProxyAntiforgeryTokenAsync);
        return app;
    }

    private static async Task<IResult> ProxyAntiforgeryTokenAsync(
        HttpContext http,
        IHttpClientFactory httpClientFactory,
        IConfiguration configuration,
        CancellationToken ct)
    {
        var baseUrl = configuration["PlatformAuth:BaseUrl"]?.Trim();
        if (string.IsNullOrWhiteSpace(baseUrl))
        {
            return Results.Json(
                new { errorCode = ConsumerErrorCodes.IdentityUnavailable, message = "Platform antiforgery service is unavailable." },
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        var credentials = ConsumerAuthentication.ReadCredentials(http);
        if (credentials.IsDisallowedApplicationHost)
        {
            return ConsumerAuthentication.Problem(
                ConsumerErrorCodes.AccountScopeDenied,
                "Disallowed application host.",
                StatusCodes.Status403Forbidden);
        }

        if (credentials.CookieSessionTokens.Count > 1)
        {
            return ConsumerAuthentication.Problem(
                ConsumerErrorCodes.SessionInvalid,
                "Ambiguous session cookies are not permitted.",
                StatusCodes.Status401Unauthorized);
        }

        // Dedicated named HttpClient configured with UseCookies = false and AllowAutoRedirect = false.
        using var client = httpClientFactory.CreateClient(HttpClientName);

        using var request = new HttpRequestMessage(HttpMethod.Get, "api/v1/platform/antiforgery/token");
        if (!string.IsNullOrWhiteSpace(credentials.OriginalHost))
        {
            request.Headers.Host = credentials.OriginalHost;
        }

        // Forward ONLY explicitly allowlisted application-scoped session + antiforgery cookies (never raw request cookies).
        if (!string.IsNullOrWhiteSpace(credentials.CookieHeader))
        {
            request.Headers.TryAddWithoutValidation("Cookie", credentials.CookieHeader);
        }

        try
        {
            using var response = await client.SendAsync(request, ct).ConfigureAwait(false);
            if (!response.IsSuccessStatusCode)
            {
                return Results.Json(
                    new { errorCode = ConsumerErrorCodes.IdentityUnavailable, message = "Platform antiforgery bootstrap failed." },
                    statusCode: StatusCodes.Status503ServiceUnavailable);
            }

            if (response.Headers.TryGetValues("Set-Cookie", out var setCookies))
            {
                foreach (var setCookie in setCookies)
                {
                    if (IsAuthorizedAntiforgerySetCookie(setCookie, credentials.ResolvedApplication, credentials.HasIsolatedHostsConfigured))
                    {
                        http.Response.Headers.Append("Set-Cookie", setCookie);
                    }
                }
            }

            http.Response.Headers.CacheControl = "no-store";
            var payload = await response.Content.ReadAsStringAsync(ct).ConfigureAwait(false);
            return Results.Content(payload, "application/json");
        }
        catch (Exception) when (!ct.IsCancellationRequested)
        {
            return Results.Json(
                new { errorCode = ConsumerErrorCodes.IdentityUnavailable, message = "Platform antiforgery service is unavailable." },
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }
    }

    private static bool IsAuthorizedAntiforgerySetCookie(
        string rawSetCookie,
        string resolvedApplication,
        bool hasIsolatedHosts)
    {
        if (string.IsNullOrWhiteSpace(rawSetCookie))
        {
            return false;
        }

        var firstSegment = rawSetCookie.Split(';', 2)[0];
        var eq = firstSegment.IndexOf('=');
        if (eq <= 0)
        {
            return false;
        }

        var cookieName = firstSegment[..eq].Trim();
        if (!AllowedResponseAntiforgeryCookieNames.Contains(cookieName))
        {
            return false;
        }

        if (hasIsolatedHosts && resolvedApplication == ConsumerApplicationCodes.Consumer)
        {
            return cookieName is ConsumerApplicationHostRegistry.ConsumerDevAntiforgeryCookieName
                or ConsumerApplicationHostRegistry.ConsumerProdAntiforgeryCookieName;
        }

        if (hasIsolatedHosts && resolvedApplication == ConsumerApplicationCodes.Legacy)
        {
            return cookieName == ConsumerApplicationHostRegistry.LegacyAntiforgeryCookieName;
        }

        return true;
    }
}

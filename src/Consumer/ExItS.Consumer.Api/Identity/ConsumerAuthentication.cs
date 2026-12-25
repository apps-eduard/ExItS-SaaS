using ExItS.Consumer.Api.Security;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Identity;

public static class ConsumerAuthentication
{
    public const string CallerItemKey = "ConsumerCaller";

    private static readonly HashSet<string> AllowedSessionCookieNames = new(StringComparer.Ordinal)
    {
        ConsumerApplicationHostRegistry.ConsumerDevSessionCookieName,
        ConsumerApplicationHostRegistry.ConsumerProdSessionCookieName,
        ConsumerApplicationHostRegistry.LegacySessionCookieName
    };

    private static readonly HashSet<string> AllowedAntiforgeryCookieNames = new(StringComparer.Ordinal)
    {
        ConsumerApplicationHostRegistry.ConsumerDevAntiforgeryCookieName,
        ConsumerApplicationHostRegistry.ConsumerProdAntiforgeryCookieName,
        ConsumerApplicationHostRegistry.LegacyAntiforgeryCookieName
    };

    public static async Task<(ConsumerCallerContext? Caller, IResult? Failure)> RequirePersonalCallerAsync(
        HttpContext http,
        IPlatformIdentityClient identity,
        IConsumerStore store,
        CancellationToken cancellationToken)
    {
        if (http.Items.TryGetValue(CallerItemKey, out var existing) && existing is ConsumerCallerContext cached)
        {
            return (cached, null);
        }

        var credentials = ReadCredentials(http);
        if (credentials.IsDisallowedApplicationHost
            || credentials.HasMalformedCredentialHeader
            || !credentials.HasAnyCredentials)
        {
            return (null, Problem(ConsumerErrorCodes.SessionInvalid, "Authentication is required.", 401));
        }

        PlatformCallerSession? session;
        try
        {
            session = await identity.ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            throw;
        }
        catch (ConsumerCallerRateLimitedException rateLimited)
        {
            http.Response.Headers.RetryAfter = rateLimited.RetryAfterSeconds.ToString(System.Globalization.CultureInfo.InvariantCulture);
            return (null, Problem("consumer.auth.rate_limited", rateLimited.Message, StatusCodes.Status429TooManyRequests));
        }
        catch (Exception)
        {
            return (null, Problem(ConsumerErrorCodes.IdentityUnavailable, "Platform identity is unavailable.", 503));
        }

        if (session is null)
        {
            return (null, Problem(ConsumerErrorCodes.IdentityUnavailable, "Platform identity is unavailable.", 503));
        }

        var authorized = ConsumerCallerGuard.Authorize(session);
        if (!authorized.IsSuccess)
        {
            return (null, Problem(authorized.ErrorCode!, authorized.ErrorMessage!, authorized.StatusCode));
        }

        await store.EnsureProfileAsync(authorized.Value!.UserId, DateTimeOffset.UtcNow, cancellationToken)
            .ConfigureAwait(false);
        http.Items[CallerItemKey] = authorized.Value;
        return (authorized.Value, null);
    }

    /// <summary>
    /// Extracts every supplied credential slot without trusting raw client X-Forwarded-Host headers.
    /// Forwarded host rewrites occur exclusively through ConsumerForwardedHeaders when explicitly enabled.
    /// </summary>
    public static PlatformCallerCredentials ReadCredentials(HttpContext http)
    {
        var hostRegistry = http.RequestServices?.GetService<ConsumerApplicationHostRegistry>();
        var resolvedApplication = http.Items.TryGetValue(ConsumerApplicationHostRegistry.ResolvedApplicationItemKey, out var appObj)
            && appObj is string appStr
                ? appStr
                : hostRegistry?.ResolveApplication(http.Request.Host) ?? ConsumerApplicationCodes.Legacy;

        var hasIsolatedHosts = http.Items.TryGetValue(ConsumerApplicationHostRegistry.HasIsolatedHostsItemKey, out var isoObj)
            && isoObj is bool isoBool
                ? isoBool
                : hostRegistry?.HasIsolatedHosts ?? false;

        var isDisallowedHost = resolvedApplication is ConsumerApplicationCodes.Business or ConsumerApplicationCodes.Admin;
        var malformed = false;

        string? sessionTokenHeader = null;
        if (http.Request.Headers.TryGetValue("X-ExItS-Session-Token", out var sessionHeaders) && sessionHeaders.Count > 0)
        {
            var distinct = sessionHeaders
                .Select(x => x?.Trim())
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Distinct(StringComparer.Ordinal)
                .ToArray();
            if (distinct.Length > 1 || (distinct.Length == 0 && sessionHeaders.Any(x => x is not null)))
            {
                malformed = true;
            }
            else if (distinct.Length == 1)
            {
                sessionTokenHeader = distinct[0];
            }
        }

        string? bearer = null;
        string? platformSessionAuth = null;
        if (http.Request.Headers.TryGetValue("Authorization", out var authHeaders) && authHeaders.Count > 0)
        {
            var nonEmptyAuth = authHeaders
                .Select(x => x?.Trim())
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Distinct(StringComparer.Ordinal)
                .ToArray();
            if (nonEmptyAuth.Length > 1)
            {
                malformed = true;
            }
            else if (nonEmptyAuth.Length == 1)
            {
                var authorization = nonEmptyAuth[0]!;
                if (authorization.StartsWith("Bearer", StringComparison.OrdinalIgnoreCase))
                {
                    var rest = authorization.Length > "Bearer".Length ? authorization["Bearer".Length..] : string.Empty;
                    if (rest.Length == 0 || !char.IsWhiteSpace(rest[0]))
                    {
                        malformed = true;
                    }
                    else
                    {
                        bearer = rest.Trim();
                        if (bearer.Length == 0)
                        {
                            malformed = true;
                            bearer = null;
                        }
                    }
                }
                else if (authorization.StartsWith("PlatformSession", StringComparison.OrdinalIgnoreCase))
                {
                    var rest = authorization.Length > "PlatformSession".Length ? authorization["PlatformSession".Length..] : string.Empty;
                    if (rest.Length == 0 || !char.IsWhiteSpace(rest[0]))
                    {
                        malformed = true;
                    }
                    else
                    {
                        platformSessionAuth = rest.Trim();
                        if (platformSessionAuth.Length == 0)
                        {
                            malformed = true;
                            platformSessionAuth = null;
                        }
                    }
                }
                else
                {
                    malformed = true;
                }
            }
        }

        var cookieSessionTokens = new List<string>();
        string? sessionCookiePair = null;
        string? antiforgeryCookiePair = null;
        var rawCookie = http.Request.Headers.Cookie.ToString();
        if (!string.IsNullOrWhiteSpace(rawCookie) && !isDisallowedHost)
        {
            foreach (var part in rawCookie.Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
            {
                var eq = part.IndexOf('=');
                if (eq <= 0)
                {
                    continue;
                }

                var name = part[..eq].Trim();
                var value = part[(eq + 1)..].Trim();
                if (string.IsNullOrWhiteSpace(value))
                {
                    continue;
                }

                if (IsCookieAllowedForApplication(name, AllowedSessionCookieNames, resolvedApplication, hasIsolatedHosts))
                {
                    if (!cookieSessionTokens.Contains(value, StringComparer.Ordinal))
                    {
                        cookieSessionTokens.Add(value);
                    }

                    sessionCookiePair ??= $"{name}={value}";
                }
                else if (IsCookieAllowedForApplication(name, AllowedAntiforgeryCookieNames, resolvedApplication, hasIsolatedHosts))
                {
                    antiforgeryCookiePair ??= $"{name}={value}";
                }
            }

            if (cookieSessionTokens.Count > 1)
            {
                malformed = true;
            }
        }

        string? xsrfHeader = null;
        string? xsrfHeaderName = null;
        if (http.Request.Headers.TryGetValue(ConsumerBrowserAntiforgeryMiddleware.AntiforgeryHeaderName, out var xsrfValues)
            && xsrfValues.Count > 0)
        {
            var distinctXsrf = xsrfValues
                .Select(x => x?.Trim())
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Distinct(StringComparer.Ordinal)
                .ToArray();
            if (distinctXsrf.Length == 1)
            {
                xsrfHeader = distinctXsrf[0];
                xsrfHeaderName = ConsumerBrowserAntiforgeryMiddleware.AntiforgeryHeaderName;
            }
        }
        else if (http.Request.Headers.TryGetValue("X-CSRF-TOKEN", out var legacyCsrfValues)
            && legacyCsrfValues.Count > 0)
        {
            var distinctLegacy = legacyCsrfValues
                .Select(x => x?.Trim())
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Distinct(StringComparer.Ordinal)
                .ToArray();
            if (distinctLegacy.Length == 1)
            {
                xsrfHeader = distinctLegacy[0];
                xsrfHeaderName = "X-CSRF-TOKEN";
            }
        }

        var outboundCookies = new List<string>(2);
        if (sessionCookiePair is not null)
        {
            outboundCookies.Add(sessionCookiePair);
        }

        if (antiforgeryCookiePair is not null)
        {
            outboundCookies.Add(antiforgeryCookiePair);
        }

        var outboundCookieHeader = outboundCookies.Count > 0 ? string.Join("; ", outboundCookies) : null;
        var originalHost = http.Request.Host.HasValue ? http.Request.Host.Value : null;

        return new PlatformCallerCredentials(
            BearerToken: bearer,
            CookieHeader: outboundCookieHeader,
            SessionTokenHeader: sessionTokenHeader,
            PlatformSessionToken: platformSessionAuth,
            OriginalHost: originalHost,
            AntiforgeryTokenHeader: xsrfHeader,
            AntiforgeryHeaderName: xsrfHeaderName)
        {
            CookieSessionTokens = cookieSessionTokens,
            SessionCookiePair = sessionCookiePair,
            RawAntiforgeryCookieHeader = antiforgeryCookiePair,
            HasMalformedCredentialHeader = malformed,
            ResolvedApplication = resolvedApplication,
            HasIsolatedHostsConfigured = hasIsolatedHosts,
            IsDisallowedApplicationHost = isDisallowedHost
        };
    }

    public static IResult FromResult<T>(ConsumerResult<T> result, Func<T, IResult>? onSuccess = null)
    {
        if (!result.IsSuccess)
        {
            return Problem(result.ErrorCode!, result.ErrorMessage!, result.StatusCode);
        }

        if (onSuccess is not null)
        {
            return onSuccess(result.Value!);
        }

        return Results.Json(result.Value, statusCode: result.StatusCode);
    }

    public static IResult FromResult(ConsumerResult result) =>
        result.IsSuccess
            ? Results.NoContent()
            : Problem(result.ErrorCode!, result.ErrorMessage!, result.StatusCode);

    public static IResult Problem(string errorCode, string detail, int statusCode) =>
        Results.Problem(detail: detail, statusCode: statusCode, extensions: new Dictionary<string, object?> { ["errorCode"] = errorCode });

    private static bool IsCookieAllowedForApplication(
        string cookieName,
        HashSet<string> allowedSet,
        string resolvedApplication,
        bool hasIsolatedHosts)
    {
        if (!allowedSet.Contains(cookieName))
        {
            return false;
        }

        if (hasIsolatedHosts && resolvedApplication == ConsumerApplicationCodes.Consumer)
        {
            return cookieName is ConsumerApplicationHostRegistry.ConsumerDevSessionCookieName
                or ConsumerApplicationHostRegistry.ConsumerProdSessionCookieName
                or ConsumerApplicationHostRegistry.ConsumerDevAntiforgeryCookieName
                or ConsumerApplicationHostRegistry.ConsumerProdAntiforgeryCookieName;
        }

        if (hasIsolatedHosts && resolvedApplication == ConsumerApplicationCodes.Legacy)
        {
            return cookieName is ConsumerApplicationHostRegistry.LegacySessionCookieName
                or ConsumerApplicationHostRegistry.LegacyAntiforgeryCookieName;
        }

        return true;
    }
}

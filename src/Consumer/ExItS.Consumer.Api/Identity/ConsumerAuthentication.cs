using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Api.Identity;

public static class ConsumerAuthentication
{
    public const string CallerItemKey = "ConsumerCaller";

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
        if (!credentials.HasAnyCredentials)
        {
            return (null, Problem(ConsumerErrorCodes.SessionInvalid, "Authentication is required.", 401));
        }

        PlatformCallerSession? session;
        try
        {
            session = await identity.ResolveCallerAsync(credentials, cancellationToken).ConfigureAwait(false);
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

    public static PlatformCallerCredentials ReadCredentials(HttpContext http)
    {
        string? bearer = null;
        string? platformSession = null;
        var authorization = http.Request.Headers.Authorization.ToString();
        if (!string.IsNullOrWhiteSpace(authorization))
        {
            if (authorization.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            {
                bearer = authorization["Bearer ".Length..].Trim();
            }
            else if (authorization.StartsWith("PlatformSession ", StringComparison.OrdinalIgnoreCase))
            {
                platformSession = authorization["PlatformSession ".Length..].Trim();
            }
        }

        var sessionTokenHeader = http.Request.Headers["X-ExItS-Session-Token"].FirstOrDefault()?.Trim();
        if (string.IsNullOrWhiteSpace(sessionTokenHeader))
        {
            sessionTokenHeader = null;
        }

        var cookie = http.Request.Headers.Cookie.ToString();
        var forwardedHost = http.Request.Headers["X-Forwarded-Host"].FirstOrDefault()?.Trim();
        var host = !string.IsNullOrWhiteSpace(forwardedHost)
            ? forwardedHost
            : http.Request.Host.HasValue
                ? http.Request.Host.Value
                : null;
        var xsrfToken = http.Request.Headers["X-XSRF-TOKEN"].FirstOrDefault()?.Trim();
        var csrfHeaderName = "X-XSRF-TOKEN";
        if (string.IsNullOrWhiteSpace(xsrfToken))
        {
            xsrfToken = http.Request.Headers["X-CSRF-TOKEN"].FirstOrDefault()?.Trim();
            if (!string.IsNullOrWhiteSpace(xsrfToken))
            {
                csrfHeaderName = "X-CSRF-TOKEN";
            }
        }

        return new PlatformCallerCredentials(
            string.IsNullOrWhiteSpace(bearer) ? null : bearer,
            string.IsNullOrWhiteSpace(cookie) ? null : cookie,
            sessionTokenHeader,
            string.IsNullOrWhiteSpace(platformSession) ? null : platformSession,
            string.IsNullOrWhiteSpace(host) ? null : host,
            string.IsNullOrWhiteSpace(xsrfToken) ? null : xsrfToken,
            csrfHeaderName);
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
}

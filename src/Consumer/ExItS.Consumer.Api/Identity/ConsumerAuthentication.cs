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
        if (string.IsNullOrWhiteSpace(credentials.BearerToken) && string.IsNullOrWhiteSpace(credentials.CookieHeader))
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
        var authorization = http.Request.Headers.Authorization.ToString();
        if (!string.IsNullOrWhiteSpace(authorization)
            && authorization.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            bearer = authorization["Bearer ".Length..].Trim();
        }

        var cookie = http.Request.Headers.Cookie.ToString();
        return new PlatformCallerCredentials(bearer, string.IsNullOrWhiteSpace(cookie) ? null : cookie);
    }

    public static IResult FromResult<T>(ConsumerResult<T> result) =>
        result.IsSuccess
            ? Results.Json(result.Value, statusCode: result.StatusCode)
            : Problem(result.ErrorCode!, result.ErrorMessage!, result.StatusCode);

    public static IResult FromResult(ConsumerResult result) =>
        result.IsSuccess
            ? Results.NoContent()
            : Problem(result.ErrorCode!, result.ErrorMessage!, result.StatusCode);

    public static IResult Problem(string errorCode, string detail, int statusCode) =>
        Results.Problem(detail: detail, statusCode: statusCode, extensions: new Dictionary<string, object?> { ["errorCode"] = errorCode });
}

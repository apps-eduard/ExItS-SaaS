using System.Security.Claims;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Api.Identity;

internal static class PublicIdentityEndpoints
{
    public static IEndpointRouteBuilder MapPublicIdentityEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/v1/me/public-identity", async (
            HttpContext http,
            GetOrAssignPublicIdentity getIdentity,
            IntrospectPlatformAccessToken introspectAccessToken,
            CancellationToken ct) =>
        {
            var (userId, failure) = await ResolveAuthenticatedCallerAsync(
                http,
                introspectAccessToken,
                requirePersonalCaller: false,
                ct).ConfigureAwait(false);
            if (failure is not null)
            {
                return failure;
            }

            var result = await getIdentity.ExecuteAsync(PlatformUserId.From(userId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        })
        .AllowAnonymous();

        app.MapPost("/api/v1/users/resolve-public-id", async (
            HttpContext http,
            ResolvePublicUserIdRequest body,
            ResolvePublicUserId resolve,
            IntrospectPlatformAccessToken introspectAccessToken,
            CancellationToken ct) =>
        {
            var trimmedPurpose = body.Purpose?.Trim();
            var isPersonalPurpose = !string.IsNullOrWhiteSpace(trimmedPurpose)
                && (trimmedPurpose.StartsWith("personal", StringComparison.OrdinalIgnoreCase)
                    || string.Equals(trimmedPurpose, "utang-people", StringComparison.OrdinalIgnoreCase));

            var (userId, failure) = await ResolveAuthenticatedCallerAsync(
                http,
                introspectAccessToken,
                requirePersonalCaller: isPersonalPurpose,
                ct).ConfigureAwait(false);
            if (failure is not null)
            {
                return failure;
            }

            var result = await resolve.ExecuteAsync(
                PlatformUserId.From(userId),
                body,
                ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        })
        .AllowAnonymous()
        .AddEndpointFilter<PublicIdResolveRateLimitFilter>();

        return app;
    }

    private static async Task<(Guid UserId, IResult? Failure)> ResolveAuthenticatedCallerAsync(
        HttpContext http,
        IntrospectPlatformAccessToken introspectAccessToken,
        bool requirePersonalCaller,
        CancellationToken cancellationToken)
    {
        var hasSessionUser = TryGetSessionUser(http, out var sessionUserId, out var sessionAccountClass);
        var bearerToken = ExtractBearerToken(http, out var malformedBearer);
        if (malformedBearer)
        {
            return (default, Results.Unauthorized());
        }

        if (bearerToken is not null)
        {
            var introspected = await introspectAccessToken
                .ExecuteAsync(bearerToken, cancellationToken)
                .ConfigureAwait(false);
            if (!introspected.Active || introspected.UserId is not { } bearerUserId || bearerUserId == Guid.Empty)
            {
                return (default, Results.Unauthorized());
            }

            if (hasSessionUser && sessionUserId != bearerUserId)
            {
                return (default, Results.Unauthorized());
            }

            if (requirePersonalCaller
                && (!string.Equals(introspected.AccountClass, "Personal", StringComparison.Ordinal)
                    || introspected.OrganizationId is not null
                    || introspected.HomeOrganizationId is not null
                    || !string.IsNullOrWhiteSpace(introspected.ProductCode)))
            {
                return (default, PlatformApiResults.Problem(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "Personal public-ID resolution requires an unbound Personal identity.",
                    StatusCodes.Status403Forbidden));
            }

            return (bearerUserId, null);
        }

        if (hasSessionUser)
        {
            if (requirePersonalCaller && !string.Equals(sessionAccountClass, "Personal", StringComparison.Ordinal))
            {
                return (default, PlatformApiResults.Problem(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "Personal public-ID resolution requires a Personal session.",
                    StatusCodes.Status403Forbidden));
            }

            return (sessionUserId, null);
        }

        return (default, Results.Unauthorized());
    }

    private static bool TryGetSessionUser(HttpContext http, out Guid userId, out string? accountClass)
    {
        userId = default;
        accountClass = null;
        if (http.User.Identity?.IsAuthenticated != true)
        {
            return false;
        }

        var raw = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(raw, out userId) || userId == Guid.Empty)
        {
            return false;
        }

        accountClass = http.User.FindFirstValue(PlatformSessionClaimTypes.AccountClass);
        return true;
    }

    private static string? ExtractBearerToken(HttpContext http, out bool malformed)
    {
        malformed = false;
        var auth = http.Request.Headers.Authorization.ToString();
        if (string.IsNullOrWhiteSpace(auth))
        {
            return null;
        }

        const string prefix = "Bearer ";
        if (!auth.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var token = auth[prefix.Length..].Trim();
        if (token.Length == 0)
        {
            malformed = true;
            return null;
        }

        return token;
    }
}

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
                requirePersonalForBearer: false,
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
            var isPersonalPurpose = !string.IsNullOrWhiteSpace(body.Purpose)
                && body.Purpose.Trim().StartsWith("personal", StringComparison.OrdinalIgnoreCase);

            var (userId, failure) = await ResolveAuthenticatedCallerAsync(
                http,
                introspectAccessToken,
                requirePersonalForBearer: isPersonalPurpose,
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
        bool requirePersonalForBearer,
        CancellationToken cancellationToken)
    {
        var hasSessionUser = TryGetSessionUserId(http, out var sessionUserId);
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

            if (requirePersonalForBearer
                && (!string.Equals(introspected.AccountClass, "Personal", StringComparison.Ordinal)
                    || introspected.OrganizationId is not null
                    || introspected.HomeOrganizationId is not null))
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
            return (sessionUserId, null);
        }

        return (default, Results.Unauthorized());
    }

    private static bool TryGetSessionUserId(HttpContext http, out Guid userId)
    {
        userId = default;
        if (http.User.Identity?.IsAuthenticated != true)
        {
            return false;
        }

        var raw = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(raw, out userId) && userId != Guid.Empty;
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

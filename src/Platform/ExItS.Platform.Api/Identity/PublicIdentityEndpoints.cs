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
            IntrospectPlatformAccessToken introspectAccessToken,
            GetOrAssignPublicIdentity getIdentity,
            CancellationToken ct) =>
        {
            var (userId, unauthorized) = await TryResolveUserIdAsync(http, introspectAccessToken, ct)
                .ConfigureAwait(false);
            if (unauthorized is not null)
            {
                return unauthorized;
            }

            var result = await getIdentity.ExecuteAsync(PlatformUserId.From(userId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        app.MapPost("/api/v1/users/resolve-public-id", async (
            HttpContext http,
            ResolvePublicUserIdRequest body,
            IntrospectPlatformAccessToken introspectAccessToken,
            ResolvePublicUserId resolve,
            CancellationToken ct) =>
        {
            var (userId, unauthorized) = await TryResolveUserIdAsync(http, introspectAccessToken, ct)
                .ConfigureAwait(false);
            if (unauthorized is not null)
            {
                return unauthorized;
            }

            var result = await resolve.ExecuteAsync(
                PlatformUserId.From(userId),
                body,
                ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        })
        .AddEndpointFilter<PublicIdResolveRateLimitFilter>();

        return app;
    }

    private static async Task<(Guid UserId, IResult? Unauthorized)> TryResolveUserIdAsync(
        HttpContext http,
        IntrospectPlatformAccessToken introspectAccessToken,
        CancellationToken cancellationToken)
    {
        var raw = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (Guid.TryParse(raw, out var userId) && userId != Guid.Empty)
        {
            return (userId, null);
        }

        var authHeader = http.Request.Headers.Authorization.ToString();
        if (!string.IsNullOrWhiteSpace(authHeader)
            && authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
        {
            var bearer = authHeader["Bearer ".Length..].Trim();
            if (!string.IsNullOrWhiteSpace(bearer))
            {
                var introspection = await introspectAccessToken
                    .ExecuteAsync(bearer, cancellationToken)
                    .ConfigureAwait(false);
                if (introspection.Active && introspection.UserId is Guid bearerUserId && bearerUserId != Guid.Empty)
                {
                    return (bearerUserId, null);
                }
            }
        }

        return (Guid.Empty, Results.Unauthorized());
    }
}

using System.Security.Claims;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Api.Identity;

internal static class PersonalIdentityContractEndpoints
{
    public static IEndpointRouteBuilder MapPersonalIdentityContractEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/v1/personal/identity");

        group.MapGet("", async (
            HttpContext http,
            IntrospectPlatformAccessToken introspectAccessToken,
            ManagePersonalIdentityFields manageIdentity,
            CancellationToken ct) =>
        {
            var (actorId, failure) = await TryResolvePersonalActorIdAsync(http, introspectAccessToken, ct)
                .ConfigureAwait(false);
            if (failure is not null)
            {
                return failure;
            }

            var result = await manageIdentity.GetAsync(PlatformUserId.From(actorId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        group.MapPut("", async (
            HttpContext http,
            UpdatePersonalIdentityFieldsRequest? body,
            IntrospectPlatformAccessToken introspectAccessToken,
            ManagePersonalIdentityFields manageIdentity,
            CancellationToken ct) =>
        {
            var (actorId, failure) = await TryResolvePersonalActorIdAsync(http, introspectAccessToken, ct)
                .ConfigureAwait(false);
            if (failure is not null)
            {
                return failure;
            }

            if (body is null)
            {
                return PlatformApiResults.Problem(
                    "platform.validation",
                    "Request body is required.",
                    StatusCodes.Status400BadRequest);
            }

            var result = await manageIdentity
                .UpdateAsync(PlatformUserId.From(actorId), body, ct)
                .ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        return app;
    }

    internal static async Task<(Guid UserId, IResult? Failure)> TryResolvePersonalActorIdAsync(
        HttpContext http,
        IntrospectPlatformAccessToken introspectAccessToken,
        CancellationToken cancellationToken)
    {
        if (http.User.Identity?.IsAuthenticated == true)
        {
            var rawId = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(rawId, out var sessionUserId) || sessionUserId == Guid.Empty)
            {
                return (Guid.Empty, PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Authentication is required.",
                    StatusCodes.Status401Unauthorized));
            }

            var accountClass = http.User.FindFirstValue(PlatformSessionClaimTypes.AccountClass);
            if (!string.Equals(accountClass, "Personal", StringComparison.OrdinalIgnoreCase))
            {
                return (Guid.Empty, PlatformApiResults.Problem(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "This action requires a Personal session.",
                    StatusCodes.Status403Forbidden));
            }

            return (sessionUserId, null);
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
                if (!introspection.Active || introspection.UserId is not Guid bearerUserId || bearerUserId == Guid.Empty)
                {
                    return (Guid.Empty, PlatformApiResults.Problem(
                        ApplicationErrorCodes.AccessTokenInvalid,
                        "Access token is invalid or expired.",
                        StatusCodes.Status401Unauthorized));
                }

                if (introspection.OrganizationId is Guid orgId && orgId != Guid.Empty)
                {
                    return (Guid.Empty, PlatformApiResults.Problem(
                        ApplicationErrorCodes.AccountScopeDenied,
                        "Organization-bound access tokens cannot access Personal endpoints.",
                        StatusCodes.Status403Forbidden));
                }

                return (bearerUserId, null);
            }
        }

        return (Guid.Empty, PlatformApiResults.Problem(
            ApplicationErrorCodes.SessionInvalid,
            "Authentication is required.",
            StatusCodes.Status401Unauthorized));
    }
}

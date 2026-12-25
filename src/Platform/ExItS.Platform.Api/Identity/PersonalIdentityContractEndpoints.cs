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
        var group = app.MapGroup("/api/v1/personal/identity")
            .AllowAnonymous();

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
        var hasSessionUser = TryGetSessionUser(http, out var sessionUserId, out var sessionAccountClass);
        var bearer = ExtractBearerToken(http, out var malformedAuth);
        if (malformedAuth)
        {
            return (Guid.Empty, PlatformApiResults.Problem(
                ApplicationErrorCodes.SessionInvalid,
                "Authentication header is malformed.",
                StatusCodes.Status401Unauthorized));
        }

        if (bearer is not null)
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

            if (hasSessionUser && sessionUserId != bearerUserId)
            {
                return (Guid.Empty, PlatformApiResults.Problem(
                    ApplicationErrorCodes.SessionInvalid,
                    "Conflicting session and Bearer credentials are not permitted.",
                    StatusCodes.Status401Unauthorized));
            }

            if (!string.Equals(introspection.AccountClass, "Personal", StringComparison.Ordinal)
                || introspection.OrganizationId is not null
                || introspection.HomeOrganizationId is not null
                || !string.IsNullOrWhiteSpace(introspection.ProductCode))
            {
                return (Guid.Empty, PlatformApiResults.Problem(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "This action requires an unbound Personal identity.",
                    StatusCodes.Status403Forbidden));
            }

            return (bearerUserId, null);
        }

        if (hasSessionUser)
        {
            if (!string.Equals(sessionAccountClass, "Personal", StringComparison.Ordinal))
            {
                return (Guid.Empty, PlatformApiResults.Problem(
                    ApplicationErrorCodes.AccountScopeDenied,
                    "This action requires a Personal session.",
                    StatusCodes.Status403Forbidden));
            }

            return (sessionUserId, null);
        }

        return (Guid.Empty, PlatformApiResults.Problem(
            ApplicationErrorCodes.SessionInvalid,
            "Authentication is required.",
            StatusCodes.Status401Unauthorized));
    }

    private static bool TryGetSessionUser(HttpContext http, out Guid userId, out string? accountClass)
    {
        userId = Guid.Empty;
        accountClass = null;
        if (http.User.Identity?.IsAuthenticated != true)
        {
            return false;
        }

        var rawId = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(rawId, out userId) || userId == Guid.Empty)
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

        const string prefix = "Bearer";
        if (!auth.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
        {
            malformed = true;
            return null;
        }

        var rest = auth.Length > prefix.Length ? auth[prefix.Length..] : string.Empty;
        if (rest.Length == 0 || !char.IsWhiteSpace(rest[0]))
        {
            malformed = true;
            return null;
        }

        var token = rest.Trim();
        if (token.Length == 0)
        {
            malformed = true;
            return null;
        }

        return token;
    }
}

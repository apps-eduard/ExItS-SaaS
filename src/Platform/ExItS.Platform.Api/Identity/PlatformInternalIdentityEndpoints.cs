using System.Security.Cryptography;
using System.Text;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;

namespace ExItS.Platform.Api.Identity;

internal static class PlatformInternalIdentityEndpoints
{
    public const string InternalRoutePrefix = "/api/v1/platform/internal";

    public static IEndpointRouteBuilder MapPlatformInternalIdentityEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup(InternalRoutePrefix)
            .AllowAnonymous()
            .AddEndpointFilter(EnforceInternalServiceTokenAsync);

        group.MapGet("/identities/{userId:guid}/eligibility", async (
            Guid userId,
            GetInternalIdentityEligibility useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(PlatformUserId.From(userId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        group.MapPut("/identities/{userId:guid}/personal-identity", async (
            Guid userId,
            InternalUpdatePersonalIdentityRequest body,
            UpdateInternalPersonalIdentity useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(PlatformUserId.From(userId), body, ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        group.MapGet("/users/{userId:guid}/authorized-organizations", async (
            Guid userId,
            GetAuthorizedConsumerOrganizations useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ListAsync(PlatformUserId.From(userId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, items => Results.Ok(new { items }));
        });

        group.MapGet("/users/{userId:guid}/authorized-organizations/{organizationId:guid}", async (
            Guid userId,
            Guid organizationId,
            GetAuthorizedConsumerOrganizations useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.GetByIdAsync(
                PlatformUserId.From(userId),
                PlatformOrganizationId.From(organizationId),
                ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        group.MapPost("/identities/resolve-public-id", async (
            InternalResolvePublicUserRequest body,
            ResolveInternalPersonalPublicUser useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(body, ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        });

        return app;
    }

    private static async ValueTask<object?> EnforceInternalServiceTokenAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var http = context.HttpContext;
        var configuration = http.RequestServices.GetRequiredService<IConfiguration>();

        var configuredToken = ResolveConfiguredInternalToken(configuration);
        if (string.IsNullOrWhiteSpace(configuredToken) || configuredToken.Length < 32)
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.unconfigured",
                "Internal service-to-service authentication is not configured or does not meet minimum 32-character secret strength.",
                StatusCodes.Status503ServiceUnavailable);
        }

        var presentedToken = ExtractPresentedServiceToken(http.Request);
        if (string.IsNullOrWhiteSpace(presentedToken) || !FixedTimeTokenEquals(configuredToken, presentedToken))
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.unauthorized",
                "Valid internal service credentials are required.",
                StatusCodes.Status401Unauthorized);
        }

        return await next(context).ConfigureAwait(false);
    }

    private static string? ResolveConfiguredInternalToken(IConfiguration configuration)
    {
        var primary = configuration["PlatformAuth:InternalServiceToken"]?.Trim();
        if (!string.IsNullOrWhiteSpace(primary))
        {
            return primary;
        }

        var secondary = configuration["PlatformInternalAuth:ServiceToken"]?.Trim();
        if (!string.IsNullOrWhiteSpace(secondary))
        {
            return secondary;
        }

        var workerAlias = configuration["PlatformAuth:WorkerServiceToken"]?.Trim();
        return string.IsNullOrWhiteSpace(workerAlias) ? null : workerAlias;
    }

    private static string? ExtractPresentedServiceToken(HttpRequest request)
    {
        var internalHeader = request.Headers["X-ExItS-Internal-Token"].FirstOrDefault()?.Trim();
        if (!string.IsNullOrWhiteSpace(internalHeader))
        {
            return internalHeader;
        }

        var auth = request.Headers.Authorization.ToString();
        if (string.IsNullOrWhiteSpace(auth))
        {
            return null;
        }

        const string servicePrefix = "ExItSService ";
        if (auth.StartsWith(servicePrefix, StringComparison.OrdinalIgnoreCase))
        {
            var token = auth[servicePrefix.Length..].Trim();
            return token.Length == 0 ? null : token;
        }

        const string bearerPrefix = "Bearer ";
        if (auth.StartsWith(bearerPrefix, StringComparison.OrdinalIgnoreCase))
        {
            var token = auth[bearerPrefix.Length..].Trim();
            return token.Length == 0 ? null : token;
        }

        return null;
    }

    private static bool FixedTimeTokenEquals(string expected, string actual)
    {
        var expectedHash = SHA256.HashData(Encoding.UTF8.GetBytes(expected));
        var actualHash = SHA256.HashData(Encoding.UTF8.GetBytes(actual));
        return CryptographicOperations.FixedTimeEquals(expectedHash, actualHash);
    }
}

using System.Security.Cryptography;
using System.Text;
using System.Threading.RateLimiting;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;

namespace ExItS.Platform.Api.Identity;

internal sealed class InternalServiceConcurrencyGate : IDisposable
{
    private readonly ConcurrencyLimiter _generalLimiter;
    private readonly ConcurrencyLimiter _introspectLimiter;

    public InternalServiceConcurrencyGate(int maxGeneralConcurrency, int maxIntrospectConcurrency)
    {
        _generalLimiter = new ConcurrencyLimiter(new ConcurrencyLimiterOptions
        {
            PermitLimit = maxGeneralConcurrency,
            QueueLimit = 0
        });
        _introspectLimiter = new ConcurrencyLimiter(new ConcurrencyLimiterOptions
        {
            PermitLimit = maxIntrospectConcurrency,
            QueueLimit = 0
        });
    }

    public RateLimitLease AcquireGeneral() => _generalLimiter.AttemptAcquire(1);

    public RateLimitLease AcquireIntrospect() => _introspectLimiter.AttemptAcquire(1);

    public void Dispose()
    {
        _generalLimiter.Dispose();
        _introspectLimiter.Dispose();
    }
}

internal sealed record InternalIntrospectAccessTokenRequest(string? Token);

internal static class PlatformInternalIdentityEndpoints
{
    public const string InternalRoutePrefix = "/api/v1/platform/internal";
    public const string InternalServiceHeaderName = "X-ExItS-Internal-Service";

    private const string AuthStatusItemKey = "ExItS.InternalServiceAuthStatus";
    private const string IntrospectRouteSuffix = "/auth/introspect";

    private static readonly HashSet<string> AllowedServicePartitionKeys = new(StringComparer.OrdinalIgnoreCase)
    {
        "consumer-api",
        "consumer-worker",
        "platform-api",
        "platform-worker",
        "pos-api"
    };

    private enum InternalServiceAuthStatus
    {
        Unconfigured = 0,
        Unauthorized = 1,
        Authenticated = 2
    }

    public static IEndpointRouteBuilder MapPlatformInternalIdentityEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup(InternalRoutePrefix)
            .AllowAnonymous()
            .AddEndpointFilter(EnforceInternalServiceTokenAsync);

        // Narrowly authorized S2S Bearer token introspection:
        // Only evaluates opaque access-token validity, authoritative accountClass, profile, org binding, and suspension.
        group.MapPost(IntrospectRouteSuffix, async (
            InternalIntrospectAccessTokenRequest? body,
            IntrospectPlatformAccessToken useCase,
            CancellationToken ct) =>
        {
            var dto = await useCase.ExecuteAsync(body?.Token, ct).ConfigureAwait(false);
            return Results.Ok(dto);
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SIntrospectRateLimitPolicy);

        group.MapGet("/identities/{userId:guid}/eligibility", async (
            Guid userId,
            GetInternalIdentityEligibility useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(PlatformUserId.From(userId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SRateLimitPolicy);

        group.MapPut("/identities/{userId:guid}/personal-identity", async (
            Guid userId,
            InternalUpdatePersonalIdentityRequest body,
            UpdateInternalPersonalIdentity useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(PlatformUserId.From(userId), body, ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SRateLimitPolicy);

        group.MapGet("/users/{userId:guid}/authorized-organizations", async (
            Guid userId,
            GetAuthorizedConsumerOrganizations useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ListAsync(PlatformUserId.From(userId), ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, items => Results.Ok(new { items }));
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SRateLimitPolicy);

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
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SRateLimitPolicy);

        group.MapPost("/identities/resolve-public-id", async (
            InternalResolvePublicUserRequest body,
            ResolveInternalPersonalPublicUser useCase,
            CancellationToken ct) =>
        {
            var result = await useCase.ExecuteAsync(body, ct).ConfigureAwait(false);
            return PlatformApiResults.FromResult(result, dto => Results.Ok(dto));
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SRateLimitPolicy);

        return app;
    }

    internal static bool IsAuthenticatedInternalServiceRequest(HttpContext http) =>
        http.Request.Path.StartsWithSegments(InternalRoutePrefix)
        && EvaluateServiceAuthentication(http) == InternalServiceAuthStatus.Authenticated;

    internal static string ResolveServicePartitionKey(HttpContext http)
    {
        var raw = http.Request.Headers[InternalServiceHeaderName].FirstOrDefault()?.Trim();
        if (!string.IsNullOrWhiteSpace(raw) && AllowedServicePartitionKeys.Contains(raw))
        {
            return raw.ToLowerInvariant();
        }

        return "internal-default";
    }

    private static InternalServiceAuthStatus EvaluateServiceAuthentication(HttpContext http)
    {
        if (http.Items.TryGetValue(AuthStatusItemKey, out var cached)
            && cached is InternalServiceAuthStatus existing)
        {
            return existing;
        }

        var configuration = http.RequestServices.GetRequiredService<IConfiguration>();
        var configuredToken = ResolveConfiguredInternalToken(configuration);
        var previousToken = configuration["PlatformAuth:InternalServiceTokenPrevious"]?.Trim();
        InternalServiceAuthStatus status;
        if (string.IsNullOrWhiteSpace(configuredToken) || configuredToken.Length < 32)
        {
            status = InternalServiceAuthStatus.Unconfigured;
        }
        else
        {
            var presentedToken = ExtractPresentedServiceToken(http.Request);
            var matchesCurrent = !string.IsNullOrWhiteSpace(presentedToken) && FixedTimeTokenEquals(configuredToken, presentedToken);
            var matchesPrevious = !string.IsNullOrWhiteSpace(previousToken)
                && previousToken.Length >= 32
                && !string.IsNullOrWhiteSpace(presentedToken)
                && FixedTimeTokenEquals(previousToken, presentedToken);
            status = matchesCurrent || matchesPrevious
                ? InternalServiceAuthStatus.Authenticated
                : InternalServiceAuthStatus.Unauthorized;
        }

        http.Items[AuthStatusItemKey] = status;
        return status;
    }

    internal static async ValueTask<object?> EnforceInternalServiceTokenAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var http = context.HttpContext;
        var authStatus = EvaluateServiceAuthentication(http);
        if (authStatus == InternalServiceAuthStatus.Unconfigured)
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.unconfigured",
                "Internal service-to-service authentication is not configured or does not meet minimum 32-character secret strength.",
                StatusCodes.Status503ServiceUnavailable);
        }

        if (authStatus != InternalServiceAuthStatus.Authenticated)
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.unauthorized",
                "Valid internal service credentials are required.",
                StatusCodes.Status401Unauthorized);
        }

        var concurrencyGate = http.RequestServices.GetService<InternalServiceConcurrencyGate>();
        if (concurrencyGate is null)
        {
            return await next(context).ConfigureAwait(false);
        }

        var isIntrospect = http.Request.Path.Value?.EndsWith(IntrospectRouteSuffix, StringComparison.OrdinalIgnoreCase) == true;
        using var lease = isIntrospect ? concurrencyGate.AcquireIntrospect() : concurrencyGate.AcquireGeneral();
        if (!lease.IsAcquired)
        {
            http.Response.Headers.RetryAfter = "1";
            return PlatformApiResults.Problem(
                "platform.rate_limit.exceeded",
                "Internal service concurrency limit exceeded. Retry shortly.",
                StatusCodes.Status429TooManyRequests);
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

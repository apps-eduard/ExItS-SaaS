using System.Security.Cryptography;
using System.Text;
using System.Threading.RateLimiting;
using ExItS.Consumer.Infrastructure.Persistence;
using ExItS.Consumer.Infrastructure.Workflows;
using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Api.Security;

internal static class ConsumerInternalWorkflowEndpoints
{
    public const string InternalRoutePrefix = "/api/v1/internal/workflows";
    public const string InternalServiceHeaderName = "X-ExItS-Internal-Service";
    public const string InternalScopeHeaderName = "X-ExItS-Internal-Scope";

    private const string AuthStatusItemKey = "ExItS.Consumer.InternalServiceAuthStatus";

    private static readonly HashSet<string> AllowedCallerServices = new(StringComparer.OrdinalIgnoreCase)
    {
        "platform-api",
        "platform-worker"
    };

    private static readonly Dictionary<string, string> RequiredScopes = new(StringComparer.OrdinalIgnoreCase)
    {
        ["/utang-source/read"] = "consumer.workflow.source.read",
        ["/utang-source/reserve"] = "consumer.workflow.source.reserve",
        ["/utang-source/apply-disposition"] = "consumer.workflow.source.dispose",
        ["/events"] = "consumer.workflow.events.receive",
        ["/organization-blocks/"] = "consumer.workflow.blocks.read"
    };

    private enum InternalServiceAuthStatus
    {
        Unconfigured = 0,
        Unauthorized = 1,
        Authenticated = 2
    }

    public static IEndpointRouteBuilder MapConsumerInternalWorkflowEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup(InternalRoutePrefix)
            .AllowAnonymous()
            .AddEndpointFilter(EnforceInternalWorkflowAuthAsync)
            .RequireRateLimiting(ConsumerInternalWorkflowRateLimiting.AuthenticatedPolicy);

        group.MapPost("/utang-source/read", async (
            ConsumerUtangSourceQuery query,
            ConsumerUtangMigrationSourceHandler handler,
            CancellationToken ct) =>
        {
            var snapshot = await handler.ReadAsync(query, ct).ConfigureAwait(false);
            return snapshot is null ? Results.NotFound() : Results.Ok(snapshot);
        });

        group.MapPost("/utang-source/reserve", async (
            ConsumerUtangSourceCommand command,
            ConsumerUtangMigrationSourceHandler handler,
            CancellationToken ct) =>
        {
            var reserved = await handler.ReserveAsync(command, ct).ConfigureAwait(false);
            return reserved ? Results.Ok() : Results.Conflict();
        });

        group.MapPost("/utang-source/apply-disposition", async (
            ConsumerUtangSourceCommand command,
            ConsumerUtangMigrationSourceHandler handler,
            CancellationToken ct) =>
        {
            var applied = await handler.ApplyDispositionAsync(command, ct).ConfigureAwait(false);
            return applied ? Results.Ok() : Results.Conflict();
        });

        group.MapPost("/events", async (
            ConsumerWorkflowEvent message,
            ConsumerWorkflowReceiver receiver,
            CancellationToken ct) =>
        {
            await receiver.ReceiveAsync(message, ct).ConfigureAwait(false);
            return Results.Ok(new { accepted = true, eventId = message.EventId });
        });

        group.MapGet("/organization-blocks/{personalUserIdentityId:guid}/{organizationId:guid}", async (
            Guid personalUserIdentityId,
            Guid organizationId,
            ConsumerDbContext db,
            CancellationToken ct) =>
        {
            var blocked = await db.PersonalOrganizationConnectionBlocks
                .AsNoTracking()
                .AnyAsync(
                    x => x.PersonalUserIdentityId == personalUserIdentityId
                         && x.OrganizationId == organizationId
                         && x.Status == "Active",
                    ct)
                .ConfigureAwait(false);
            return Results.Ok(new { blocked });
        });

        return app;
    }

    internal static bool IsAuthenticatedInternalServiceRequest(HttpContext http) =>
        http.Request.Path.StartsWithSegments(InternalRoutePrefix)
        && EvaluateServiceAuthentication(http) == InternalServiceAuthStatus.Authenticated;

    private static async ValueTask<object?> EnforceInternalWorkflowAuthAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var http = context.HttpContext;
        if (!IsSecureTransport(http))
        {
            return Results.Json(
                new { code = "consumer.internal_auth.https_required", message = "Internal workflow calls require HTTPS." },
                statusCode: StatusCodes.Status403Forbidden);
        }

        var authStatus = EvaluateServiceAuthentication(http);
        if (authStatus == InternalServiceAuthStatus.Unconfigured)
        {
            return Results.Json(
                new { code = "consumer.internal_auth.unconfigured", message = "Internal service-to-service authentication is not configured." },
                statusCode: StatusCodes.Status503ServiceUnavailable);
        }

        if (authStatus != InternalServiceAuthStatus.Authenticated)
        {
            return Results.Json(
                new { code = "consumer.internal_auth.unauthorized", message = "Valid internal service credentials are required." },
                statusCode: StatusCodes.Status401Unauthorized);
        }

        var service = http.Request.Headers[InternalServiceHeaderName].FirstOrDefault()?.Trim();
        if (string.IsNullOrWhiteSpace(service) || !AllowedCallerServices.Contains(service))
        {
            return Results.Json(
                new { code = "consumer.internal_auth.forbidden_service", message = "The calling service is not authorized for Consumer workflows." },
                statusCode: StatusCodes.Status403Forbidden);
        }

        if (!HasRequiredScope(http))
        {
            return Results.Json(
                new { code = "consumer.internal_auth.forbidden_scope", message = "The calling service scope is not authorized for this workflow operation." },
                statusCode: StatusCodes.Status403Forbidden);
        }

        var gate = http.RequestServices.GetService<ConsumerInternalWorkflowConcurrencyGate>();
        if (gate is not null)
        {
            using var lease = gate.Acquire();
            if (!lease.IsAcquired)
            {
                http.Response.Headers.RetryAfter = "1";
                return Results.Json(
                    new { code = "consumer.rate_limit.exceeded", message = "Internal workflow concurrency limit exceeded." },
                    statusCode: StatusCodes.Status429TooManyRequests);
            }

            return await next(context).ConfigureAwait(false);
        }

        return await next(context).ConfigureAwait(false);
    }

    private static bool HasRequiredScope(HttpContext http)
    {
        var presented = http.Request.Headers[InternalScopeHeaderName].FirstOrDefault()?.Trim();
        if (string.IsNullOrWhiteSpace(presented))
        {
            return false;
        }

        var path = http.Request.Path.Value ?? string.Empty;
        foreach (var pair in RequiredScopes)
        {
            if (path.Contains(pair.Key, StringComparison.OrdinalIgnoreCase)
                && string.Equals(presented, pair.Value, StringComparison.Ordinal))
            {
                return true;
            }
        }

        return false;
    }

    private static bool IsSecureTransport(HttpContext http)
    {
        var env = http.RequestServices.GetRequiredService<IHostEnvironment>();
        if (env.IsDevelopment() || env.IsEnvironment("Testing"))
        {
            return true;
        }

        return http.Request.IsHttps;
    }

    private static InternalServiceAuthStatus EvaluateServiceAuthentication(HttpContext http)
    {
        if (http.Items.TryGetValue(AuthStatusItemKey, out var cached)
            && cached is InternalServiceAuthStatus existing)
        {
            return existing;
        }

        var configuration = http.RequestServices.GetRequiredService<IConfiguration>();
        var current = ResolveConfiguredToken(configuration, previous: false);
        var previous = ResolveConfiguredToken(configuration, previous: true);
        InternalServiceAuthStatus status;
        if (string.IsNullOrWhiteSpace(current) || current.Length < 32)
        {
            status = InternalServiceAuthStatus.Unconfigured;
        }
        else
        {
            var presented = ExtractPresentedServiceToken(http.Request);
            var matchesCurrent = !string.IsNullOrWhiteSpace(presented) && FixedTimeTokenEquals(current, presented);
            var matchesPrevious = !string.IsNullOrWhiteSpace(previous)
                && previous.Length >= 32
                && !string.IsNullOrWhiteSpace(presented)
                && FixedTimeTokenEquals(previous, presented);
            status = matchesCurrent || matchesPrevious
                ? InternalServiceAuthStatus.Authenticated
                : InternalServiceAuthStatus.Unauthorized;
        }

        http.Items[AuthStatusItemKey] = status;
        return status;
    }

    private static string? ResolveConfiguredToken(IConfiguration configuration, bool previous)
    {
        if (previous)
        {
            var prior = configuration["PlatformAuth:InternalServiceTokenPrevious"]?.Trim();
            return string.IsNullOrWhiteSpace(prior) ? null : prior;
        }

        var primary = configuration["PlatformAuth:InternalServiceToken"]?.Trim();
        if (!string.IsNullOrWhiteSpace(primary))
        {
            return primary;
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

internal sealed class ConsumerInternalWorkflowConcurrencyGate : IDisposable
{
    private readonly ConcurrencyLimiter _limiter;

    public ConsumerInternalWorkflowConcurrencyGate(int maxConcurrency)
    {
        _limiter = new ConcurrencyLimiter(new ConcurrencyLimiterOptions
        {
            PermitLimit = Math.Max(4, maxConcurrency),
            QueueLimit = 0
        });
    }

    public RateLimitLease Acquire() => _limiter.AttemptAcquire(1);

    public void Dispose() => _limiter.Dispose();
}

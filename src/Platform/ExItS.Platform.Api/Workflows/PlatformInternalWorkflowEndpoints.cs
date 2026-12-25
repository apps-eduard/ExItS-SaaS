using ExItS.Platform.Api.Common;
using ExItS.Platform.Api.Identity;
using ExItS.Platform.Application.Workflows;

namespace ExItS.Platform.Api.Workflows;

internal static class PlatformInternalWorkflowEndpoints
{
    public static IEndpointRouteBuilder MapPlatformInternalWorkflowEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup(PlatformInternalIdentityEndpoints.InternalRoutePrefix)
            .AllowAnonymous()
            .AddEndpointFilter(PlatformInternalIdentityEndpoints.EnforceInternalServiceTokenAsync)
            .AddEndpointFilter(EnforceWorkflowCallerAsync);

        group.MapPost("/workflows/consumer-events", async (
            InboundConsumerWorkflowEvent message,
            ReceiveConsumerWorkflowEvent receiver,
            CancellationToken ct) =>
        {
            try
            {
                var accepted = await receiver.ReceiveAsync(message, ct).ConfigureAwait(false);
                return Results.Ok(new { accepted, eventId = message.EventId });
            }
            catch (InvalidOperationException ex)
            {
                return PlatformApiResults.Problem(
                    "platform.workflow.invalid_event",
                    ex.Message,
                    StatusCodes.Status400BadRequest);
            }
        })
        .RequireRateLimiting(PlatformSecurityPipeline.InternalS2SRateLimitPolicy);

        return app;
    }

    private static async ValueTask<object?> EnforceWorkflowCallerAsync(
        EndpointFilterInvocationContext context,
        EndpointFilterDelegate next)
    {
        var http = context.HttpContext;
        if (!PlatformInternalIdentityEndpoints.IsAuthenticatedInternalServiceRequest(http))
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.unauthorized",
                "Valid internal service credentials are required.",
                StatusCodes.Status401Unauthorized);
        }

        var service = http.Request.Headers[PlatformInternalIdentityEndpoints.InternalServiceHeaderName]
            .FirstOrDefault()?.Trim();
        if (!string.Equals(service, "consumer-api", StringComparison.OrdinalIgnoreCase)
            && !string.Equals(service, "consumer-worker", StringComparison.OrdinalIgnoreCase))
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.forbidden_service",
                "The calling service is not authorized for Platform workflow receipt.",
                StatusCodes.Status403Forbidden);
        }

        var scope = http.Request.Headers["X-ExItS-Internal-Scope"].FirstOrDefault()?.Trim();
        if (!string.Equals(scope, "platform.workflow.events.receive", StringComparison.Ordinal))
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.forbidden_scope",
                "The calling service scope is not authorized for this workflow operation.",
                StatusCodes.Status403Forbidden);
        }

        if (!IsSecureTransport(http))
        {
            return PlatformApiResults.Problem(
                "platform.internal_auth.https_required",
                "Internal workflow calls require HTTPS.",
                StatusCodes.Status403Forbidden);
        }

        return await next(context).ConfigureAwait(false);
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
}

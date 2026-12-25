using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

namespace ExItS.Consumer.Api.Security;

internal static class ConsumerInternalWorkflowRateLimiting
{
    public const string AuthenticatedPolicy = "consumer-internal-s2s";

    public static IServiceCollection AddConsumerInternalWorkflowRateLimiting(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddSingleton(_ => new ConsumerInternalWorkflowConcurrencyGate(
            configuration.GetValue("ConsumerInternalAuth:MaxConcurrentRequests", 64)));

        var authenticatedPerMinute = Math.Max(
            60,
            configuration.GetValue("ConsumerInternalAuth:PermitLimitPerMinute", 2_400));
        var localValidation = configuration.GetValue("LocalValidation:Enabled", false);
        if (localValidation)
        {
            authenticatedPerMinute = Math.Max(authenticatedPerMinute, 20_000);
        }

        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = async (context, token) =>
            {
                context.HttpContext.Response.Headers.RetryAfter = "1";
                await context.HttpContext.Response.WriteAsJsonAsync(
                    new { code = "consumer.rate_limit.exceeded", message = "Internal workflow rate limit exceeded." },
                    token).ConfigureAwait(false);
            };

            options.AddPolicy(AuthenticatedPolicy, httpContext =>
            {
                if (!ConsumerInternalWorkflowEndpoints.IsAuthenticatedInternalServiceRequest(httpContext))
                {
                    return RateLimitPartition.GetNoLimiter("consumer-internal-unauth-handled-by-global");
                }

                var service = httpContext.Request.Headers[ConsumerInternalWorkflowEndpoints.InternalServiceHeaderName]
                    .FirstOrDefault()?.Trim().ToLowerInvariant();
                var partition = string.IsNullOrWhiteSpace(service) ? "internal-default" : service;
                return RateLimitPartition.GetFixedWindowLimiter(
                    "consumer-internal-s2s:" + partition,
                    _ => new FixedWindowRateLimiterOptions
                    {
                        AutoReplenishment = true,
                        PermitLimit = authenticatedPerMinute,
                        Window = TimeSpan.FromMinutes(1),
                        QueueLimit = 0
                    });
            });

            options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(httpContext =>
            {
                if (!httpContext.Request.Path.StartsWithSegments(ConsumerInternalWorkflowEndpoints.InternalRoutePrefix))
                {
                    return RateLimitPartition.GetNoLimiter("consumer-non-internal");
                }

                if (ConsumerInternalWorkflowEndpoints.IsAuthenticatedInternalServiceRequest(httpContext))
                {
                    return RateLimitPartition.GetNoLimiter("consumer-authenticated-internal-s2s");
                }

                var ip = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
                return RateLimitPartition.GetFixedWindowLimiter(
                    "consumer-internal-unauth:" + ip,
                    _ => new FixedWindowRateLimiterOptions
                    {
                        AutoReplenishment = true,
                        PermitLimit = localValidation ? 2_000 : 60,
                        Window = TimeSpan.FromMinutes(15),
                        QueueLimit = 0
                    });
            });
        });

        return services;
    }
}

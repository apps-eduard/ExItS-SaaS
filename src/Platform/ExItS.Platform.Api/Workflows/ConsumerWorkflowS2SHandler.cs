using System.Net.Http.Headers;

namespace ExItS.Platform.Api.Workflows;

internal sealed class ConsumerWorkflowS2SHandler(IConfiguration configuration) : DelegatingHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var token = configuration["PlatformAuth:InternalServiceToken"]?.Trim()
            ?? configuration["PlatformAuth:WorkerServiceToken"]?.Trim();
        if (string.IsNullOrWhiteSpace(token) || token.Length < 32)
        {
            throw new InvalidOperationException("Consumer workflow HTTP bridge requires a configured internal service token.");
        }

        request.Headers.Remove("X-ExItS-Internal-Token");
        request.Headers.Remove("X-ExItS-Internal-Service");
        request.Headers.Remove("X-ExItS-Internal-Scope");
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", token);
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "platform-api");
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Scope", ResolveScope(request));
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return base.SendAsync(request, cancellationToken);
    }

    private static string ResolveScope(HttpRequestMessage request)
    {
        var path = request.RequestUri?.IsAbsoluteUri == true
            ? request.RequestUri.AbsolutePath
            : request.RequestUri?.OriginalString ?? string.Empty;
        if (path.Contains("/utang-source/read", StringComparison.OrdinalIgnoreCase))
        {
            return "consumer.workflow.source.read";
        }

        if (path.Contains("/utang-source/reserve", StringComparison.OrdinalIgnoreCase))
        {
            return "consumer.workflow.source.reserve";
        }

        if (path.Contains("/utang-source/apply-disposition", StringComparison.OrdinalIgnoreCase))
        {
            return "consumer.workflow.source.dispose";
        }

        if (path.Contains("/organization-blocks/", StringComparison.OrdinalIgnoreCase))
        {
            return "consumer.workflow.blocks.read";
        }

        return "consumer.workflow.events.receive";
    }
}

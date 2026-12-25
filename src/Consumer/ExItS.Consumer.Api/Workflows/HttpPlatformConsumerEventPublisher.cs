using System.Net.Http.Json;
using ExItS.Consumer.Infrastructure.Workflows;

namespace ExItS.Consumer.Api.Workflows;

internal sealed class HttpPlatformConsumerEventPublisher(HttpClient httpClient, IConfiguration configuration)
    : IConsumerEventPublisher
{
    public async Task PublishAsync(ConsumerWorkflowEvent message, CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "api/v1/platform/internal/workflows/consumer-events")
        {
            Content = JsonContent.Create(new
            {
                eventId = message.EventId,
                eventType = message.EventType,
                aggregateId = message.AggregateId,
                payloadJson = message.PayloadJson
            })
        };

        var token = configuration["PlatformAuth:InternalServiceToken"]?.Trim()
            ?? configuration["PlatformAuth:WorkerServiceToken"]?.Trim();
        if (string.IsNullOrWhiteSpace(token) || token.Length < 32)
        {
            throw new InvalidOperationException("Consumer workflow publication requires a configured internal service token.");
        }

        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Token", token);
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Service", "consumer-worker");
        request.Headers.TryAddWithoutValidation("X-ExItS-Internal-Scope", "platform.workflow.events.receive");
        request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);

        using var response = await httpClient.SendAsync(request, cancellationToken).ConfigureAwait(false);
        response.EnsureSuccessStatusCode();
    }
}

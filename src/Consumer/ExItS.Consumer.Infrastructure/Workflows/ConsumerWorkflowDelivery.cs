using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace ExItS.Consumer.Infrastructure.Workflows;

public sealed record ConsumerWorkflowEvent(Guid EventId, string EventType, Guid AggregateId, string PayloadJson);

public interface IConsumerEventPublisher
{
    /// <summary>Return only after durable acceptance. Retries use the same EventId.</summary>
    Task PublishAsync(ConsumerWorkflowEvent message, CancellationToken cancellationToken);
}

public static class ConsumerWorkflowDelivery
{
    /// <summary>The host supplies its own transport. No worker or fallback publisher is installed.</summary>
    public static IServiceCollection AddConsumerWorkflowDelivery(this IServiceCollection services)
    {
        services.TryAddScoped<ConsumerOutboxProcessor>();
        services.TryAddScoped<ConsumerWorkflowReceiver>();
        services.TryAddScoped<ConsumerUtangMigrationSourceHandler>();
        return services;
    }
}

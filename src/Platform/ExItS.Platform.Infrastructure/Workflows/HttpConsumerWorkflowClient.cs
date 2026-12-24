using System.Net;
using System.Net.Http.Json;
using ExItS.Platform.Application.Workflows;
using Microsoft.Extensions.DependencyInjection;

namespace ExItS.Platform.Infrastructure.Workflows;

/// <summary>
/// Cross-service HTTP adapter for Consumer source authority and workflow event publication.
/// Registered explicitly when authenticated Consumer workflow endpoints are configured in B7.5.
/// </summary>
public sealed class HttpConsumerWorkflowClient(HttpClient httpClient)
    : IConsumerUtangMigrationSourceStore, IConsumerWorkflowPublisher
{
    public async Task<MigrationSourceSnapshot?> ReadAsync(
        ConsumerSourceQuery query,
        CancellationToken cancellationToken)
    {
        using var response = await httpClient
            .PostAsJsonAsync("/api/v1/internal/workflows/utang-source/read", query, cancellationToken)
            .ConfigureAwait(false);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.EnsureSuccessStatusCode();
        return await response.Content
            .ReadFromJsonAsync<MigrationSourceSnapshot>(cancellationToken)
            .ConfigureAwait(false);
    }

    public async Task<bool> ReserveAsync(
        ConsumerSourceCommand command,
        CancellationToken cancellationToken)
    {
        using var response = await httpClient
            .PostAsJsonAsync("/api/v1/internal/workflows/utang-source/reserve", command, cancellationToken)
            .ConfigureAwait(false);
        if (response.StatusCode == HttpStatusCode.Conflict)
        {
            return false;
        }

        response.EnsureSuccessStatusCode();
        return true;
    }

    public async Task<bool> ApplyDispositionAsync(
        ConsumerSourceCommand command,
        CancellationToken cancellationToken)
    {
        using var response = await httpClient
            .PostAsJsonAsync("/api/v1/internal/workflows/utang-source/apply-disposition", command, cancellationToken)
            .ConfigureAwait(false);
        if (response.StatusCode == HttpStatusCode.Conflict)
        {
            return false;
        }

        response.EnsureSuccessStatusCode();
        return true;
    }

    public async Task PublishAsync(
        PlatformOutboxMessage message,
        CancellationToken cancellationToken)
    {
        using var response = await httpClient
            .PostAsJsonAsync(
                "/api/v1/internal/workflows/events",
                new
                {
                    eventId = message.EventId,
                    eventType = message.EventType,
                    aggregateId = message.AggregateId,
                    payloadJson = message.PayloadJson
                },
                cancellationToken)
            .ConfigureAwait(false);
        response.EnsureSuccessStatusCode();
    }
}

public static class HttpConsumerWorkflowServiceCollectionExtensions
{
    public static IServiceCollection AddHttpConsumerWorkflowBridge(
        this IServiceCollection services,
        Func<IServiceProvider, HttpClient> clientFactory)
    {
        ArgumentNullException.ThrowIfNull(services);
        ArgumentNullException.ThrowIfNull(clientFactory);
        services.AddScoped(sp => new HttpConsumerWorkflowClient(clientFactory(sp)));
        services.AddScoped<IConsumerUtangMigrationSourceStore>(sp => sp.GetRequiredService<HttpConsumerWorkflowClient>());
        services.AddScoped<IConsumerWorkflowPublisher>(sp => sp.GetRequiredService<HttpConsumerWorkflowClient>());
        return services;
    }
}

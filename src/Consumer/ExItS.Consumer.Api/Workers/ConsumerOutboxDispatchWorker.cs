using ExItS.Consumer.Infrastructure.Workflows;

namespace ExItS.Consumer.Api.Workers;

internal sealed class ConsumerOutboxDispatchWorker(
    IServiceScopeFactory scopeFactory,
    IConfiguration configuration,
    ILogger<ConsumerOutboxDispatchWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!ConsumerReminderDeliveryWorker.IsEnabled(configuration))
        {
            return;
        }

        var intervalSeconds = Math.Max(5, configuration.GetValue("ConsumerWorkers:OutboxIntervalSeconds", 5));
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(intervalSeconds));
        while (await timer.WaitForNextTickAsync(stoppingToken).ConfigureAwait(false))
        {
            try
            {
                await using var scope = scopeFactory.CreateAsyncScope();
                var processor = scope.ServiceProvider.GetRequiredService<ConsumerOutboxProcessor>();
                await processor.DispatchAsync(DateTimeOffset.UtcNow, stoppingToken).ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogWarning(ex, "Consumer outbox dispatch failed closed and will retry.");
            }
        }
    }
}

using ExItS.Consumer.Application;

namespace ExItS.Consumer.Api.Workers;

public sealed class ConsumerReminderDeliveryWorker(
    IServiceScopeFactory scopeFactory,
    IConfiguration configuration,
    ILogger<ConsumerReminderDeliveryWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!configuration.GetValue("ConsumerWorkers:Enabled", true))
        {
            logger.LogInformation("Consumer reminder worker is disabled.");
            return;
        }

        var workerId = $"{Environment.MachineName}:{Guid.NewGuid():N}";
        logger.LogInformation("Consumer reminder delivery worker started.");
        while (!stoppingToken.IsCancellationRequested)
        {
            var delivered = 0;
            try
            {
                await using var scope = scopeFactory.CreateAsyncScope();
                var store = scope.ServiceProvider.GetRequiredService<IConsumerStore>();
                delivered = await store.DeliverDueWorkAsync(workerId, DateTimeOffset.UtcNow, 50, stoppingToken)
                    .ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Consumer reminder worker iteration failed.");
            }

            try
            {
                await Task.Delay(delivered > 0 ? TimeSpan.FromSeconds(5) : TimeSpan.FromSeconds(30), stoppingToken)
                    .ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
        }
    }
}

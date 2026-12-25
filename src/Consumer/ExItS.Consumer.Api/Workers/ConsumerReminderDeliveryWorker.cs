using ExItS.Consumer.Application;

namespace ExItS.Consumer.Api.Workers;

internal sealed class ConsumerReminderDeliveryWorker(
    IServiceScopeFactory scopeFactory,
    IConfiguration configuration,
    ILogger<ConsumerReminderDeliveryWorker> logger) : BackgroundService
{
    private readonly string _workerId = $"consumer-worker-{Environment.MachineName}-{Guid.NewGuid():N}"[..40];

    public static void ValidateConfigurationOrThrow(IConfiguration configuration)
    {
        if (configuration["Consumer:EnableWorkers"] is not null)
        {
            throw new InvalidOperationException(
                "Configuration key 'Consumer:EnableWorkers' is invalid; use 'ConsumerWorkers:Enabled'.");
        }
    }

    public static bool IsEnabled(IConfiguration configuration)
    {
        ValidateConfigurationOrThrow(configuration);
        return configuration.GetValue("ConsumerWorkers:Enabled", true);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!IsEnabled(configuration))
        {
            return;
        }

        var intervalSeconds = Math.Max(5, configuration.GetValue("ConsumerWorkers:IntervalSeconds", 30));
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(intervalSeconds));
        while (await timer.WaitForNextTickAsync(stoppingToken).ConfigureAwait(false))
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var store = scope.ServiceProvider.GetRequiredService<IConsumerStore>();
                await store.DeliverDueWorkAsync(_workerId, DateTimeOffset.UtcNow, 50, stoppingToken)
                    .ConfigureAwait(false);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                return;
            }
            catch (Exception ex)
            {
                logger.LogWarning(ex, "Consumer reminder delivery tick failed without exposing customer data.");
            }
        }
    }
}

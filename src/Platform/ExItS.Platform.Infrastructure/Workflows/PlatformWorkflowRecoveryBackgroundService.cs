using ExItS.Platform.Application.Personal;
using ExItS.Platform.Application.Workflows;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace ExItS.Platform.Infrastructure.Workflows;

internal sealed class PlatformWorkflowRecoveryBackgroundService(
    IServiceScopeFactory scopeFactory,
    ILogger<PlatformWorkflowRecoveryBackgroundService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await Task.Delay(TimeSpan.FromSeconds(15), stoppingToken).ConfigureAwait(false);
            }
            catch (OperationCanceledException)
            {
                break;
            }

            try
            {
                await using var scope = scopeFactory.CreateAsyncScope();
                var recover = scope.ServiceProvider.GetRequiredService<RecoverPersonalUtangMigrations>();
                var dispatch = scope.ServiceProvider.GetRequiredService<DispatchPlatformOutbox>();
                await recover.ExecuteAsync(stoppingToken).ConfigureAwait(false);
                await dispatch.ExecuteAsync(stoppingToken).ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogWarning(ex, "Platform workflow recovery loop failed closed and will retry.");
            }
        }
    }
}

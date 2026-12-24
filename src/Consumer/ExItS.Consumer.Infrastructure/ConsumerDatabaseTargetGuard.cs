using Npgsql;

namespace ExItS.Consumer.Infrastructure;

/// <summary>
/// Refuses Local Validation, unknown, and production-looking Consumer database targets.
/// </summary>
public static class ConsumerDatabaseTargetGuard
{
    public static readonly int[] ForbiddenPorts = [15533, 15534, 5434];

    public static void EnsureDisposableOrDesignTarget(string connectionString)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(connectionString);
        var builder = new NpgsqlConnectionStringBuilder(connectionString);
        if (ForbiddenPorts.Contains(builder.Port))
        {
            throw new InvalidOperationException(
                $"Consumer database operations must not target reserved port {builder.Port}.");
        }

        var database = builder.Database ?? string.Empty;
        if (database.Contains("exits_platform", StringComparison.OrdinalIgnoreCase)
            || database.Contains("exits_pos", StringComparison.OrdinalIgnoreCase)
            || database.Equals("ExItS_Platform", StringComparison.OrdinalIgnoreCase)
            || database.Equals("ExItS_PinoyBusinessPOS", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Consumer database operations must not target Platform or POS databases.");
        }
    }
}

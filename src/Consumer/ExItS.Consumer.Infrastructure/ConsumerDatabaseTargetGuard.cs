using Npgsql;

namespace ExItS.Consumer.Infrastructure;

/// <summary>
/// Refuses Local Validation, unknown, and production-looking Consumer database targets.
/// </summary>
public static class ConsumerDatabaseTargetGuard
{
    public static readonly int[] ForbiddenPorts = [15533, 15534, 5434];

    private static readonly string[] ForbiddenHostSubstrings =
        ["prod.", ".prod", "production", "supabase.co", "rds.amazonaws.com", "neon.tech", "render.com"];

    public static void EnsureDisposableOrDesignTarget(string connectionString)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(connectionString);
        var builder = new NpgsqlConnectionStringBuilder(connectionString);
        if (ForbiddenPorts.Contains(builder.Port))
        {
            throw new InvalidOperationException(
                $"Consumer database operations must not target reserved port {builder.Port}.");
        }

        var host = (builder.Host ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(host))
        {
            throw new InvalidOperationException("Consumer database host is required.");
        }

        if (ForbiddenHostSubstrings.Any(token => host.Contains(token, StringComparison.OrdinalIgnoreCase)))
        {
            throw new InvalidOperationException(
                $"Consumer database operations must not target production-looking host '{host}'.");
        }

        var database = (builder.Database ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(database))
        {
            throw new InvalidOperationException("Consumer database name is required.");
        }

        if (database.Contains("exits_platform", StringComparison.OrdinalIgnoreCase)
            || database.Contains("exits_pos", StringComparison.OrdinalIgnoreCase)
            || database.Equals("ExItS_Platform", StringComparison.OrdinalIgnoreCase)
            || database.Equals("ExItS_PinoyBusinessPOS", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Consumer database operations must not target Platform or POS databases.");
        }

        if (!database.StartsWith("exits_consumer", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                $"Consumer database operations require an explicit Consumer database target starting with 'exits_consumer' (got '{database}').");
        }
    }

    public static void EnsureRuntimeAppTarget(string connectionString)
    {
        EnsureDisposableOrDesignTarget(connectionString);
        var builder = new NpgsqlConnectionStringBuilder(connectionString);
        var username = (builder.Username ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(username)
            || username.Equals("postgres", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException(
                "Consumer runtime persistence must use a least-privilege application role, never the superuser 'postgres'.");
        }
    }
}

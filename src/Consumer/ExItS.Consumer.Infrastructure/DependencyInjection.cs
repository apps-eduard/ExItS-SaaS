using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ExItS.Consumer.Infrastructure;

public static class DependencyInjection
{
    /// <summary>
    /// Consumer pool budget. Platform 32 + POS 48 + Consumer 16 = 96, leaving one usable
    /// slot under PostgreSQL max_connections=100 with 3 reserved. Multi-replica hosts must
    /// divide these budgets or use PgBouncer (R-221).
    /// </summary>
    public const int DefaultMaxPoolSize = 16;

    public static IServiceCollection AddConsumerPersistence(
        this IServiceCollection services,
        IConfiguration config)
    {
        var rawConnectionString = config.GetConnectionString("ConsumerDatabase")
            ?? throw new InvalidOperationException("Connection string 'ConsumerDatabase' is not configured.");
        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(rawConnectionString);
        var connectionString = ApplyDefaultPoolBudget(rawConnectionString, config);

        services.AddDbContext<ConsumerDbContext>(options =>
            ConsumerPersistence.Configure(options, connectionString));

        return services;
    }

    public static string ApplyDefaultPoolBudget(string rawConnectionString, IConfiguration config)
    {
        var maxPoolSize = DefaultMaxPoolSize;
        if (int.TryParse(config["DatabasePool:ConsumerMaxPoolSize"], out var configured))
        {
            maxPoolSize = Math.Clamp(configured, 1, 32);
        }

        return ApplyDefaultPoolBudget(rawConnectionString, maxPoolSize);
    }

    public static string ApplyDefaultPoolBudget(string rawConnectionString, int maxPoolSize)
    {
        if (HasExplicitMaxPoolSize(rawConnectionString))
        {
            return rawConnectionString;
        }

        var builder = new NpgsqlConnectionStringBuilder(rawConnectionString)
        {
            MaxPoolSize = Math.Clamp(maxPoolSize, 1, 32)
        };
        return builder.ConnectionString;
    }

    private static bool HasExplicitMaxPoolSize(string rawConnectionString) =>
        rawConnectionString.Contains("MaxPoolSize", StringComparison.OrdinalIgnoreCase)
        || rawConnectionString.Contains("Maximum Pool Size", StringComparison.OrdinalIgnoreCase);
}

using ExItS.Consumer.Application;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;

namespace ExItS.Consumer.Infrastructure;

public static class DependencyInjection
{
    /// <summary>
    /// Consumer pool budget. Shared-instance single-replica default is Platform 24 + POS 32
    /// + Consumer 12 = 68 of 97 usable connections. Multi-replica hosts must divide these
    /// budgets or use PgBouncer / separate database hosts (R-221).
    /// </summary>
    public const int DefaultMaxPoolSize = 12;

    public static IServiceCollection AddConsumerPersistence(
        this IServiceCollection services,
        IConfiguration config)
    {
        var rawConnectionString = config.GetConnectionString("ConsumerDatabase")
            ?? throw new InvalidOperationException("Connection string 'ConsumerDatabase' is not configured.");
        ConsumerDatabaseTargetGuard.EnsureRuntimeAppTarget(rawConnectionString);
        var connectionString = ApplyDefaultPoolBudget(rawConnectionString, config);

        services.AddDbContext<ConsumerDbContext>(options =>
            ConsumerPersistence.Configure(options, connectionString));
        services.TryAddSingleton<IConsumerExternalNotificationSink>(DisabledConsumerExternalNotificationSink.Instance);
        services.AddScoped<IConsumerStore, ConsumerStore>();

        return services;
    }

    public static string ApplyDefaultPoolBudget(string rawConnectionString, IConfiguration config)
    {
        var maxPoolSize = DefaultMaxPoolSize;
        if (int.TryParse(config["DatabasePool:ConsumerMaxPoolSize"], out var configured))
        {
            maxPoolSize = Math.Clamp(configured, 1, 24);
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
            MaxPoolSize = Math.Clamp(maxPoolSize, 1, 24)
        };
        return builder.ConnectionString;
    }

    private static bool HasExplicitMaxPoolSize(string rawConnectionString) =>
        rawConnectionString.Contains("MaxPoolSize", StringComparison.OrdinalIgnoreCase)
        || rawConnectionString.Contains("Maximum Pool Size", StringComparison.OrdinalIgnoreCase);
}

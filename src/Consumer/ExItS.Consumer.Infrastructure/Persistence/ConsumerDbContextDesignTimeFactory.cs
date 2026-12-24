using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace ExItS.Consumer.Infrastructure.Persistence;

/// <summary>Design-time factory so <c>dotnet ef</c> does not boot an API host.</summary>
internal sealed class ConsumerDbContextDesignTimeFactory : IDesignTimeDbContextFactory<ConsumerDbContext>
{
    public ConsumerDbContext CreateDbContext(string[] args)
    {
        var connectionString = args.Length > 0 && !string.IsNullOrWhiteSpace(args[0])
            ? args[0]
            : Environment.GetEnvironmentVariable("CONSUMER_DATABASE")
              ?? "Host=127.0.0.1;Port=5434;Database=ExItS_Consumer_Design;Username=postgres;Password=exits_platform_dev_only";

        return new ConsumerDbContext(ConsumerPersistence.CreateOptions(connectionString));
    }
}

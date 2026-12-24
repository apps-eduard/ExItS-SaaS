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
            : Environment.GetEnvironmentVariable("CONSUMER_DATABASE");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "Set CONSUMER_DATABASE or pass an explicit connection string. Design-time Consumer migrations do not use a default host or port.");
        }

        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(connectionString);
        return new ConsumerDbContext(ConsumerPersistence.CreateOptions(connectionString));
    }
}

using ExItS.BackupRestore;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

public sealed class B74ConsumerRestoreValidatorTests
{
    [Theory]
    [InlineData("outbox_messages")]
    [InlineData("inbox_messages")]
    public async Task Consumer_requires_workflow_table_only_after_its_migration(string table)
    {
        await using var container = new PostgreSqlBuilder()
            .WithImage("postgres:18")
            .WithDatabase("exits_consumer_restore")
            .Build();
        await container.StartAsync();
        var cs = container.GetConnectionString();
        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(cs);
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(cs));

        await db.Database.MigrateAsync("20261224082046_AddConsumerSupportingIndexes");
        var legacy = await RestoreValidator.ValidateConsumerAsync(cs);
        Assert.True(legacy.Passed, string.Join("; ", legacy.Findings));

        await db.Database.MigrateAsync("20261224132949_AddB74ConsumerWorkflowOutbox");
        var complete = await RestoreValidator.ValidateConsumerAsync(cs);
        Assert.True(complete.Passed, string.Join("; ", complete.Findings));

        // Simulate a partial restore with intact migration history.
        await using var connection = new NpgsqlConnection(cs);
        await connection.OpenAsync();
        await using var drop = connection.CreateCommand();
        drop.CommandText = $"DROP TABLE consumer.{table};";
        await drop.ExecuteNonQueryAsync();

        var partial = await RestoreValidator.ValidateConsumerAsync(cs);
        Assert.False(partial.Passed);
        Assert.Equal($"Required table missing: consumer.{table}", Assert.Single(partial.Findings));
    }
}

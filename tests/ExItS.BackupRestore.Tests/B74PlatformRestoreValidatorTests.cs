using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.BackupRestore.Tests;

public sealed class B74PlatformRestoreValidatorTests
{
    [Theory]
    [InlineData("outbox_messages")]
    [InlineData("inbox_messages")]
    [InlineData("workflow_operations")]
    [InlineData("account_lifecycle_records")]
    public async Task Platform_requires_workflow_table_only_after_its_migration(string table)
    {
        await using var container = new PostgreSqlBuilder().WithImage("postgres:18").Build();
        await container.StartAsync();
        var cs = container.GetConnectionString();
        await using var db = new PlatformDbContext(new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(cs).Options);

        await db.Database.MigrateAsync("20261130140000_AddPersonalContactSoftDelete");
        var legacy = await RestoreValidator.ValidatePlatformAsync(cs);
        Assert.True(legacy.Passed, string.Join("; ", legacy.Findings));

        await db.Database.MigrateAsync("20261224132919_AddB74PlatformWorkflowOutbox");
        var complete = await RestoreValidator.ValidatePlatformAsync(cs);
        Assert.True(complete.Passed, string.Join("; ", complete.Findings));

        // Simulate a partial restore with intact migration history.
        await using var connection = new NpgsqlConnection(cs);
        await connection.OpenAsync();
        await using var drop = connection.CreateCommand();
        drop.CommandText = $"DROP TABLE platform.{table};";
        await drop.ExecuteNonQueryAsync();

        var partial = await RestoreValidator.ValidatePlatformAsync(cs);
        Assert.False(partial.Passed);
        Assert.Equal($"Required table missing: platform.{table}", Assert.Single(partial.Findings));
    }
}

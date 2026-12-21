using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

public sealed class AddBranchProductPriceOverridesMigrationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private string ConnectionString => _container.GetConnectionString();

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        IsolatedPosMigrationDatabase.EnsureDisposableTarget(ConnectionString);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public async Task Migration_AddBranchProductPriceOverrides_applies_rolls_back_and_reapplies()
    {
        const string target = "AddBranchProductPriceOverrides";
        const string previous = "ReconcileBranchInventoryReservations";
        const string table = "branch_product_price_overrides";

        var options = new DbContextOptionsBuilder<PosDbContext>()
            .UseNpgsql(ConnectionString)
            .Options;

        await using (var context = new PosDbContext(options))
        {
            await context.Database.MigrateAsync();
            var applied = await context.Database.GetAppliedMigrationsAsync();
            Assert.Contains(applied, m => m.Contains(target, StringComparison.Ordinal));
        }

        Assert.Contains("selling_price", await ColumnsAsync(table));

        await using (var context = new PosDbContext(options))
        {
            var prev = (await context.Database.GetAppliedMigrationsAsync())
                .Single(m => m.Contains(previous, StringComparison.Ordinal));
            await context.Database.MigrateAsync(prev);
            var applied = await context.Database.GetAppliedMigrationsAsync();
            Assert.DoesNotContain(applied, m => m.Contains(target, StringComparison.Ordinal));
        }

        Assert.Empty(await ColumnsAsync(table));

        await using (var context = new PosDbContext(options))
        {
            await context.Database.MigrateAsync();
            var applied = await context.Database.GetAppliedMigrationsAsync();
            Assert.Contains(applied, m => m.Contains(target, StringComparison.Ordinal));
        }

        Assert.Contains("product_unit_id", await ColumnsAsync(table));
    }

    private async Task<List<string>> ColumnsAsync(string table)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText =
            """
            SELECT column_name
            FROM information_schema.columns
            WHERE table_schema = 'pos' AND table_name = @table
            ORDER BY ordinal_position;
            """;
        command.Parameters.AddWithValue("table", table);
        var columns = new List<string>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            columns.Add(reader.GetString(0));
        }

        return columns;
    }
}

using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

using Testcontainers.PostgreSql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

public sealed class AddPosConnectedSuppliersMigrationTests : IAsyncLifetime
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

    private const string Target="AddPosConnectedSuppliers";
    private const string Previous="AddPosStockCountTitle";

    [Fact]
    public async Task Migration_applies_rolls_back_and_reapplies()
    {
        var options=new DbContextOptionsBuilder<PosDbContext>().UseNpgsql(ConnectionString).Options;
        await using(var db=new PosDbContext(options))
        {
            await db.Database.MigrateAsync();
            Assert.Contains(await db.Database.GetAppliedMigrationsAsync(),x=>x.Contains(Target,StringComparison.Ordinal));
        }
        Assert.Equal(4,await CountTablesAsync());

        await using(var db=new PosDbContext(options))
        {
            var previous=(await db.Database.GetAppliedMigrationsAsync()).Single(x=>x.Contains(Previous,StringComparison.Ordinal));
            await db.Database.MigrateAsync(previous);
            Assert.DoesNotContain(await db.Database.GetAppliedMigrationsAsync(),x=>x.Contains(Target,StringComparison.Ordinal));
        }
        Assert.Equal(0,await CountTablesAsync());

        await using(var db=new PosDbContext(options))
        {
            await db.Database.MigrateAsync();
            Assert.Contains(await db.Database.GetAppliedMigrationsAsync(),x=>x.Contains(Target,StringComparison.Ordinal));
        }
        Assert.Equal(4,await CountTablesAsync());
    }

    private async Task<long> CountTablesAsync()
    {
        await using var connection=new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command=new NpgsqlCommand("""
            SELECT COUNT(*) FROM information_schema.tables
            WHERE table_schema='pos' AND table_name IN (
              'connected_supplier_relationships','supplier_product_exposures',
              'buyer_supplier_product_links','connected_purchase_orders')
            """,connection);
        return (long)(await command.ExecuteScalarAsync())!;
    }
}

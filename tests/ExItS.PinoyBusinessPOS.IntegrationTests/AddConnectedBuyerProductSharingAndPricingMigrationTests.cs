using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

using Testcontainers.PostgreSql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

public sealed class AddConnectedBuyerProductSharingAndPricingMigrationTests : IAsyncLifetime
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

    private const string Target="AddConnectedBuyerProductSharingAndPricing";
    private const string Previous="AddConnectedSupplierCounterpartySnapshots";

    [Fact]
    public async Task Migration_applies_rolls_back_and_reapplies()
    {
        var options=new DbContextOptionsBuilder<PosDbContext>().UseNpgsql(ConnectionString).Options;
        await using(var db=new PosDbContext(options))
        {
            await db.Database.MigrateAsync();
            Assert.Contains(await db.Database.GetAppliedMigrationsAsync(),x=>x.Contains(Target,StringComparison.Ordinal));
        }
        Assert.True(await SharingTableExistsAsync());

        await using(var db=new PosDbContext(options))
        {
            var previous=(await db.Database.GetAppliedMigrationsAsync()).Single(x=>x.Contains(Previous,StringComparison.Ordinal));
            await db.Database.MigrateAsync(previous);
        }
        Assert.False(await SharingTableExistsAsync());

        await using(var db=new PosDbContext(options)) await db.Database.MigrateAsync();
        Assert.True(await SharingTableExistsAsync());
    }

    private async Task<bool> SharingTableExistsAsync()
    {
        await using var connection=new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command=new NpgsqlCommand("""
            SELECT EXISTS (
              SELECT 1 FROM information_schema.tables
              WHERE table_schema='pos' AND table_name='connected_buyer_product_shares')
            """,connection);
        return (bool)(await command.ExecuteScalarAsync())!;
    }
}

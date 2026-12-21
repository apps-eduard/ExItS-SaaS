using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

/// <summary>
/// SyncMb2 Down must restore the 3-column party-access PK even when later grant_source rows exist.
/// </summary>
public sealed class SyncMb2PartyAccessDownMigrationTests : IAsyncLifetime
{
    private const string BeforeSync = "20260901180417_AddPartyBranchAccess";
    private const string Sync = "20260901185015_SyncMb2PartyAccessAndSetupProgress";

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
    public async Task SyncMb2_down_collapses_multi_grant_source_rows_and_reapplies()
    {
        var options = new DbContextOptionsBuilder<PosDbContext>()
            .UseNpgsql(ConnectionString)
            .Options;

        await using (var context = new PosDbContext(options))
        {
            await context.Database.MigrateAsync();
        }

        var org = Guid.NewGuid();
        var branch = Guid.NewGuid();
        var supplier = Guid.NewGuid();
        await SeedSupplierGrantsAsync(org, branch, supplier);

        await using (var context = new PosDbContext(options))
        {
            await context.Database.MigrateAsync(BeforeSync);
            var applied = await context.Database.GetAppliedMigrationsAsync();
            Assert.DoesNotContain(Sync, applied);
        }

        Assert.Equal(1, await CountSupplierGrantsAsync(org, branch, supplier));
        Assert.Equal(
            new[] { "organization_id", "branch_id", "supplier_id" },
            await PrimaryKeyColumnsAsync("pk_supplier_branch_access"));

        await using (var context = new PosDbContext(options))
        {
            await context.Database.MigrateAsync();
            Assert.Contains(Sync, await context.Database.GetAppliedMigrationsAsync());
        }

        Assert.Equal(
            new[] { "organization_id", "branch_id", "supplier_id", "grant_source" },
            await PrimaryKeyColumnsAsync("pk_supplier_branch_access"));
    }

    private async Task SeedSupplierGrantsAsync(Guid org, Guid branch, Guid supplier)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using (var supplierInsert = new NpgsqlCommand(
            """
            INSERT INTO pos.suppliers (
                id, organization_id, supplier_code, name, normalized_name, status, created_at_utc, updated_at_utc)
            VALUES (@id, @org, 'R2SUP01', 'R2 Supplier', 'R2 SUPPLIER', 'Active', NOW(), NOW())
            """,
            connection))
        {
            supplierInsert.Parameters.AddWithValue("id", supplier);
            supplierInsert.Parameters.AddWithValue("org", org);
            await supplierInsert.ExecuteNonQueryAsync();
        }

        foreach (var source in new[] { "CreateAtBranch", "Transaction" })
        {
            await using var grant = new NpgsqlCommand(
                """
                INSERT INTO pos.supplier_branch_access (
                    organization_id, branch_id, supplier_id, grant_source, granted_at_utc)
                VALUES (@org, @branch, @supplier, @source, NOW())
                """,
                connection);
            grant.Parameters.AddWithValue("org", org);
            grant.Parameters.AddWithValue("branch", branch);
            grant.Parameters.AddWithValue("supplier", supplier);
            grant.Parameters.AddWithValue("source", source);
            await grant.ExecuteNonQueryAsync();
        }
    }

    private async Task<int> CountSupplierGrantsAsync(Guid org, Guid branch, Guid supplier)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            SELECT COUNT(*)
            FROM pos.supplier_branch_access
            WHERE organization_id = @org AND branch_id = @branch AND supplier_id = @supplier
            """,
            connection);
        command.Parameters.AddWithValue("org", org);
        command.Parameters.AddWithValue("branch", branch);
        command.Parameters.AddWithValue("supplier", supplier);
        return Convert.ToInt32(await command.ExecuteScalarAsync());
    }

    private async Task<string[]> PrimaryKeyColumnsAsync(string constraint)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            SELECT a.attname
            FROM pg_index i
            JOIN pg_class c ON c.oid = i.indrelid
            JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum = ANY (i.indkey)
            JOIN pg_constraint con ON con.conindid = i.indexrelid
            WHERE con.conname = @name
            ORDER BY array_position(i.indkey, a.attnum)
            """,
            connection);
        command.Parameters.AddWithValue("name", constraint);
        var columns = new List<string>();
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            columns.Add(reader.GetString(0));
        }

        return columns.ToArray();
    }
}

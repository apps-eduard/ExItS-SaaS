using ExItS.DatabaseGovernance.Testing;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;
using Testcontainers.PostgreSql;
using Xunit.Abstractions;

namespace ExItS.PinoyBusinessPOS.IntegrationTests.DatabaseGovernance;

/// <summary>
/// POS database governance guards plus Platform/POS ownership separation, each product migrated
/// into its own database on one disposable container.
/// </summary>
public sealed class PosDatabaseGovernanceGuardTests(ITestOutputHelper output) : IAsyncLifetime
{
    private static readonly IReadOnlySet<string> PosOwnedSchemas = new HashSet<string>(StringComparer.Ordinal) { PosDbContext.SchemaName };

    private static readonly IReadOnlySet<string> PlatformOwnedSchemas =
        new HashSet<string>(StringComparer.Ordinal) { "platform", "catalog" };

    /// <summary>
    /// Live indexes the POS EF model does not declare. Intentional SQL-managed indexes and reviewed legacy drift
    /// (left by earlier migrations) are listed here; anything new fails the guard until reconciled or reviewed.
    /// </summary>
    private static readonly IReadOnlySet<string> SqlManagedIndexes = new HashSet<string>(StringComparer.Ordinal)
    {
        // Legacy drift: superseded FK indexes and a dropped model index that migrations never removed.
        "IX_connected_po_receiving_issue_lines_receiving_issue_id",
        "IX_purchase_order_lines_product_id",
        "ix_repayments_org_customer_check_clearing",
        // Legacy drift: database enforces (organization_id, client_refund_id); the model declares
        // (organization_id, return_batch_id, client_refund_id). Reconcile before relying on per-batch reuse.
        "ux_return_batch_refunds_org_client_refund_id",
    };

    /// <summary>
    /// Reviewed legacy drift: model/snapshot declares these FK indexes, but no migration created them.
    /// Remove an entry when a migration adds the index.
    /// </summary>
    private static readonly IReadOnlySet<IndexSignature> ReviewedModelIndexesMissingFromDatabase = new HashSet<IndexSignature>
    {
        new(PosDbContext.SchemaName, "inventory_transfers", "stock_request_id", false),
        new(PosDbContext.SchemaName, "product_units", "product_id", false),
    };

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private string PosConnectionString { get; set; } = string.Empty;

    private string PlatformConnectionString { get; set; } = string.Empty;

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        var admin = _container.GetConnectionString();
        DatabaseGovernanceCatalog.EnsureDisposableTarget(admin);
        await using (var connection = new NpgsqlConnection(admin))
        {
            await connection.OpenAsync().ConfigureAwait(false);
            await using var create = new NpgsqlCommand("CREATE DATABASE governance_pos; CREATE DATABASE governance_platform;", connection);
            await create.ExecuteNonQueryAsync().ConfigureAwait(false);
        }

        PosConnectionString = new NpgsqlConnectionStringBuilder(admin) { Database = "governance_pos" }.ConnectionString;
        PlatformConnectionString = new NpgsqlConnectionStringBuilder(admin) { Database = "governance_platform" }.ConnectionString;

        await using (var pos = CreatePosContext())
        {
            await pos.Database.MigrateAsync().ConfigureAwait(false);
        }

        await using var platform = new PlatformDbContext(
            new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(PlatformConnectionString).Options);
        await platform.Database.MigrateAsync().ConfigureAwait(false);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public async Task Pos_migrations_are_unique_ordered_applied_and_match_the_model()
    {
        await using var context = CreatePosContext();
        var declared = context.Database.GetMigrations().ToList();
        Assert.NotEmpty(declared);
        Assert.Equal(declared.Count, declared.Distinct(StringComparer.Ordinal).Count());
        Assert.Equal(declared.OrderBy(id => id, StringComparer.Ordinal), declared);
        Assert.All(declared, id => Assert.Matches(@"^\d{14}_\w+$", id));
        Assert.Equal(declared, (await context.Database.GetAppliedMigrationsAsync()).ToList());
        Assert.False(context.Database.HasPendingModelChanges(), "POS EF model differs from the migration snapshot.");
    }

    [Fact]
    public async Task Each_product_database_holds_only_its_own_schemas_and_internal_foreign_keys()
    {
        await using (var pos = await OpenAsync(PosConnectionString))
        {
            Assert.Empty(DatabaseGovernanceCatalog.FindUnownedSchemas(
                await DatabaseGovernanceCatalog.ListSchemasWithRelationsAsync(pos),
                PosOwnedSchemas));
            var posForeignKeys = await DatabaseGovernanceCatalog.ListForeignKeysAsync(pos);
            Assert.NotEmpty(posForeignKeys);
            Assert.Empty(DatabaseGovernanceCatalog.FindCrossOwnershipForeignKeys(posForeignKeys, PosOwnedSchemas));
        }

        await using var platform = await OpenAsync(PlatformConnectionString);
        var platformSchemas = await DatabaseGovernanceCatalog.ListSchemasWithRelationsAsync(platform);
        Assert.DoesNotContain(PosDbContext.SchemaName, platformSchemas);
        Assert.Empty(DatabaseGovernanceCatalog.FindUnownedSchemas(platformSchemas, PlatformOwnedSchemas));
    }

    [Fact]
    public async Task Pos_model_holds_no_personal_or_platform_identity_tables()
    {
        await using var context = CreatePosContext();
        var tables = context.Model.GetEntityTypes()
            .Select(e => (Schema: e.GetSchema() ?? context.Model.GetDefaultSchema(), Table: e.GetTableName()))
            .Where(t => t.Table is not null)
            .ToList();
        Assert.All(tables, t => Assert.Equal(PosDbContext.SchemaName, t.Schema));
        Assert.DoesNotContain(tables, t => t.Table!.StartsWith("personal_", StringComparison.Ordinal));
        Assert.DoesNotContain(tables, t => t.Table is "platform_users" or "account_profiles" or "organization_memberships");
    }

    [Fact]
    public async Task Numeric_columns_are_bounded_with_money_and_quantity_scales()
    {
        await using var connection = await OpenAsync(PosConnectionString);
        var numeric = await DatabaseGovernanceCatalog.ListNumericColumnsAsync(connection, PosOwnedSchemas.ToList());
        Assert.NotEmpty(numeric);
        Assert.Empty(DatabaseGovernanceCatalog.FindUnboundedNumericColumns(numeric));

        var quantities = numeric.Where(c => c.Column.Contains("quantity", StringComparison.Ordinal)).ToList();
        Assert.NotEmpty(quantities);
        Assert.All(quantities, c => Assert.True(c.Scale >= 3, $"{c.Table}.{c.Column} scale {c.Scale}"));

        var money = numeric.Where(c => c.Column.EndsWith("_amount", StringComparison.Ordinal) || c.Column == "amount").ToList();
        Assert.NotEmpty(money);
        Assert.All(money, c => Assert.True(c.Scale >= 2, $"{c.Table}.{c.Column} scale {c.Scale}"));
    }

    [Fact]
    public async Task Idempotency_columns_are_protected_by_unique_indexes()
    {
        await using var connection = await OpenAsync(PosConnectionString);
        var indexes = await DatabaseGovernanceCatalog.ListIndexesAsync(connection, PosOwnedSchemas.ToList());
        var columns = await DatabaseGovernanceCatalog.ListColumnsNamedAsync(connection, PosOwnedSchemas.ToList(), "idempotency_key");
        Assert.NotEmpty(columns);
        Assert.Empty(DatabaseGovernanceCatalog.FindUnprotectedIdempotencyColumns(columns, indexes));
    }

    [Fact]
    public async Task Live_indexes_match_the_ef_model_or_the_sql_managed_registry()
    {
        await using var context = CreatePosContext();
        var model = DatabaseGovernanceCatalog.ModelIndexSignatures(context);
        await using var connection = await OpenAsync(PosConnectionString);
        var live = await DatabaseGovernanceCatalog.ListIndexesAsync(connection, PosOwnedSchemas.ToList());

        var undeclared = DatabaseGovernanceCatalog.FindIndexesAbsentFromModel(live, model, SqlManagedIndexes);
        Assert.True(undeclared.Count == 0, "Undeclared live indexes: " + string.Join(", ", undeclared.Select(i => i.Definition)));
        var missing = DatabaseGovernanceCatalog.FindModelIndexesAbsentFromDatabase(model, live)
            .Where(s => !ReviewedModelIndexesMissingFromDatabase.Contains(s))
            .ToList();
        Assert.True(missing.Count == 0, "Model indexes missing from database: " + string.Join(", ", missing));
        foreach (var name in SqlManagedIndexes)
        {
            Assert.Contains(live, i => i.Name == name);
        }

        foreach (var reviewed in ReviewedModelIndexesMissingFromDatabase)
        {
            Assert.Contains(reviewed, model);
            Assert.DoesNotContain(live, i => DatabaseGovernanceCatalog.SignatureOf(i) == reviewed);
        }

        var modelNames = context.GetService<IDesignTimeModel>().Model.GetRelationalModel().Tables
            .SelectMany(t => t.Indexes.Select(i => i.Name).Concat(t.UniqueConstraints.Select(u => u.Name)))
            .ToHashSet(StringComparer.Ordinal);
        var nameDrift = live.Where(i => i.Table != HistoryRepository.DefaultTableName && !modelNames.Contains(i.Name)).ToList();
        output.WriteLine($"Index name drift (same definition, different name): {nameDrift.Count}");
        foreach (var index in nameDrift)
        {
            output.WriteLine($"  {index.Table}.{index.Name}");
        }
    }

    [Fact]
    public async Task Latest_pos_migrations_roll_back_and_reapply_to_an_identical_schema()
    {
        await using var connection = await OpenAsync(PosConnectionString);
        var before = await DatabaseGovernanceCatalog.SchemaFingerprintAsync(connection, PosOwnedSchemas.ToList());

        await using (var context = CreatePosContext())
        {
            var migrations = context.Database.GetMigrations().ToList();
            var depth = Math.Min(3, migrations.Count - 1);
            var migrator = context.GetService<IMigrator>();
            await migrator.MigrateAsync(migrations[migrations.Count - 1 - depth]);
            Assert.Equal(depth, (await context.Database.GetPendingMigrationsAsync()).Count());
            await migrator.MigrateAsync();
            Assert.Empty(await context.Database.GetPendingMigrationsAsync());
        }

        Assert.Equal(before, await DatabaseGovernanceCatalog.SchemaFingerprintAsync(connection, PosOwnedSchemas.ToList()));
    }

    [Fact]
    public async Task Ownership_guard_detects_a_foreign_product_schema_in_the_pos_database()
    {
        await using var connection = await OpenAsync(PosConnectionString);
        await using (var create = new NpgsqlCommand(
            """
            CREATE SCHEMA platform;
            CREATE TABLE platform.personal_contacts (id uuid PRIMARY KEY);
            CREATE TABLE pos.governance_fixture_link (
                id uuid PRIMARY KEY,
                contact_id uuid REFERENCES platform.personal_contacts (id));
            """,
            connection))
        {
            await create.ExecuteNonQueryAsync();
        }

        try
        {
            Assert.Contains("platform", DatabaseGovernanceCatalog.FindUnownedSchemas(
                await DatabaseGovernanceCatalog.ListSchemasWithRelationsAsync(connection),
                PosOwnedSchemas));
            Assert.Contains(
                DatabaseGovernanceCatalog.FindCrossOwnershipForeignKeys(await DatabaseGovernanceCatalog.ListForeignKeysAsync(connection), PosOwnedSchemas),
                fk => fk.FromTable == "governance_fixture_link" && fk.ToSchema == "platform");
        }
        finally
        {
            await using var drop = new NpgsqlCommand(
                "DROP TABLE IF EXISTS pos.governance_fixture_link; DROP SCHEMA IF EXISTS platform CASCADE;",
                connection);
            await drop.ExecuteNonQueryAsync();
        }
    }

    private PosDbContext CreatePosContext() =>
        new(new DbContextOptionsBuilder<PosDbContext>().UseNpgsql(PosConnectionString).Options);

    private static async Task<NpgsqlConnection> OpenAsync(string connectionString)
    {
        var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        return connection;
    }
}

using ExItS.DatabaseGovernance.Testing;
using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests.DatabaseGovernance;

/// <summary>
/// Platform database governance guards on a disposable PostgreSQL container.
/// Destructive steps (rollback, scratch fixtures) never touch the shared <see cref="PostgreSqlFixture"/>.
/// </summary>
public sealed class PlatformDatabaseGovernanceGuardTests : IAsyncLifetime
{
    private static readonly IReadOnlySet<string> PlatformOwnedSchemas =
        new HashSet<string>(StringComparer.Ordinal) { "platform", "catalog" };

    /// <summary>
    /// Indexes created through migrationBuilder.Sql that EF cannot model (expression keys).
    /// Adding an entry requires a migration with matching Up/Down SQL and a behavioral test.
    /// </summary>
    private static readonly IReadOnlySet<string> SqlManagedIndexes = new HashSet<string>(StringComparer.Ordinal)
    {
        "ux_personal_connection_requests_pending_user_pair",
    };

    /// <summary>Unique indexes on soft-deletable tables that are intentionally global (identity keys).</summary>
    private static readonly IReadOnlySet<string> ReviewedUnscopedUniqueIndexes = new HashSet<string>(StringComparer.Ordinal);

    /// <summary>Personal tables allowed to reference organizations (Start a Business / blocks).</summary>
    private static readonly IReadOnlySet<string> PersonalTablesAllowedToReferenceOrganizations =
        new HashSet<string>(StringComparer.Ordinal)
        {
            "personal_organization_connection_blocks",
            "personal_utang_migration_batches",
        };

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private string ConnectionString => _container.GetConnectionString();

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        DatabaseGovernanceCatalog.EnsureDisposableTarget(ConnectionString);
        await using var context = CreateContext();
        await context.Database.MigrateAsync().ConfigureAwait(false);
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public async Task Migrations_are_unique_ordered_applied_and_match_the_model()
    {
        await using var context = CreateContext();
        var declared = context.Database.GetMigrations().ToList();
        Assert.NotEmpty(declared);
        Assert.Equal(declared.Count, declared.Distinct(StringComparer.Ordinal).Count());
        Assert.Equal(declared.OrderBy(id => id, StringComparer.Ordinal), declared);
        Assert.All(declared, id => Assert.Matches(@"^\d{14}_\w+$", id));

        var applied = (await context.Database.GetAppliedMigrationsAsync()).ToList();
        Assert.Equal(declared, applied);
        Assert.Empty(await context.Database.GetPendingMigrationsAsync());
        Assert.False(context.Database.HasPendingModelChanges(), "EF model differs from the migration snapshot.");
    }

    [Fact]
    public async Task Ef_model_maps_only_platform_owned_schemas()
    {
        await using var context = CreateContext();
        var schemas = context.Model.GetEntityTypes()
            .Select(e => e.GetSchema() ?? context.Model.GetDefaultSchema())
            .Where(s => s is not null)
            .Select(s => s!)
            .Distinct()
            .ToList();
        Assert.Empty(DatabaseGovernanceCatalog.FindUnownedSchemas(schemas, PlatformOwnedSchemas));
        Assert.DoesNotContain(context.Model.GetEntityTypes(), e => e.GetSchema() == "pos");
    }

    [Fact]
    public async Task Database_contains_only_platform_owned_schemas_and_internal_foreign_keys()
    {
        await using var connection = await OpenAsync();
        var schemas = await DatabaseGovernanceCatalog.ListSchemasWithRelationsAsync(connection);
        Assert.Empty(DatabaseGovernanceCatalog.FindUnownedSchemas(schemas, PlatformOwnedSchemas));

        var foreignKeys = await DatabaseGovernanceCatalog.ListForeignKeysAsync(connection);
        Assert.NotEmpty(foreignKeys);
        Assert.Empty(DatabaseGovernanceCatalog.FindCrossOwnershipForeignKeys(foreignKeys, PlatformOwnedSchemas));
    }

    [Fact]
    public async Task Personal_tables_reference_organizations_only_through_reviewed_links()
    {
        await using var connection = await OpenAsync();
        var foreignKeys = await DatabaseGovernanceCatalog.ListForeignKeysAsync(connection);
        var personal = foreignKeys.Where(fk => fk.FromTable.StartsWith("personal_", StringComparison.Ordinal)).ToList();
        Assert.NotEmpty(personal);

        var organizationLinks = personal
            .Where(fk => fk.ToTable.StartsWith("organization", StringComparison.Ordinal))
            .Where(fk => !PersonalTablesAllowedToReferenceOrganizations.Contains(fk.FromTable))
            .ToList();
        Assert.Empty(organizationLinks);

        var outsidePersonalOrIdentity = personal
            .Where(fk => !fk.ToTable.StartsWith("personal_", StringComparison.Ordinal)
                         && fk.ToTable != "platform_users"
                         && !(PersonalTablesAllowedToReferenceOrganizations.Contains(fk.FromTable) && fk.ToTable == "organizations"))
            .ToList();
        Assert.Empty(outsidePersonalOrIdentity);
    }

    [Fact]
    public async Task Numeric_columns_are_bounded_and_personal_money_uses_ledger_precision()
    {
        await using var connection = await OpenAsync();
        var numeric = await DatabaseGovernanceCatalog.ListNumericColumnsAsync(connection, PlatformOwnedSchemas.ToList());
        Assert.NotEmpty(numeric);
        Assert.Empty(DatabaseGovernanceCatalog.FindUnboundedNumericColumns(numeric));

        var personalMoney = numeric
            .Where(c => c.Table is "personal_debt_relationships" or "personal_utang_entries")
            .ToList();
        Assert.NotEmpty(personalMoney);
        Assert.All(personalMoney, c =>
        {
            Assert.Equal(18, c.Precision);
            Assert.Equal(4, c.Scale);
        });
    }

    [Fact]
    public async Task Idempotency_columns_are_protected_by_unique_indexes()
    {
        await using var connection = await OpenAsync();
        var columns = await DatabaseGovernanceCatalog.ListColumnsNamedAsync(connection, PlatformOwnedSchemas.ToList(), "idempotency_key");
        Assert.NotEmpty(columns);
        var indexes = await DatabaseGovernanceCatalog.ListIndexesAsync(connection, PlatformOwnedSchemas.ToList());
        Assert.Empty(DatabaseGovernanceCatalog.FindUnprotectedIdempotencyColumns(columns, indexes));
    }

    [Fact]
    public async Task Soft_deletable_tables_scope_unique_indexes_to_live_rows()
    {
        await using var connection = await OpenAsync();
        var softDelete = await DatabaseGovernanceCatalog.ListColumnsNamedAsync(connection, PlatformOwnedSchemas.ToList(), "is_deleted");
        Assert.NotEmpty(softDelete);
        var indexes = await DatabaseGovernanceCatalog.ListIndexesAsync(connection, PlatformOwnedSchemas.ToList());
        Assert.Empty(DatabaseGovernanceCatalog.FindSoftDeleteUnsafeUniqueIndexes(softDelete, indexes, ReviewedUnscopedUniqueIndexes));
    }

    [Fact]
    public async Task Live_indexes_match_the_ef_model_or_the_sql_managed_registry()
    {
        await using var context = CreateContext();
        var model = DatabaseGovernanceCatalog.ModelIndexSignatures(context);
        await using var connection = await OpenAsync();
        var live = await DatabaseGovernanceCatalog.ListIndexesAsync(connection, PlatformOwnedSchemas.ToList());

        var undeclared = DatabaseGovernanceCatalog.FindIndexesAbsentFromModel(live, model, SqlManagedIndexes);
        Assert.True(undeclared.Count == 0, "Undeclared live indexes: " + string.Join(", ", undeclared.Select(i => i.Name)));
        var missing = DatabaseGovernanceCatalog.FindModelIndexesAbsentFromDatabase(model, live);
        Assert.True(missing.Count == 0, "Model indexes missing from database: " + string.Join(", ", missing));

        foreach (var name in SqlManagedIndexes)
        {
            var index = Assert.Single(live, i => i.Name == name);
            Assert.DoesNotContain(DatabaseGovernanceCatalog.SignatureOf(index), model);
        }
    }

    [Fact]
    public async Task Pending_connection_pair_index_is_unique_by_unordered_pair_while_pending()
    {
        await using var connection = await OpenAsync();
        var index = (await DatabaseGovernanceCatalog.ListIndexesAsync(connection, ["platform"]))
            .Single(i => i.Name == "ux_personal_connection_requests_pending_user_pair");
        Assert.True(index.IsUnique);
        Assert.Contains("LEAST", index.Definition, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("GREATEST", index.Definition, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("Pending", index.Predicate, StringComparison.Ordinal);

        var a = await SeedUserAsync(connection);
        var b = await SeedUserAsync(connection);
        var aContact = await SeedContactAsync(connection, a);
        var bContact = await SeedContactAsync(connection, b);

        var first = await InsertConnectionRequestAsync(connection, a, aContact, b, "Pending");
        var reverse = await Assert.ThrowsAsync<PostgresException>(() => InsertConnectionRequestAsync(connection, b, bContact, a, "Pending"));
        Assert.Equal(PostgresErrorCodes.UniqueViolation, reverse.SqlState);
        var same = await Assert.ThrowsAsync<PostgresException>(() => InsertConnectionRequestAsync(connection, a, aContact, b, "Pending"));
        Assert.Equal(PostgresErrorCodes.UniqueViolation, same.SqlState);

        await ExecAsync(connection, "UPDATE platform.personal_connection_requests SET status = 'Declined' WHERE id = @id", ("id", first));
        await InsertConnectionRequestAsync(connection, b, bContact, a, "Pending");
        await InsertConnectionRequestAsync(connection, a, aContact, b, "Declined");
    }

    [Fact]
    public async Task Latest_migrations_roll_back_and_reapply_to_an_identical_schema()
    {
        await using var connection = await OpenAsync();
        var before = await DatabaseGovernanceCatalog.SchemaFingerprintAsync(connection, PlatformOwnedSchemas.ToList());

        await using (var context = CreateContext())
        {
            var migrations = context.Database.GetMigrations().ToList();
            var depth = Math.Min(3, migrations.Count - 1);
            var target = migrations[migrations.Count - 1 - depth];
            var migrator = context.GetService<IMigrator>();
            await migrator.MigrateAsync(target);
            Assert.Equal(depth, (await context.Database.GetPendingMigrationsAsync()).Count());
            await migrator.MigrateAsync();
            Assert.Empty(await context.Database.GetPendingMigrationsAsync());
        }

        var after = await DatabaseGovernanceCatalog.SchemaFingerprintAsync(connection, PlatformOwnedSchemas.ToList());
        Assert.Equal(before, after);
    }

    [Fact]
    public async Task Guards_detect_violations_in_a_scratch_schema()
    {
        await using var connection = await OpenAsync();
        await ExecAsync(
            connection,
            """
            CREATE SCHEMA governance_fixture;
            CREATE TABLE governance_fixture.bad_ledger (
                id uuid PRIMARY KEY,
                owner_user_identity_id uuid NOT NULL REFERENCES platform.platform_users (id),
                amount numeric,
                idempotency_key varchar(64),
                email varchar(256),
                is_deleted boolean NOT NULL DEFAULT FALSE);
            CREATE UNIQUE INDEX ux_bad_ledger_owner_email ON governance_fixture.bad_ledger (owner_user_identity_id, email);
            CREATE INDEX ix_bad_ledger_idempotency ON governance_fixture.bad_ledger (idempotency_key);
            CREATE UNIQUE INDEX ux_fixture_unregistered ON platform.platform_users (id, created_at_utc);
            """);
        try
        {
            var fixtureSchemas = new[] { "governance_fixture" };
            var schemas = await DatabaseGovernanceCatalog.ListSchemasWithRelationsAsync(connection);
            Assert.Contains("governance_fixture", DatabaseGovernanceCatalog.FindUnownedSchemas(schemas, PlatformOwnedSchemas));

            var crossFk = DatabaseGovernanceCatalog.FindCrossOwnershipForeignKeys(
                await DatabaseGovernanceCatalog.ListForeignKeysAsync(connection),
                PlatformOwnedSchemas);
            Assert.Contains(crossFk, fk => fk.FromSchema == "governance_fixture" && fk.ToTable == "platform_users");

            var unbounded = DatabaseGovernanceCatalog.FindUnboundedNumericColumns(
                await DatabaseGovernanceCatalog.ListNumericColumnsAsync(connection, fixtureSchemas));
            Assert.Contains(unbounded, c => c.Column == "amount");

            var fixtureIndexes = await DatabaseGovernanceCatalog.ListIndexesAsync(connection, fixtureSchemas);
            var unprotected = DatabaseGovernanceCatalog.FindUnprotectedIdempotencyColumns(
                await DatabaseGovernanceCatalog.ListColumnsNamedAsync(connection, fixtureSchemas, "idempotency_key"),
                fixtureIndexes);
            Assert.Contains(unprotected, c => c.Table == "bad_ledger");

            var unsafeUnique = DatabaseGovernanceCatalog.FindSoftDeleteUnsafeUniqueIndexes(
                await DatabaseGovernanceCatalog.ListColumnsNamedAsync(connection, fixtureSchemas, "is_deleted"),
                fixtureIndexes,
                ReviewedUnscopedUniqueIndexes);
            Assert.Contains(unsafeUnique, i => i.Name == "ux_bad_ledger_owner_email");

            await using var context = CreateContext();
            var unregistered = DatabaseGovernanceCatalog.FindIndexesAbsentFromModel(
                await DatabaseGovernanceCatalog.ListIndexesAsync(connection, ["platform"]),
                DatabaseGovernanceCatalog.ModelIndexSignatures(context),
                SqlManagedIndexes);
            Assert.Equal(["ux_fixture_unregistered"], unregistered.Select(i => i.Name));
        }
        finally
        {
            await ExecAsync(
                connection,
                "DROP INDEX IF EXISTS platform.ux_fixture_unregistered; DROP SCHEMA IF EXISTS governance_fixture CASCADE;");
        }
    }

    [Fact]
    public void Validators_reject_synthetic_negative_facts()
    {
        Assert.Equal(["pos"], DatabaseGovernanceCatalog.FindUnownedSchemas(["platform", "catalog", "pos"], PlatformOwnedSchemas));
        Assert.Single(DatabaseGovernanceCatalog.FindCrossOwnershipForeignKeys(
            [new ForeignKeyFact("fk", "platform", "personal_contacts", "pos", "customers")],
            PlatformOwnedSchemas));
        Assert.Single(DatabaseGovernanceCatalog.FindUnboundedNumericColumns(
            [new NumericColumnFact("platform", "t", "amount", null, null), new NumericColumnFact("platform", "t", "fee", 18, 4)]));
        Assert.Single(DatabaseGovernanceCatalog.FindUnprotectedIdempotencyColumns(
            [new ColumnFact("platform", "t", "idempotency_key")],
            [new IndexFact("platform", "t", "ix", false, false, "CREATE INDEX ix ON platform.t USING btree (idempotency_key)", null)]));
        Assert.Empty(DatabaseGovernanceCatalog.FindUnprotectedIdempotencyColumns(
            [new ColumnFact("platform", "t", "idempotency_key")],
            [new IndexFact("platform", "t", "ux", true, false, "CREATE UNIQUE INDEX ux ON platform.t USING btree (user_id, idempotency_key)", null)]));
        Assert.Single(DatabaseGovernanceCatalog.FindSoftDeleteUnsafeUniqueIndexes(
            [new ColumnFact("platform", "t", "is_deleted")],
            [new IndexFact("platform", "t", "ux", true, false, "CREATE UNIQUE INDEX ux ON platform.t (email)", "(email IS NOT NULL)")],
            ReviewedUnscopedUniqueIndexes));
        var model = new HashSet<IndexSignature> { new("platform", "t", "a,b", true) };
        Assert.Single(DatabaseGovernanceCatalog.FindIndexesAbsentFromModel(
            [new IndexFact("platform", "t", "ux_b_a", true, false, "CREATE UNIQUE INDEX ux_b_a ON platform.t USING btree (b, a)", null)],
            model,
            SqlManagedIndexes));
        Assert.Single(DatabaseGovernanceCatalog.FindModelIndexesAbsentFromDatabase(model, []));
        Assert.Equal(
            ["owner_user_identity_id", "email"],
            DatabaseGovernanceCatalog.IndexKeyColumns(
                "CREATE UNIQUE INDEX ux ON platform.t USING btree (owner_user_identity_id, email) WHERE ((email IS NOT NULL))"));
    }

    private PlatformDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(ConnectionString).Options);

    private async Task<NpgsqlConnection> OpenAsync()
    {
        var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        return connection;
    }

    private static async Task<Guid> SeedUserAsync(NpgsqlConnection connection)
    {
        var id = Guid.NewGuid();
        var suffix = id.ToString("N")[..12];
        await ExecAsync(
            connection,
            """
            INSERT INTO platform.platform_users (
                id, username, normalized_username, display_name, normalized_email, status, created_at_utc, updated_at_utc)
            VALUES (@id, @username, @username, 'Guard User', @email, 'Active', NOW(), NOW())
            """,
            ("id", id),
            ("username", "guard" + suffix),
            ("email", $"guard-{suffix}@example.test"));
        return id;
    }

    private static async Task<Guid> SeedContactAsync(NpgsqlConnection connection, Guid owner)
    {
        var id = Guid.NewGuid();
        await ExecAsync(
            connection,
            """
            INSERT INTO platform.personal_contacts (id, owner_user_identity_id, display_name, status, created_at_utc, updated_at_utc)
            VALUES (@id, @owner, 'Guard Contact', 'Active', NOW(), NOW())
            """,
            ("id", id),
            ("owner", owner));
        return id;
    }

    private static async Task<Guid> InsertConnectionRequestAsync(
        NpgsqlConnection connection,
        Guid requester,
        Guid requesterContact,
        Guid target,
        string status)
    {
        var id = Guid.NewGuid();
        await ExecAsync(
            connection,
            """
            INSERT INTO platform.personal_connection_requests (
                id, requester_user_identity_id, requester_contact_id, target_user_identity_id, status,
                created_at_utc, updated_at_utc, expires_at_utc)
            VALUES (@id, @requester, @contact, @target, @status, NOW(), NOW(), NOW() + INTERVAL '7 days')
            """,
            ("id", id),
            ("requester", requester),
            ("contact", requesterContact),
            ("target", target),
            ("status", status));
        return id;
    }

    private static async Task ExecAsync(NpgsqlConnection connection, string sql, params (string Name, object Value)[] parameters)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        foreach (var (name, value) in parameters)
        {
            command.Parameters.AddWithValue(name, value);
        }

        await command.ExecuteNonQueryAsync();
    }
}

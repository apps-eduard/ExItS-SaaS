using ExItS.BackupRestore;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Identity;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

public sealed class ConsumerFoundationMigrationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_admin")
        .Build();

    public Task InitializeAsync() => _container.StartAsync();

    public Task DisposeAsync() => _container.DisposeAsync().AsTask();

    [Fact]
    public async Task Clean_initialization_covers_21_tables_without_cross_owner_foreign_keys()
    {
        var provisioned = await ProvisionAsync("exits_consumer_clean");
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(provisioned.OwnerConnectionString);
        await using var db = CreateContext(provisioned.OwnerConnectionString);
        Assert.False(db.Database.HasPendingModelChanges());

        await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);
        await ConsumerDatabaseProvisioning.GrantBackupReadAsync(provisioned.OwnerConnectionString, provisioned.BackupRole);

        var snapshot = await ConsumerSchemaSnapshot.CaptureAsync(provisioned.OwnerConnectionString);
        Assert.Equal(21, snapshot.PersonalTableCount);
        Assert.Equal(0, snapshot.CrossOwnerForeignKeyCount);
        Assert.Equal(11, snapshot.IntraConsumerForeignKeyCount);
        Assert.Contains("ux_personal_connection_requests_pending_user_pair", snapshot.IndexNames);
        foreach (var indexName in ConsumerSupportingIndexCatalog.RequiredIndexNames)
        {
            Assert.Contains(indexName, snapshot.IndexNames);
        }

        Assert.Contains("is_deleted = false", snapshot.ContactEmailIndexDefinition, StringComparison.OrdinalIgnoreCase);
        Assert.Equal(2, snapshot.FeatureDefinitionCount);
        Assert.False(snapshot.HasPlatformUsersTable);
        Assert.False(snapshot.HasOrganizationsTable);

        var validation = await RestoreValidator.ValidateConsumerAsync(provisioned.OwnerConnectionString);
        Assert.True(validation.Passed, string.Join("; ", validation.Findings));
    }

    [Fact]
    public async Task Migration_rollback_and_reapply_restore_the_same_schema_fingerprint()
    {
        var provisioned = await ProvisionAsync("exits_consumer_rehearse");
        await using var db = CreateContext(provisioned.OwnerConnectionString);
        var migrator = db.GetService<IMigrator>();

        await migrator.MigrateAsync();
        var afterApply = await ConsumerSchemaSnapshot.FingerprintAsync(provisioned.OwnerConnectionString);

        await migrator.MigrateAsync("0");
        var afterRollback = await ConsumerSchemaSnapshot.CaptureAsync(provisioned.OwnerConnectionString);
        Assert.Equal(0, afterRollback.PersonalTableCount);

        await migrator.MigrateAsync();
        var afterReapply = await ConsumerSchemaSnapshot.FingerprintAsync(provisioned.OwnerConnectionString);
        Assert.Equal(afterApply, afterReapply);
    }

    [Fact]
    public async Task Pending_pair_index_and_soft_deleted_email_uniqueness_are_enforced()
    {
        var provisioned = await ProvisionAsync("exits_consumer_constraints");
        await using var db = CreateContext(provisioned.OwnerConnectionString);
        await db.Database.MigrateAsync();

        var owner = Guid.NewGuid();
        var requester = Guid.NewGuid();
        var target = Guid.NewGuid();
        var contactId = Guid.NewGuid();
        await InsertContactAsync(provisioned.OwnerConnectionString, contactId, requester, "pair@example.test", deleted: false);
        await InsertPendingRequestAsync(provisioned.OwnerConnectionString, Guid.NewGuid(), requester, target, contactId);

        var reverseContact = Guid.NewGuid();
        await InsertContactAsync(provisioned.OwnerConnectionString, reverseContact, target, "pair-b@example.test", deleted: false);
        var duplicate = await Assert.ThrowsAsync<PostgresException>(() =>
            InsertPendingRequestAsync(provisioned.OwnerConnectionString, Guid.NewGuid(), target, requester, reverseContact));
        Assert.Equal("23505", duplicate.SqlState);

        var first = Guid.NewGuid();
        await InsertContactAsync(provisioned.OwnerConnectionString, first, owner, "dup@example.test", deleted: false);
        var conflict = await Assert.ThrowsAsync<PostgresException>(() =>
            InsertContactAsync(provisioned.OwnerConnectionString, Guid.NewGuid(), owner, "dup@example.test", deleted: false));
        Assert.Equal("23505", conflict.SqlState);

        await MarkContactDeletedAsync(provisioned.OwnerConnectionString, first);
        await InsertContactAsync(provisioned.OwnerConnectionString, Guid.NewGuid(), owner, "dup@example.test", deleted: false);
    }

    [Fact]
    public async Task Least_privilege_app_role_can_write_rows_and_cannot_create_tables()
    {
        var provisioned = await ProvisionAsync("exits_consumer_privs");
        await using var db = CreateContext(provisioned.OwnerConnectionString);
        await db.Database.MigrateAsync();
        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);
        await ConsumerDatabaseProvisioning.GrantBackupReadAsync(provisioned.OwnerConnectionString, provisioned.BackupRole);

        await InsertTodoAsync(provisioned.AppConnectionString, Guid.NewGuid(), Guid.NewGuid());

        await using var app = new NpgsqlConnection(provisioned.AppConnectionString);
        await app.OpenAsync();
        await using var ddl = app.CreateCommand();
        ddl.CommandText = "CREATE TABLE consumer.privilege_probe (id integer);";
        var denied = await Assert.ThrowsAsync<PostgresException>(() => ddl.ExecuteNonQueryAsync());
        Assert.Equal("42501", denied.SqlState);

        await using var history = app.CreateCommand();
        history.CommandText = "DELETE FROM consumer.\"__EFMigrationsHistory\";";
        var historyDenied = await Assert.ThrowsAsync<PostgresException>(() => history.ExecuteNonQueryAsync());
        Assert.Equal("42501", historyDenied.SqlState);

        await using var backup = new NpgsqlConnection(provisioned.BackupConnectionString);
        await backup.OpenAsync();
        await using var backupRead = backup.CreateCommand();
        backupRead.CommandText = "SELECT COUNT(*) FROM consumer.personal_todos;";
        Assert.True(Convert.ToInt32(await backupRead.ExecuteScalarAsync()) >= 1);
        await using var backupWrite = backup.CreateCommand();
        backupWrite.CommandText =
            """
            INSERT INTO consumer.personal_todos (
              id, owner_user_identity_id, title, priority, status, created_at_utc, updated_at_utc, version)
            VALUES (@id, @owner, 'Todo', 'Normal', 'Open', now(), now(), 1);
            """;
        backupWrite.Parameters.AddWithValue("id", Guid.NewGuid());
        backupWrite.Parameters.AddWithValue("owner", Guid.NewGuid());
        var backupDenied = await Assert.ThrowsAsync<PostgresException>(() => backupWrite.ExecuteNonQueryAsync());
        Assert.Equal("42501", backupDenied.SqlState);
    }

    [Fact]
    public async Task Consumer_backup_restore_preserves_schema_on_a_second_disposable_database()
    {
        await using var source = new PostgreSqlBuilder()
            .WithImage("postgres:18")
            .WithDatabase("exits_consumer")
            .Build();
        await using var target = new PostgreSqlBuilder()
            .WithImage("postgres:18")
            .WithDatabase("exits_consumer")
            .Build();
        await source.StartAsync();
        await target.StartAsync();

        var sourceCs = source.GetConnectionString();
        var targetCs = target.GetConnectionString();
        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(sourceCs);
        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(targetCs);

        await using (var db = CreateContext(sourceCs))
        {
            await db.Database.MigrateAsync();
            await ConsumerCleanInitialization.SeedKnownFeatureDefinitionsAsync(db, DateTimeOffset.UtcNow);
        }

        var outDir = Path.Combine(Path.GetTempPath(), "exits-consumer-backup", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(outDir);
        try
        {
            var service = new PostgreSqlBackupService();
            var backup = await service.CreateBackupAsync(new BackupRequest(
                ExItsBackupDatabaseKind.Consumer,
                sourceCs,
                outDir,
                "Testing",
                DockerContainerId: source.Id));
            Assert.Equal(ExItsBackupDatabaseKind.Consumer, backup.Manifest.DatabaseKind);
            await PostgreSqlBackupService.VerifyArtifactAsync(backup.ArtifactPath, backup.ManifestPath);

            var restored = await service.RestoreAsync(new RestoreRequest(
                ExItsBackupDatabaseKind.Consumer,
                targetCs,
                backup.ArtifactPath,
                backup.ManifestPath,
                DockerContainerId: target.Id));
            Assert.True(restored.Succeeded, restored.Message);

            var validation = await RestoreValidator.ValidateConsumerAsync(
                targetCs,
                new Dictionary<string, long> { ["personal_feature_definitions"] = 2 });
            Assert.True(validation.Passed, string.Join("; ", validation.Findings));
        }
        finally
        {
            if (Directory.Exists(outDir))
            {
                Directory.Delete(outDir, true);
            }
        }
    }

    [Fact]
    public async Task Target_guard_refuses_local_validation_and_platform_databases()
    {
        Assert.Throws<InvalidOperationException>(() =>
            ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(
                "Host=127.0.0.1;Port=15533;Database=exits_consumer;Username=postgres;Password=x"));
        Assert.Throws<InvalidOperationException>(() =>
            ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(
                "Host=127.0.0.1;Port=5432;Database=exits_platform;Username=postgres;Password=x"));
        Assert.Throws<InvalidOperationException>(() =>
            ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(
                "Host=127.0.0.1;Port=5434;Database=exits_consumer;Username=postgres;Password=x"));
        ConsumerDatabaseTargetGuard.EnsureDisposableOrDesignTarget(_container.GetConnectionString());

        var adminMigrate = await Assert.ThrowsAsync<InvalidOperationException>(() =>
            ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(_container.GetConnectionString()));
        Assert.Contains("owner role", adminMigrate.Message, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public void Cross_owner_catalog_and_identity_lifecycle_reject_staff_identities()
    {
        Assert.Equal(29, ConsumerCrossOwnerReferencePolicy.All.Count);
        Assert.Equal(27, ConsumerCrossOwnerReferencePolicy.All.Count(r => r.Owner == "PlatformIdentity"));
        Assert.Equal(2, ConsumerCrossOwnerReferencePolicy.All.Count(r => r.Owner == "PlatformOrganization"));
        Assert.Equal(68, ConsumerConnectionPoolBudget.CombinedSingleHostBudget);
        Assert.Equal(29, ConsumerConnectionPoolBudget.Headroom);
        Assert.True(ConsumerConnectionPoolBudget.Headroom >= ConsumerConnectionPoolBudget.MinimumMaintenanceReserve);

        var personal = new ConsumerIdentitySnapshot(Guid.NewGuid(), "Personal", null, false);
        Assert.True(ConsumerIdentityLifecycle.ValidateWrite(personal.IdentityId, personal).IsAccepted);

        var staff = new ConsumerIdentitySnapshot(Guid.NewGuid(), "Organization", Guid.NewGuid(), false);
        Assert.False(ConsumerIdentityLifecycle.ValidateWrite(staff.IdentityId, staff).IsAccepted);

        var disabled = new ConsumerIdentitySnapshot(Guid.NewGuid(), "Personal", null, true);
        Assert.False(ConsumerIdentityLifecycle.ValidateWrite(disabled.IdentityId, disabled).IsAccepted);

        var platform = new ConsumerIdentitySnapshot(Guid.NewGuid(), "Platform", null, false);
        Assert.False(ConsumerIdentityLifecycle.ValidateWrite(platform.IdentityId, platform).IsAccepted);

        var bound = new ConsumerIdentitySnapshot(Guid.NewGuid(), "Personal", Guid.NewGuid(), false);
        Assert.False(ConsumerIdentityLifecycle.ValidateWrite(bound.IdentityId, bound).IsAccepted);

        Assert.False(ConsumerIdentityLifecycle.ValidateWrite(Guid.Empty, personal).IsAccepted);
        Assert.False(ConsumerIdentityLifecycle.ValidateWrite(personal.IdentityId, null).IsAccepted);
        Assert.Contains("disables or deletes", string.Join(' ', ConsumerIdentityLifecycle.DeletionLifecycleSteps), StringComparison.OrdinalIgnoreCase);
        Assert.NotEmpty(ConsumerRuntimeImplementationGates.MandatoryBeforeConsumerRuntime);
    }

    [Fact]
    public void Design_time_factory_requires_an_explicit_guarded_connection_string()
    {
        var previous = Environment.GetEnvironmentVariable("CONSUMER_DATABASE");
        try
        {
            Environment.SetEnvironmentVariable("CONSUMER_DATABASE", null);
            var factory = new ConsumerDbContextDesignTimeFactory();
            var missing = Assert.Throws<InvalidOperationException>(() => factory.CreateDbContext([]));
            Assert.Contains("CONSUMER_DATABASE", missing.Message, StringComparison.Ordinal);

            Environment.SetEnvironmentVariable(
                "CONSUMER_DATABASE",
                "Host=127.0.0.1;Port=5434;Database=exits_consumer;Username=postgres;Password=x");
            Assert.Throws<InvalidOperationException>(() => factory.CreateDbContext([]));

            Environment.SetEnvironmentVariable(
                "CONSUMER_DATABASE",
                "Host=127.0.0.1;Port=55432;Database=exits_consumer;Username=postgres;Password=x");
            using var db = factory.CreateDbContext([]);
            Assert.NotNull(db);
        }
        finally
        {
            Environment.SetEnvironmentVariable("CONSUMER_DATABASE", previous);
        }
    }

    private async Task<ConsumerProvisionedDatabase> ProvisionAsync(string databaseName)
    {
        var ownerPassword = Guid.NewGuid().ToString("N");
        var appPassword = Guid.NewGuid().ToString("N");
        var backupPassword = Guid.NewGuid().ToString("N");
        return await ConsumerDatabaseProvisioning.ProvisionAsync(
            _container.GetConnectionString(),
            databaseName,
            ownerPassword,
            appPassword,
            backupPassword,
            ownerRole: databaseName + "_owner",
            appRole: databaseName + "_app",
            backupRole: databaseName + "_backup");
    }

    private static ConsumerDbContext CreateContext(string connectionString) =>
        new(ConsumerPersistence.CreateOptions(connectionString));

    private static async Task InsertContactAsync(
        string connectionString,
        Guid id,
        Guid owner,
        string email,
        bool deleted)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            INSERT INTO consumer.personal_contacts (
              id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
            VALUES (@id, @owner, 'Contact', @email, 'Active', @deleted, now(), now());
            """;
        cmd.Parameters.AddWithValue("id", id);
        cmd.Parameters.AddWithValue("owner", owner);
        cmd.Parameters.AddWithValue("email", email);
        cmd.Parameters.AddWithValue("deleted", deleted);
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task MarkContactDeletedAsync(string connectionString, Guid id)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            UPDATE consumer.personal_contacts
            SET is_deleted = TRUE, deleted_at_utc = now(), status = 'Archived', updated_at_utc = now()
            WHERE id = @id;
            """;
        cmd.Parameters.AddWithValue("id", id);
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task InsertPendingRequestAsync(
        string connectionString,
        Guid id,
        Guid requester,
        Guid target,
        Guid contactId)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            INSERT INTO consumer.personal_connection_requests (
              id, requester_user_identity_id, target_user_identity_id, requester_contact_id,
              status, created_at_utc, updated_at_utc, expires_at_utc)
            VALUES (@id, @requester, @target, @contact, 'Pending', now(), now(), now() + interval '7 days');
            """;
        cmd.Parameters.AddWithValue("id", id);
        cmd.Parameters.AddWithValue("requester", requester);
        cmd.Parameters.AddWithValue("target", target);
        cmd.Parameters.AddWithValue("contact", contactId);
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task InsertTodoAsync(string connectionString, Guid id, Guid owner)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            INSERT INTO consumer.personal_todos (
              id, owner_user_identity_id, title, priority, status, created_at_utc, updated_at_utc, version)
            VALUES (@id, @owner, 'Todo', 'Normal', 'Open', now(), now(), 1);
            """;
        cmd.Parameters.AddWithValue("id", id);
        cmd.Parameters.AddWithValue("owner", owner);
        await cmd.ExecuteNonQueryAsync();
    }
}

internal sealed record ConsumerSchemaSnapshot(
    int PersonalTableCount,
    int CrossOwnerForeignKeyCount,
    int IntraConsumerForeignKeyCount,
    IReadOnlyList<string> IndexNames,
    string ContactEmailIndexDefinition,
    int FeatureDefinitionCount,
    bool HasPlatformUsersTable,
    bool HasOrganizationsTable)
{
    public static async Task<ConsumerSchemaSnapshot> CaptureAsync(string connectionString)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();

        var tables = await ScalarIntAsync(connection,
            """
            SELECT COUNT(*)::int FROM information_schema.tables
            WHERE table_schema = 'consumer' AND table_type = 'BASE TABLE' AND table_name LIKE 'personal_%';
            """);
        var cross = await ScalarIntAsync(connection,
            """
            SELECT COUNT(*)::int
            FROM information_schema.table_constraints tc
            JOIN information_schema.constraint_column_usage ccu
              ON ccu.constraint_name = tc.constraint_name AND ccu.constraint_schema = tc.constraint_schema
            WHERE tc.constraint_type = 'FOREIGN KEY'
              AND tc.table_schema = 'consumer'
              AND ccu.table_schema <> 'consumer';
            """);
        var intra = await ScalarIntAsync(connection,
            """
            SELECT COUNT(*)::int
            FROM information_schema.table_constraints
            WHERE constraint_type = 'FOREIGN KEY' AND table_schema = 'consumer';
            """);
        var indexes = new List<string>();
        await using (var cmd = connection.CreateCommand())
        {
            cmd.CommandText = "SELECT indexname FROM pg_indexes WHERE schemaname = 'consumer' ORDER BY indexname;";
            await using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                indexes.Add(reader.GetString(0));
            }
        }

        var emailIndex = await ScalarStringAsync(connection,
            """
            SELECT indexdef FROM pg_indexes
            WHERE schemaname = 'consumer' AND indexname = 'ux_personal_contacts_owner_active_email';
            """);
        var features = 0;
        if (tables == 21)
        {
            features = await ScalarIntAsync(connection, "SELECT COUNT(*)::int FROM consumer.personal_feature_definitions;");
        }

        var platformUsers = await ScalarIntAsync(connection,
            "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_name = 'platform_users';") > 0;
        var organizations = await ScalarIntAsync(connection,
            "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_name = 'organizations';") > 0;

        return new ConsumerSchemaSnapshot(tables, cross, intra, indexes, emailIndex, features, platformUsers, organizations);
    }

    public static async Task<string> FingerprintAsync(string connectionString)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var cmd = connection.CreateCommand();
        cmd.CommandText =
            """
            SELECT md5(string_agg(item, '|' ORDER BY item))
            FROM (
              SELECT table_name || '.' || column_name || ':' || data_type AS item
              FROM information_schema.columns
              WHERE table_schema = 'consumer'
              UNION ALL
              SELECT indexname || ':' || indexdef
              FROM pg_indexes
              WHERE schemaname = 'consumer'
              UNION ALL
              SELECT conname || ':' || pg_get_constraintdef(oid)
              FROM pg_constraint
              WHERE connamespace = 'consumer'::regnamespace
            ) s;
            """;
        return Convert.ToString(await cmd.ExecuteScalarAsync()) ?? string.Empty;
    }

    private static async Task<int> ScalarIntAsync(NpgsqlConnection connection, string sql)
    {
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = sql;
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private static async Task<string> ScalarStringAsync(NpgsqlConnection connection, string sql)
    {
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = sql;
        return Convert.ToString(await cmd.ExecuteScalarAsync()) ?? string.Empty;
    }
}

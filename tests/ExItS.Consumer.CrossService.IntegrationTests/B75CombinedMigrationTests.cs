using ExItS.BackupRestore;
using ExItS.Consumer.Infrastructure;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql;

namespace ExItS.Consumer.CrossService.IntegrationTests;

public sealed class B75CombinedMigrationTests
{
    private static readonly string[] CombinedChain =
    [
        "20261224023402_InitialConsumerBaseline",
        "20261224082046_AddConsumerSupportingIndexes",
        "20261224132237_AddConsumerWorkerLeases",
        "20261224132949_AddB74ConsumerWorkflowOutbox",
        "20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness"
    ];

    [Fact]
    public async Task Combined_chain_applies_to_clean_pg18_with_zero_pending_model_changes()
    {
        await using var container = await DisposablePostgres18.StartAsync("exits_consumer_admin");
        var provisioned = await ProvisionAsync(container, "exits_consumer_b75_clean");
        await ConsumerDatabaseProvisioning.ApplyMigrationsAsOwnerAsync(provisioned.OwnerConnectionString);
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString));
        Assert.False(db.Database.HasPendingModelChanges());
        Assert.Equal(CombinedChain, db.Database.GetMigrations().ToArray());
        Assert.Equal(CombinedChain, (await db.Database.GetAppliedMigrationsAsync()).ToArray());

        await ConsumerDatabaseProvisioning.GrantAppDmlAsync(provisioned.OwnerConnectionString, provisioned.AppRole);
        await ConsumerDatabaseProvisioning.GrantBackupReadAsync(provisioned.OwnerConnectionString, provisioned.BackupRole);

        var validation = await RestoreValidator.ValidateConsumerAsync(provisioned.OwnerConnectionString);
        Assert.True(validation.Passed, string.Join("; ", validation.Findings));

        await using var conn = new NpgsqlConnection(provisioned.OwnerConnectionString);
        await conn.OpenAsync();
        Assert.Equal(1, await ScalarIntAsync(conn, "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema='consumer' AND table_name='outbox_messages';"));
        Assert.Equal(1, await ScalarIntAsync(conn, "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema='consumer' AND table_name='inbox_messages';"));
        Assert.Equal(0, await ScalarIntAsync(conn, """
            SELECT COUNT(*)::int
            FROM information_schema.table_constraints tc
            JOIN information_schema.constraint_column_usage ccu
              ON ccu.constraint_name = tc.constraint_name AND ccu.constraint_schema = tc.constraint_schema
            WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'consumer' AND ccu.table_schema <> 'consumer';
            """));
        Assert.Equal(0, await ScalarIntAsync(conn, "SELECT COUNT(*)::int FROM information_schema.tables WHERE table_name IN ('platform_users','organizations');"));
    }

    [Fact]
    public async Task Upgrade_from_accepted_b732d_foundation_applies_pending_b74_outbox()
    {
        await using var container = await DisposablePostgres18.StartAsync("exits_consumer_admin");
        var provisioned = await ProvisionAsync(container, "exits_consumer_b75_upgrade");
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString));
        var migrator = db.GetService<IMigrator>();
        await migrator.MigrateAsync("20261224132237_AddConsumerWorkerLeases");
        await ApplyAcceptedB732BSchemaWithoutB74OutboxAsync(provisioned.OwnerConnectionString);

        await using (var conn = new NpgsqlConnection(provisioned.OwnerConnectionString))
        {
            await conn.OpenAsync();
            var applied = await ReadAppliedAsync(conn);
            Assert.Contains("20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness", applied);
            Assert.DoesNotContain("20261224132949_AddB74ConsumerWorkflowOutbox", applied);
        }

        await migrator.MigrateAsync();
        Assert.False(db.Database.HasPendingModelChanges());
        Assert.Equal(CombinedChain, (await db.Database.GetAppliedMigrationsAsync()).ToArray());
        var validation = await RestoreValidator.ValidateConsumerAsync(provisioned.OwnerConnectionString);
        Assert.True(validation.Passed, string.Join("; ", validation.Findings));
    }

    [Fact]
    public async Task Rollback_and_reapply_restore_the_combined_schema()
    {
        await using var container = await DisposablePostgres18.StartAsync("exits_consumer_admin");
        var provisioned = await ProvisionAsync(container, "exits_consumer_b75_rehearse");
        await using var db = new ConsumerDbContext(ConsumerPersistence.CreateOptions(provisioned.OwnerConnectionString));
        var migrator = db.GetService<IMigrator>();
        await migrator.MigrateAsync();
        var afterApply = await FingerprintAsync(provisioned.OwnerConnectionString);
        await migrator.MigrateAsync("0");
        await migrator.MigrateAsync();
        Assert.Equal(afterApply, await FingerprintAsync(provisioned.OwnerConnectionString));
        Assert.False(db.Database.HasPendingModelChanges());
    }

    private static Task<ConsumerProvisionedDatabase> ProvisionAsync(DisposablePostgres18 container, string databaseName) =>
        ConsumerDatabaseProvisioning.ProvisionAsync(
            container.GetConnectionString(),
            databaseName,
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            Guid.NewGuid().ToString("N"),
            ownerRole: databaseName + "_owner",
            appRole: databaseName + "_app",
            backupRole: databaseName + "_backup");

    private static async Task<int> ScalarIntAsync(NpgsqlConnection connection, string sql)
    {
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = sql;
        return Convert.ToInt32(await cmd.ExecuteScalarAsync());
    }

    private static async Task<string[]> ReadAppliedAsync(NpgsqlConnection connection)
    {
        await using var cmd = connection.CreateCommand();
        cmd.CommandText = """SELECT "MigrationId" FROM consumer."__EFMigrationsHistory" ORDER BY "MigrationId";""";
        var ids = new List<string>();
        await using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            ids.Add(reader.GetString(0));
        }

        return ids.ToArray();
    }

    private static async Task ApplyAcceptedB732BSchemaWithoutB74OutboxAsync(string ownerConnectionString)
    {
        await using var conn = new NpgsqlConnection(ownerConnectionString);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText =
            """
            DROP INDEX IF EXISTS consumer.ux_personal_contacts_owner_active_email;
            ALTER TABLE consumer.personal_user_profiles ADD COLUMN IF NOT EXISTS profile_photo_content bytea NULL;
            ALTER TABLE consumer.personal_user_profiles ADD COLUMN IF NOT EXISTS profile_photo_content_type character varying(64) NULL;
            ALTER TABLE consumer.personal_user_profiles ADD COLUMN IF NOT EXISTS profile_photo_sha256 character varying(64) NULL;
            ALTER TABLE consumer.personal_user_profiles ADD COLUMN IF NOT EXISTS profile_photo_size_bytes integer NULL;
            ALTER TABLE consumer.personal_user_profiles ADD COLUMN IF NOT EXISTS profile_photo_updated_at_utc timestamp with time zone NULL;
            ALTER TABLE consumer.personal_contacts ADD COLUMN IF NOT EXISTS normalized_email character varying(320)
                GENERATED ALWAYS AS (NULLIF(lower(btrim(email)), '')) STORED;
            ALTER TABLE consumer.personal_user_profiles DROP CONSTRAINT IF EXISTS ck_personal_user_profiles_photo_size;
            ALTER TABLE consumer.personal_user_profiles
                ADD CONSTRAINT ck_personal_user_profiles_photo_size
                CHECK (profile_photo_size_bytes IS NULL OR (profile_photo_size_bytes > 0 AND profile_photo_size_bytes <= 2097152));
            CREATE UNIQUE INDEX IF NOT EXISTS ux_personal_contacts_owner_active_email
                ON consumer.personal_contacts (owner_user_identity_id, normalized_email)
                WHERE normalized_email IS NOT NULL AND is_deleted = FALSE AND status NOT IN ('Deleted', 'Archived');
            INSERT INTO consumer."__EFMigrationsHistory" ("MigrationId", "ProductVersion")
            VALUES ('20261225034051_AddB732BConsumerProfilePhotosAndContactEmailUniqueness', '10.0.4');
            """;
        await cmd.ExecuteNonQueryAsync();
    }

    private static async Task<string> FingerprintAsync(string connectionString)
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
            ) s;
            """;
        return Convert.ToString(await cmd.ExecuteScalarAsync()) ?? string.Empty;
    }
}

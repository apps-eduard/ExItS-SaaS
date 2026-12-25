using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests;

/// <summary>
/// R1: Platform Personal migrations 20261130120000 and 20261130140000 on disposable PostgreSQL.
/// </summary>
public sealed class PersonalMigrationReconciliationTests : IAsyncLifetime
{
    private const string MainHead = "20261024075659_AddBranchScheduledOrderSettings";
    private const string TransactionDate = "20261130120000_AddPersonalUtangTransactionDate";
    private const string SoftDelete = "20261130140000_AddPersonalContactSoftDelete";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .Build();

    private string ConnectionString => _container.GetConnectionString();

    public async Task InitializeAsync()
    {
        await _container.StartAsync().ConfigureAwait(false);
        if (ConnectionString.Contains("15533", StringComparison.Ordinal)
            || ConnectionString.Contains("15534", StringComparison.Ordinal))
        {
            throw new InvalidOperationException("R1 tests must not target shared Local Validation databases.");
        }
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public async Task Fresh_database_applies_all_103_platform_migrations()
    {
        var applied = await MigrateLatestAsync();
        Assert.Equal(103, applied.Count);
        Assert.Contains(TransactionDate, applied);
        Assert.Contains(SoftDelete, applied);
        await AssertPersonalColumnsAsync();
    }

    [Fact]
    public async Task Upgrade_from_main_100_preserves_historical_rows_and_adds_columns()
    {
        await MigrateToAsync(MainHead);
        var owner = Guid.NewGuid();
        var contactId = Guid.NewGuid();
        var relationshipId = Guid.NewGuid();
        var entryId = Guid.NewGuid();
        await SeedOwnerAsync(owner);
        await SeedHistoricalPersonalRowsAsync(owner, contactId, relationshipId, entryId);

        var applied = await MigrateLatestAsync();
        Assert.Equal(103, applied.Count);
        await AssertPersonalColumnsAsync();

        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using (var contact = new NpgsqlCommand(
            "SELECT is_deleted, email, status FROM platform.personal_contacts WHERE id = @id",
            connection))
        {
            contact.Parameters.AddWithValue("id", contactId);
            await using var reader = await contact.ExecuteReaderAsync();
            Assert.True(await reader.ReadAsync());
            Assert.False(reader.GetBoolean(0));
            Assert.Equal("keep@example.test", reader.GetString(1));
            Assert.Equal("Active", reader.GetString(2));
        }

        await using (var relationship = new NpgsqlCommand(
            "SELECT transaction_date FROM platform.personal_debt_relationships WHERE id = @id",
            connection))
        {
            relationship.Parameters.AddWithValue("id", relationshipId);
            var value = await relationship.ExecuteScalarAsync();
            Assert.Equal(DBNull.Value, value);
        }

        await using (var entry = new NpgsqlCommand(
            "SELECT transaction_date, notes FROM platform.personal_utang_entries WHERE id = @id",
            connection))
        {
            entry.Parameters.AddWithValue("id", entryId);
            await using var reader = await entry.ExecuteReaderAsync();
            Assert.True(await reader.ReadAsync());
            Assert.True(reader.IsDBNull(0));
            Assert.Equal("Historical purpose", reader.GetString(1));
        }
    }

    [Fact]
    public async Task Current_103_migration_set_is_idempotent_when_applied_twice()
    {
        var first = await MigrateLatestAsync();
        var second = await MigrateLatestAsync();
        Assert.Equal(first, second);
        Assert.Equal(103, second.Count);

        await using var context = CreateContext();
        Assert.Empty(await context.Database.GetPendingMigrationsAsync());
        await AssertPersonalColumnsAsync();
    }

    [Fact]
    public async Task B74_workflow_migration_rolls_back_and_reapplies()
    {
        var applied = await MigrateLatestAsync();
        Assert.Contains("20261224132919_AddB74PlatformWorkflowOutbox", applied);
        await AssertWorkflowTablesAsync(expectedPresent: true);

        await MigrateToAsync("20261130140000_AddPersonalContactSoftDelete");
        await AssertWorkflowTablesAsync(expectedPresent: false);

        var reapplied = await MigrateLatestAsync();
        Assert.Contains("20261224132919_AddB74PlatformWorkflowOutbox", reapplied);
        await AssertWorkflowTablesAsync(expectedPresent: true);
    }

    [Fact]
    public async Task Soft_delete_sets_archived_allows_email_reuse_and_blocks_restore_conflict()
    {
        await MigrateLatestAsync();
        var owner = Guid.NewGuid();
        var originalId = Guid.NewGuid();
        var replacementId = Guid.NewGuid();
        await SeedOwnerAsync(owner);
        await InsertContactAsync(originalId, owner, "Original", "reuse@example.test", "Active", isDeleted: false);

        await using (var connection = new NpgsqlConnection(ConnectionString))
        {
            await connection.OpenAsync();
            await using var softDelete = new NpgsqlCommand(
                """
                UPDATE platform.personal_contacts
                SET is_deleted = TRUE,
                    deleted_at_utc = NOW(),
                    deleted_by_user_id = @owner,
                    status = 'Archived'
                WHERE id = @id
                """,
                connection);
            softDelete.Parameters.AddWithValue("owner", owner);
            softDelete.Parameters.AddWithValue("id", originalId);
            Assert.Equal(1, await softDelete.ExecuteNonQueryAsync());
        }

        await InsertContactAsync(replacementId, owner, "Replacement", "reuse@example.test", "Active", isDeleted: false);

        await using (var connection = new NpgsqlConnection(ConnectionString))
        {
            await connection.OpenAsync();
            await using var duplicate = new NpgsqlCommand(
                """
                INSERT INTO platform.personal_contacts (
                    id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
                VALUES (@id, @owner, 'Duplicate', 'reuse@example.test', 'Active', FALSE, NOW(), NOW())
                """,
                connection);
            duplicate.Parameters.AddWithValue("id", Guid.NewGuid());
            duplicate.Parameters.AddWithValue("owner", owner);
            var duplicateEx = await Assert.ThrowsAsync<PostgresException>(() => duplicate.ExecuteNonQueryAsync());
            Assert.Equal("23505", duplicateEx.SqlState);

            await using var restore = new NpgsqlCommand(
                """
                UPDATE platform.personal_contacts
                SET is_deleted = FALSE,
                    deleted_at_utc = NULL,
                    deleted_by_user_id = NULL,
                    status = 'Active'
                WHERE id = @id
                """,
                connection);
            restore.Parameters.AddWithValue("id", originalId);
            var restoreEx = await Assert.ThrowsAsync<PostgresException>(() => restore.ExecuteNonQueryAsync());
            Assert.Equal("23505", restoreEx.SqlState);
        }
    }

    private PlatformDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(ConnectionString).Options);

    private async Task<List<string>> MigrateLatestAsync()
    {
        await using var context = CreateContext();
        await context.Database.MigrateAsync();
        return (await context.Database.GetAppliedMigrationsAsync()).ToList();
    }

    private async Task MigrateToAsync(string migrationId)
    {
        await using var context = CreateContext();
        await context.Database.MigrateAsync(migrationId);
    }

    private async Task AssertWorkflowTablesAsync(bool expectedPresent)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            SELECT COUNT(*)::int
            FROM information_schema.tables
            WHERE table_schema = 'platform'
              AND table_name IN ('outbox_messages', 'inbox_messages', 'workflow_operations', 'account_lifecycle_records')
            """,
            connection);
        var count = Convert.ToInt32(await command.ExecuteScalarAsync());
        Assert.Equal(expectedPresent ? 4 : 0, count);
    }

    private async Task AssertPersonalColumnsAsync()
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            SELECT table_name, column_name
            FROM information_schema.columns
            WHERE table_schema = 'platform'
              AND (
                    (table_name = 'personal_contacts' AND column_name IN ('is_deleted', 'deleted_at_utc', 'deleted_by_user_id'))
                 OR (table_name = 'personal_debt_relationships' AND column_name = 'transaction_date')
                 OR (table_name = 'personal_utang_entries' AND column_name = 'transaction_date')
              )
            """,
            connection);
        var found = new HashSet<string>(StringComparer.Ordinal);
        await using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            found.Add(reader.GetString(0) + "." + reader.GetString(1));
        }

        Assert.Contains("personal_contacts.is_deleted", found);
        Assert.Contains("personal_contacts.deleted_at_utc", found);
        Assert.Contains("personal_contacts.deleted_by_user_id", found);
        Assert.Contains("personal_debt_relationships.transaction_date", found);
        Assert.Contains("personal_utang_entries.transaction_date", found);
    }

    private async Task SeedOwnerAsync(Guid owner)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            INSERT INTO platform.platform_users (
                id, username, normalized_username, display_name, normalized_email, status, created_at_utc, updated_at_utc)
            VALUES (@id, @username, @username, 'R1 Owner', @email, 'Active', NOW(), NOW())
            """,
            connection);
        var suffix = owner.ToString("N")[..12];
        command.Parameters.AddWithValue("id", owner);
        command.Parameters.AddWithValue("username", "r1" + suffix);
        command.Parameters.AddWithValue("email", $"r1-{suffix}@example.test");
        await command.ExecuteNonQueryAsync();
    }

    private async Task SeedHistoricalPersonalRowsAsync(
        Guid owner,
        Guid contactId,
        Guid relationshipId,
        Guid entryId)
    {
        await InsertContactAsync(contactId, owner, "Historical", "keep@example.test", "Active", isDeleted: false);
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using (var relationship = new NpgsqlCommand(
            """
            INSERT INTO platform.personal_debt_relationships (
                id, ledger_owner_user_identity_id, creditor_user_identity_id, debtor_contact_id,
                currency_code, current_balance, status, created_at_utc, updated_at_utc, aggregate_version)
            VALUES (@id, @owner, @owner, @contact, 'PHP', 25.0000, 'Active', NOW(), NOW(), 1)
            """,
            connection))
        {
            relationship.Parameters.AddWithValue("id", relationshipId);
            relationship.Parameters.AddWithValue("owner", owner);
            relationship.Parameters.AddWithValue("contact", contactId);
            await relationship.ExecuteNonQueryAsync();
        }

        await using var entry = new NpgsqlCommand(
            """
            INSERT INTO platform.personal_utang_entries (
                id, relationship_id, entry_type, amount, signed_delta, balance_after, notes,
                created_by_user_identity_id, created_at_utc, status, intent, confirmation_source)
            VALUES (@id, @rel, 'Loan', 25.0000, 25.0000, 25.0000, 'Historical purpose',
                @owner, NOW(), 'Confirmed', 'Regular', 'None')
            """,
            connection);
        entry.Parameters.AddWithValue("id", entryId);
        entry.Parameters.AddWithValue("rel", relationshipId);
        entry.Parameters.AddWithValue("owner", owner);
        await entry.ExecuteNonQueryAsync();
    }

    private async Task InsertContactAsync(
        Guid id,
        Guid owner,
        string name,
        string email,
        string status,
        bool isDeleted)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        var sql = isDeleted
            ? """
              INSERT INTO platform.personal_contacts (
                  id, owner_user_identity_id, display_name, email, status, is_deleted, created_at_utc, updated_at_utc)
              VALUES (@id, @owner, @name, @email, @status, TRUE, NOW(), NOW())
              """
            : """
              INSERT INTO platform.personal_contacts (
                  id, owner_user_identity_id, display_name, email, status, created_at_utc, updated_at_utc)
              VALUES (@id, @owner, @name, @email, @status, NOW(), NOW())
              """;
        await using var command = new NpgsqlCommand(sql, connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("owner", owner);
        command.Parameters.AddWithValue("name", name);
        command.Parameters.AddWithValue("email", email);
        command.Parameters.AddWithValue("status", status);
        await command.ExecuteNonQueryAsync();
    }
}

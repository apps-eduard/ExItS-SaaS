using ExItS.DatabaseGovernance.Testing;
using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Personal;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Infrastructure;
using ExItS.Platform.Infrastructure.Persistence;
using ExItS.Platform.Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests.DatabaseGovernance;

/// <summary>
/// Soft-delete integrity that the use-case suite (PersonalContactSoftDeleteUseCaseTests) does not cover:
/// deletion blocked by open financial records, and the filtered unique email index enforced by PostgreSQL itself.
/// </summary>
public sealed class PersonalContactSoftDeleteIntegrityTests : IAsyncLifetime
{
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
    public async Task Soft_delete_is_blocked_while_financial_records_are_open()
    {
        var owner = await SeedUserAsync();
        var contact = await InsertContactAsync(owner, null);
        await InsertRelationshipAsync(owner, contact, 125.5m, "Active");

        var result = await SoftDeleteAsync(owner, contact);
        Assert.False(result.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.PersonalContactDeleteBlocked, result.ErrorCode);
        var row = await ReadContactAsync(contact);
        Assert.False(row.IsDeleted);
        Assert.Equal("Active", row.Status);
    }

    [Fact]
    public async Task Database_rejects_a_second_active_contact_with_the_same_email_regardless_of_application_checks()
    {
        var owner = await SeedUserAsync();
        await InsertContactAsync(owner, "dup@example.test");
        var duplicate = await Assert.ThrowsAsync<PostgresException>(() => InsertContactAsync(owner, "dup@example.test"));
        Assert.Equal(PostgresErrorCodes.UniqueViolation, duplicate.SqlState);

        var otherOwner = await SeedUserAsync();
        await InsertContactAsync(otherOwner, "dup@example.test");
    }

    private async Task<ApplicationResult<PersonalContactDto>> SoftDeleteAsync(Guid owner, Guid contact)
    {
        await using var context = CreateContext();
        var unitOfWork = new PlatformUnitOfWork(context);
        var clock = new SystemClock();
        var useCase = new SoftDeletePersonalContact(
            new PersonalContactRepository(context),
            new PersonalDebtRelationshipRepository(context),
            new PersonalUtangEntryRepository(context),
            new PersonalReminderRepository(context),
            new AuditWriter(new AuditRecordRepository(context), unitOfWork, clock),
            unitOfWork,
            clock);
        return await useCase.ExecuteAsync(PlatformUserId.From(owner), contact);
    }

    private PlatformDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(ConnectionString).Options);

    private async Task<Guid> SeedUserAsync()
    {
        var id = Guid.NewGuid();
        var suffix = id.ToString("N")[..12];
        await ExecAsync(
            """
            INSERT INTO platform.platform_users (
                id, username, normalized_username, display_name, normalized_email, status, created_at_utc, updated_at_utc)
            VALUES (@id, @username, @username, 'Soft Delete Owner', @email, 'Active', NOW(), NOW())
            """,
            ("id", id),
            ("username", "sd" + suffix),
            ("email", $"sd-{suffix}@example.test"));
        return id;
    }

    private async Task<Guid> InsertContactAsync(Guid owner, string? email)
    {
        var id = Guid.NewGuid();
        await ExecAsync(
            """
            INSERT INTO platform.personal_contacts (id, owner_user_identity_id, display_name, email, status, created_at_utc, updated_at_utc)
            VALUES (@id, @owner, 'Local Contact', @email, 'Active', NOW(), NOW())
            """,
            ("id", id),
            ("owner", owner),
            ("email", (object?)email ?? DBNull.Value));
        return id;
    }

    private async Task InsertRelationshipAsync(Guid owner, Guid debtorContact, decimal balance, string status) =>
        await ExecAsync(
            """
            INSERT INTO platform.personal_debt_relationships (
                id, ledger_owner_user_identity_id, creditor_user_identity_id, debtor_contact_id,
                currency_code, current_balance, status, created_at_utc, updated_at_utc, aggregate_version)
            VALUES (@id, @owner, @owner, @contact, 'PHP', @balance, @status, NOW(), NOW(), 1)
            """,
            ("id", Guid.NewGuid()),
            ("owner", owner),
            ("contact", debtorContact),
            ("balance", balance),
            ("status", status));

    private async Task<(bool IsDeleted, string Status)> ReadContactAsync(Guid id)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            "SELECT is_deleted, status FROM platform.personal_contacts WHERE id = @id",
            connection);
        command.Parameters.AddWithValue("id", id);
        await using var reader = await command.ExecuteReaderAsync();
        Assert.True(await reader.ReadAsync());
        return (reader.GetBoolean(0), reader.GetString(1));
    }

    private async Task ExecAsync(string sql, params (string Name, object Value)[] parameters)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        foreach (var (name, value) in parameters)
        {
            command.Parameters.AddWithValue(name, value);
        }

        await command.ExecuteNonQueryAsync();
    }
}

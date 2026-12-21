using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Personal;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;
using ExItS.Platform.Domain.Products;
using ExItS.Platform.Infrastructure.Persistence;
using ExItS.Platform.Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Platform.IntegrationTests;

/// <summary>
/// Contact soft-delete / restore through the application use cases and real repositories on
/// disposable PostgreSQL. Uniqueness is enforced by ux_personal_contacts_owner_active_email.
/// </summary>
public sealed class PersonalContactSoftDeleteUseCaseTests : IAsyncLifetime
{
    private const string ReusedEmail = "reuse@example.test";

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
            throw new InvalidOperationException("Contact soft-delete tests must not target shared Local Validation databases.");
        }

        await using var context = CreateContext();
        await context.Database.MigrateAsync();
    }

    public async Task DisposeAsync() => await _container.DisposeAsync().ConfigureAwait(false);

    [Fact]
    public async Task Delete_reuse_restore_conflict_and_valid_restore_follow_active_email_uniqueness()
    {
        var owner = await SeedOwnerAsync();
        var clock = new SteppingClock(new DateTimeOffset(2026, 12, 1, 8, 0, 0, TimeSpan.Zero));

        var original = await AddContactAsync(owner, "Original", ReusedEmail, clock);

        await using (var scope = CreateScope(clock))
        {
            var deleted = await scope.SoftDelete.ExecuteAsync(owner, original);
            Assert.True(deleted.IsSuccess, deleted.ErrorMessage);
            Assert.True(deleted.Value!.IsDeleted);
            Assert.Equal(nameof(PersonalContactStatus.Archived), deleted.Value.Status);
            Assert.NotNull(deleted.Value.DeletedAtUtc);
            Assert.Contains(scope.Audit.Actions, a => a == PlatformAuditActions.PersonalContactSoftDeleted);

            var again = await scope.SoftDelete.ExecuteAsync(owner, original);
            Assert.False(again.IsSuccess);
            Assert.Equal(ApplicationErrorCodes.PersonalContactNotFound, again.ErrorCode);

            var listedDeleted = await new ListDeletedPersonalContacts(scope.Contacts).ExecuteAsync(owner);
            Assert.Contains(listedDeleted, c => c.Id == original);
        }

        var replacement = await AddContactAsync(owner, "Replacement", ReusedEmail, clock);

        var duplicate = await Assert.ThrowsAsync<PersistenceConflictException>(
            () => AddContactAsync(owner, "Duplicate", ReusedEmail, clock));
        Assert.Equal(ApplicationErrorCodes.PersonalContactEmailConflict, duplicate.ErrorCode);

        await using (var scope = CreateScope(clock))
        {
            var conflict = await scope.Restore.ExecuteAsync(owner, original);
            Assert.False(conflict.IsSuccess);
            Assert.Equal(ApplicationErrorCodes.PersonalContactEmailConflict, conflict.ErrorCode);
            Assert.True((await scope.Contacts.GetByIdAsync(PersonalContactId.From(original)))!.IsDeleted);

            var deletedReplacement = await scope.SoftDelete.ExecuteAsync(owner, replacement);
            Assert.True(deletedReplacement.IsSuccess, deletedReplacement.ErrorMessage);
        }

        await using (var scope = CreateScope(clock))
        {
            var restored = await scope.Restore.ExecuteAsync(owner, original);
            Assert.True(restored.IsSuccess, restored.ErrorMessage);
            Assert.False(restored.Value!.IsDeleted);
            Assert.Equal(nameof(PersonalContactStatus.Active), restored.Value.Status);
            Assert.Equal(ReusedEmail, restored.Value.Email);
            Assert.Contains(scope.Audit.Actions, a => a == PlatformAuditActions.PersonalContactRestored);

            var active = await scope.Contacts.FindActiveByOwnerAndNormalizedEmailAsync(owner, ReusedEmail);
            Assert.Equal(original, active!.Id.Value);

            var restoreActive = await scope.Restore.ExecuteAsync(owner, original);
            Assert.False(restoreActive.IsSuccess);
            Assert.Equal(ApplicationErrorCodes.PersonalContactNotFound, restoreActive.ErrorCode);
        }
    }

    [Fact]
    public async Task Other_owner_cannot_delete_or_restore_and_same_email_is_independent_per_owner()
    {
        var owner = await SeedOwnerAsync();
        var other = await SeedOwnerAsync();
        var clock = new SteppingClock(new DateTimeOffset(2026, 12, 2, 8, 0, 0, TimeSpan.Zero));

        var mine = await AddContactAsync(owner, "Mine", ReusedEmail, clock);
        await AddContactAsync(other, "Theirs", ReusedEmail, clock);

        await using var scope = CreateScope(clock);
        var foreignDelete = await scope.SoftDelete.ExecuteAsync(other, mine);
        Assert.False(foreignDelete.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.PersonalContactNotFound, foreignDelete.ErrorCode);

        var deleted = await scope.SoftDelete.ExecuteAsync(owner, mine);
        Assert.True(deleted.IsSuccess, deleted.ErrorMessage);

        var foreignRestore = await scope.Restore.ExecuteAsync(other, mine);
        Assert.False(foreignRestore.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.PersonalContactNotFound, foreignRestore.ErrorCode);

        var restored = await scope.Restore.ExecuteAsync(owner, mine);
        Assert.True(restored.IsSuccess, restored.ErrorMessage);
    }

    private PlatformDbContext CreateContext() =>
        new(new DbContextOptionsBuilder<PlatformDbContext>().UseNpgsql(ConnectionString).Options);

    private UseCaseScope CreateScope(IClock clock)
    {
        var db = CreateContext();
        var contacts = new PersonalContactRepository(db);
        var unitOfWork = new PlatformUnitOfWork(db);
        var audit = new RecordingAudit();
        return new UseCaseScope(
            db,
            contacts,
            audit,
            new SoftDeletePersonalContact(
                contacts,
                new PersonalDebtRelationshipRepository(db),
                new PersonalUtangEntryRepository(db),
                new PersonalReminderRepository(db),
                audit,
                unitOfWork,
                clock),
            new RestorePersonalContact(contacts, audit, unitOfWork, clock));
    }

    private async Task<Guid> AddContactAsync(PlatformUserId owner, string name, string email, IClock clock)
    {
        await using var db = CreateContext();
        var contact = PersonalContact.Create(owner, name, phone: null, email, clock.UtcNow);
        await new PersonalContactRepository(db).AddAsync(contact);
        await new PlatformUnitOfWork(db).SaveChangesAsync();
        return contact.Id.Value;
    }

    private async Task<PlatformUserId> SeedOwnerAsync()
    {
        var id = Guid.NewGuid();
        var suffix = id.ToString("N")[..12];
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            INSERT INTO platform.platform_users (
                id, username, normalized_username, display_name, normalized_email, status, created_at_utc, updated_at_utc)
            VALUES (@id, @username, @username, 'Contact Owner', @email, 'Active', NOW(), NOW())
            """,
            connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("username", "cso" + suffix);
        command.Parameters.AddWithValue("email", $"cso-{suffix}@example.test");
        await command.ExecuteNonQueryAsync();
        return PlatformUserId.From(id);
    }

    private sealed record UseCaseScope(
        PlatformDbContext Db,
        PersonalContactRepository Contacts,
        RecordingAudit Audit,
        SoftDeletePersonalContact SoftDelete,
        RestorePersonalContact Restore) : IAsyncDisposable
    {
        public ValueTask DisposeAsync() => Db.DisposeAsync();
    }

    private sealed class SteppingClock(DateTimeOffset start) : IClock
    {
        private DateTimeOffset _now = start;

        public DateTimeOffset UtcNow => _now = _now.AddSeconds(1);
    }

    private sealed class RecordingAudit : IAuditWriter
    {
        public List<string> Actions { get; } = [];

        public Task WriteAsync(
            string actorIdentifier,
            AuditActorType actorType,
            string actionCode,
            string targetType,
            string targetId,
            AuditOutcome outcome,
            PlatformOrganizationId? organizationId = null,
            ProductCode? productCode = null,
            string? correlationId = null,
            string? reason = null,
            string? summary = null,
            CancellationToken cancellationToken = default)
        {
            Actions.Add(actionCode);
            return Task.CompletedTask;
        }
    }
}

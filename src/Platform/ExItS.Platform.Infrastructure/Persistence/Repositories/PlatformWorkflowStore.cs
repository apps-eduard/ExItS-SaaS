using ExItS.Platform.Application.Personal;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;
using ExItS.Platform.Infrastructure.Persistence.Personal;
using ExItS.Platform.Infrastructure.Persistence.Workflow;
using Microsoft.EntityFrameworkCore;

namespace ExItS.Platform.Infrastructure.Persistence.Repositories;

internal sealed class PlatformWorkflowStore(PlatformDbContext db) : IPlatformWorkflowStore
{
    public async Task<PlatformWorkflowOperation?> FindAsync(
        Guid actorUserIdentityId,
        string operation,
        string idempotencyKey,
        CancellationToken cancellationToken = default)
    {
        var record = await db.PlatformWorkflowOperations.AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.ActorUserIdentityId == actorUserIdentityId
                     && x.Operation == operation
                     && x.IdempotencyKey == idempotencyKey,
                cancellationToken)
            .ConfigureAwait(false);
        return record is null ? null : ToOperation(record);
    }

    public Task AddAsync(PlatformWorkflowOperation operation, CancellationToken cancellationToken = default)
    {
        db.PlatformWorkflowOperations.Add(ToRecord(operation));
        return Task.CompletedTask;
    }

    public async Task UpdateAsync(PlatformWorkflowOperation operation, CancellationToken cancellationToken = default)
    {
        var record = await db.PlatformWorkflowOperations
            .FirstOrDefaultAsync(x => x.Id == operation.Id, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return;
        }

        record.Status = operation.Status;
        record.UpdatedAtUtc = operation.UpdatedAtUtc;
        record.PayloadHash = operation.PayloadHash;
    }

    public Task EnqueueOutboxAsync(PlatformOutboxMessage message, CancellationToken cancellationToken = default)
    {
        db.PlatformOutboxMessages.Add(ToRecord(message));
        return Task.CompletedTask;
    }

    public async Task<IReadOnlyList<PlatformOutboxMessage>> ListDispatchableAsync(
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken = default)
    {
        var pending = PlatformOutboxStatuses.Pending;
        var records = await db.PlatformOutboxMessages
            .Where(x => x.Status == pending && (x.NextAttemptAtUtc == null || x.NextAttemptAtUtc <= utcNow))
            .OrderBy(x => x.CreatedAtUtc)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return records.Select(ToMessage).ToList();
    }

    public async Task UpdateOutboxAsync(PlatformOutboxMessage message, CancellationToken cancellationToken = default)
    {
        var record = await db.PlatformOutboxMessages
            .FirstOrDefaultAsync(x => x.Id == message.Id, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return;
        }

        record.Status = message.Status;
        record.AttemptCount = message.AttemptCount;
        record.NextAttemptAtUtc = message.NextAttemptAtUtc;
        record.PublishedAtUtc = message.PublishedAtUtc;
        record.LastError = message.LastError;
    }

    public Task<bool> InboxContainsAsync(Guid eventId, CancellationToken cancellationToken = default) =>
        db.PlatformInboxMessages.AsNoTracking().AnyAsync(x => x.EventId == eventId, cancellationToken);

    public Task AddInboxAsync(PlatformInboxMessage message, CancellationToken cancellationToken = default)
    {
        db.PlatformInboxMessages.Add(new PlatformInboxMessageRecord
        {
            EventId = message.EventId,
            EventType = message.EventType,
            ProcessedAtUtc = message.ProcessedAtUtc
        });
        return Task.CompletedTask;
    }

    public async Task<IReadOnlyList<PersonalUtangMigrationBatch>> ListRecoverableUtangBatchesAsync(
        CancellationToken cancellationToken = default)
    {
        var recoverable = new[]
        {
            nameof(PersonalUtangMigrationBatchStatus.ExecuteAccepted),
            nameof(PersonalUtangMigrationBatchStatus.DestinationCommitted),
            nameof(PersonalUtangMigrationBatchStatus.SourceDispositionApplied),
            nameof(PersonalUtangMigrationBatchStatus.DestinationUnknown),
            nameof(PersonalUtangMigrationBatchStatus.SourceDispositionFailed),
            nameof(PersonalUtangMigrationBatchStatus.Compensating)
        };
        var records = await db.PersonalUtangMigrationBatches.AsNoTracking()
            .Where(x => recoverable.Contains(x.Status))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        return records.Select(ToBatch).ToList();
    }

    private static PersonalUtangMigrationBatch ToBatch(PersonalUtangMigrationBatchRecord record) =>
        PersonalUtangMigrationBatch.Rehydrate(
            PersonalUtangMigrationBatchId.From(record.Id),
            PlatformUserId.From(record.OwnerUserIdentityId),
            PlatformOrganizationId.From(record.DestinationOrganizationId),
            record.DestinationProductCode,
            record.IdempotencyKey,
            Enum.Parse<PersonalUtangMigrationBatchStatus>(record.Status, ignoreCase: true),
            record.EffectiveMigrationDateUtc,
            record.IncludeContact,
            record.IncludeOpeningBalance,
            record.IncludeSelectedHistory,
            record.IncludeDueDatesAndNotes,
            Enum.Parse<PersonalUtangSourceDisposition>(record.SourceDisposition, ignoreCase: true),
            record.LinkedParticipantConsentAcknowledged,
            record.ConfirmationToken,
            record.PreviewedAtUtc,
            record.ExecutedAtUtc,
            record.CreatedAtUtc);

    private static PlatformWorkflowOperation ToOperation(PlatformWorkflowOperationRecord record) =>
        new(
            record.Id,
            record.ActorUserIdentityId,
            record.Operation,
            record.IdempotencyKey,
            record.PayloadHash,
            record.Status,
            record.AggregateId,
            record.CreatedAtUtc,
            record.UpdatedAtUtc);

    private static PlatformWorkflowOperationRecord ToRecord(PlatformWorkflowOperation operation) =>
        new()
        {
            Id = operation.Id,
            ActorUserIdentityId = operation.ActorUserIdentityId,
            Operation = operation.Operation,
            IdempotencyKey = operation.IdempotencyKey,
            PayloadHash = operation.PayloadHash,
            Status = operation.Status,
            AggregateId = operation.AggregateId,
            CreatedAtUtc = operation.CreatedAtUtc,
            UpdatedAtUtc = operation.UpdatedAtUtc
        };

    private static PlatformOutboxMessage ToMessage(PlatformOutboxMessageRecord record) =>
        new(
            record.Id,
            record.AggregateType,
            record.AggregateId,
            record.EventType,
            record.EventId,
            record.PayloadJson,
            record.Status,
            record.AttemptCount,
            record.NextAttemptAtUtc,
            record.CreatedAtUtc,
            record.PublishedAtUtc,
            record.LastError);

    private static PlatformOutboxMessageRecord ToRecord(PlatformOutboxMessage message) =>
        new()
        {
            Id = message.Id,
            AggregateType = message.AggregateType,
            AggregateId = message.AggregateId,
            EventType = message.EventType,
            EventId = message.EventId,
            PayloadJson = message.PayloadJson,
            Status = message.Status,
            AttemptCount = message.AttemptCount,
            NextAttemptAtUtc = message.NextAttemptAtUtc,
            CreatedAtUtc = message.CreatedAtUtc,
            PublishedAtUtc = message.PublishedAtUtc,
            LastError = message.LastError
        };
}

internal sealed class PlatformAccountLifecycleRecordStore(PlatformDbContext db) : IAccountLifecycleRecordStore
{
    public async Task UpsertAsync(
        Guid userIdentityId,
        string status,
        bool financeRetained,
        bool erasurePerformed,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default)
    {
        var record = await db.PlatformAccountLifecycleRecords
            .FirstOrDefaultAsync(x => x.UserIdentityId == userIdentityId, cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            db.PlatformAccountLifecycleRecords.Add(new PlatformAccountLifecycleRecord
            {
                UserIdentityId = userIdentityId,
                Status = status,
                FinanceRetained = financeRetained,
                ErasurePerformed = erasurePerformed,
                UpdatedAtUtc = utcNow
            });
            return;
        }

        record.Status = status;
        record.FinanceRetained = financeRetained;
        record.ErasurePerformed = erasurePerformed;
        record.UpdatedAtUtc = utcNow;
    }

    public async Task<(string Status, bool FinanceRetained, bool ErasurePerformed)?> GetAsync(
        Guid userIdentityId,
        CancellationToken cancellationToken = default)
    {
        var record = await db.PlatformAccountLifecycleRecords.AsNoTracking()
            .FirstOrDefaultAsync(x => x.UserIdentityId == userIdentityId, cancellationToken)
            .ConfigureAwait(false);
        return record is null
            ? null
            : (record.Status, record.FinanceRetained, record.ErasurePerformed);
    }
}

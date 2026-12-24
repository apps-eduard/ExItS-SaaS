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

    public async Task<(int Pending, int DeadLetter)> CountOrganizationOutboxAsync(
        PlatformOrganizationId organizationId,
        CancellationToken cancellationToken = default)
    {
        var org = organizationId.Value;
        // Use authoritative ownership, including batches created before organizationId was in the payload.
        // Disconnect-all and block events use the organization itself as their aggregate key.
        var counts = await db.PlatformOutboxMessages.AsNoTracking()
            .Where(x => x.Status == PlatformOutboxStatuses.Pending || x.Status == PlatformOutboxStatuses.DeadLetter)
            .Where(x =>
                (x.AggregateType == "PersonalUtangMigrationBatch" && db.PersonalUtangMigrationBatches.Any(
                    b => b.Id == x.AggregateId && b.DestinationOrganizationId == org))
                || (x.AggregateType == "CustomerLinkRequest" && db.CustomerLinkRequests.Any(
                    r => r.Id == x.AggregateId && r.OrganizationId == org))
                || (x.AggregateType == "LinkedCustomerAppUser" && (x.AggregateId == org
                    || db.LinkedCustomerAppUsers.Any(l => l.Id == x.AggregateId && l.OrganizationId == org)))
                || (x.AggregateType == "PersonalOrganizationConnectionBlock" && x.AggregateId == org))
            .GroupBy(x => x.Status)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.Status, x => x.Count, cancellationToken)
            .ConfigureAwait(false);
        return (counts.GetValueOrDefault(PlatformOutboxStatuses.Pending),
            counts.GetValueOrDefault(PlatformOutboxStatuses.DeadLetter));
    }

    public async Task<PlatformDispatchResult> DispatchNextAsync(
        DateTimeOffset utcNow,
        string[]? allowedEventTypes,
        Func<PlatformOutboxMessage, CancellationToken, Task> deliver,
        CancellationToken cancellationToken = default)
    {
        await using var tx = await db.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
        var types = allowedEventTypes ?? Array.Empty<string>();
        var rows = await db.PlatformOutboxMessages.FromSql($"""
                SELECT * FROM platform.outbox_messages
                WHERE status = {PlatformOutboxStatuses.Pending}
                  AND (next_attempt_at_utc IS NULL OR next_attempt_at_utc <= {utcNow})
                  AND ({allowedEventTypes == null} OR event_type = ANY({types}))
                ORDER BY created_at_utc, id
                LIMIT 1 FOR UPDATE SKIP LOCKED
                """)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        if (rows.Count == 0)
        {
            return PlatformDispatchResult.Empty;
        }

        var row = rows[0];
        var message = ToMessage(row);
        // Keep the claim locked while rolling back any failed local effect, including a failed SaveChanges.
        await tx.CreateSavepointAsync("delivery", cancellationToken).ConfigureAwait(false);
        try
        {
            // Distinct rows can carry the same EventId. Serialize on EventId and reserve before delivery.
            var eventKey = message.EventId.ToString("D");
            await db.Database.ExecuteSqlInterpolatedAsync(
                    $"SELECT pg_advisory_xact_lock(hashtextextended({eventKey}, 742))",
                    cancellationToken)
                .ConfigureAwait(false);
            var alreadyProcessed = await db.PlatformInboxMessages
                .AsNoTracking()
                .AnyAsync(x => x.EventId == message.EventId, cancellationToken)
                .ConfigureAwait(false);
            if (!alreadyProcessed)
            {
                db.PlatformInboxMessages.Add(new PlatformInboxMessageRecord
                {
                    EventId = message.EventId,
                    EventType = message.EventType,
                    ProcessedAtUtc = utcNow
                });
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                await deliver(message, cancellationToken).ConfigureAwait(false);
                row.AttemptCount++;
            }

            row.Status = PlatformOutboxStatuses.Acked;
            row.PublishedAtUtc = utcNow;
            row.NextAttemptAtUtc = null;
            row.LastError = null;
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            await tx.RollbackToSavepointAsync("delivery", cancellationToken).ConfigureAwait(false);
            db.ChangeTracker.Clear();
            var attempts = message.AttemptCount + 1;
            var dead = attempts >= DispatchPlatformOutbox.MaxAttempts;
            var retry = ToRecord(message with
            {
                Status = dead ? PlatformOutboxStatuses.DeadLetter : PlatformOutboxStatuses.Pending,
                AttemptCount = attempts,
                NextAttemptAtUtc = dead ? null : utcNow.AddSeconds(1 << attempts),
                LastError = ex.GetType().Name
            });
            db.PlatformOutboxMessages.Update(retry);
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
            return PlatformDispatchResult.Failed;
        }

        await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
        return PlatformDispatchResult.Acked;
    }

    public Task<bool> InboxContainsAsync(Guid eventId, CancellationToken cancellationToken = default) =>
        db.PlatformInboxMessages.AsNoTracking().AnyAsync(x => x.EventId == eventId, cancellationToken);

    public async Task<bool> ReceiveInboundAsync(
        Guid eventId,
        string eventType,
        DateTimeOffset utcNow,
        Func<CancellationToken, Task> apply,
        CancellationToken cancellationToken = default)
    {
        await using var tx = await db.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
        var eventKey = eventId.ToString("D");
        await db.Database.ExecuteSqlInterpolatedAsync(
                $"SELECT pg_advisory_xact_lock(hashtextextended({eventKey}, 742))",
                cancellationToken)
            .ConfigureAwait(false);
        var existing = await db.PlatformInboxMessages
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.EventId == eventId, cancellationToken)
            .ConfigureAwait(false);
        if (existing is not null)
        {
            if (!string.Equals(existing.EventType, eventType, StringComparison.Ordinal))
            {
                throw new InvalidOperationException("Inbound event id was already recorded for another event type.");
            }

            await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
            return false;
        }

        db.PlatformInboxMessages.Add(new PlatformInboxMessageRecord
        {
            EventId = eventId,
            EventType = eventType,
            ProcessedAtUtc = utcNow
        });
        await apply(cancellationToken).ConfigureAwait(false);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
        return true;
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

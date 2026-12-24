using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Workflows;

public sealed record ConsumerUtangSourceQuery(
    Guid BatchId,
    Guid OwnerUserIdentityId,
    Guid OrganizationId,
    Guid RelationshipId,
    IReadOnlyList<Guid>? HistoryEntryIds = null);

public sealed record ConsumerUtangSourceHistoryNote(Guid Id, string? Notes);

public sealed record ConsumerUtangSourceSnapshot(
    Guid RelationshipId,
    Guid OwnerUserIdentityId,
    int Version,
    string Status,
    decimal Balance,
    string CurrencyCode,
    bool Linked,
    Guid? ContactId,
    string? DisplayName,
    string? Email,
    string? Phone,
    DateTimeOffset? DueDateUtc,
    IReadOnlyList<ConsumerUtangSourceHistoryNote> History);

public sealed record ConsumerUtangSourceItem(
    Guid ItemId,
    Guid RelationshipId,
    string SnapshotHash,
    Guid? DestinationCreditCustomerId = null);

public sealed record ConsumerUtangSourceCommand(
    Guid BatchId,
    Guid OwnerUserIdentityId,
    Guid OrganizationId,
    string Disposition,
    IReadOnlyList<ConsumerUtangSourceItem> Items);

/// <summary>
/// Authoritative Consumer-database source handler for Personal Utang-to-credit migrations.
/// Operates exclusively on <see cref="ConsumerDbContext"/> with zero Platform DB access or shared transactions.
/// </summary>
public sealed class ConsumerUtangMigrationSourceHandler(ConsumerDbContext db)
{
    public async Task<ConsumerUtangSourceSnapshot?> ReadAsync(
        ConsumerUtangSourceQuery query,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);
        if (query.OwnerUserIdentityId == Guid.Empty || query.RelationshipId == Guid.Empty)
        {
            return null;
        }

        var row = await db.PersonalDebtRelationships
            .AsNoTracking()
            .FirstOrDefaultAsync(
                x => x.Id == query.RelationshipId && x.LedgerOwnerUserIdentityId == query.OwnerUserIdentityId,
                cancellationToken)
            .ConfigureAwait(false);
        if (row is null)
        {
            return null;
        }

        var contactId = row.DebtorContactId ?? row.CreditorContactId;
        PersonalContactRecord? contact = null;
        if (contactId is Guid cid)
        {
            contact = await db.PersonalContacts
                .AsNoTracking()
                .FirstOrDefaultAsync(
                    x => x.Id == cid && x.OwnerUserIdentityId == query.OwnerUserIdentityId && !x.IsDeleted,
                    cancellationToken)
                .ConfigureAwait(false);
            if (contact is null)
            {
                return null;
            }
        }

        var linked = contact?.LinkedUserIdentityId is not null
            || (row.CreditorUserIdentityId is not null && row.CreditorUserIdentityId != query.OwnerUserIdentityId)
            || (row.DebtorUserIdentityId is not null && row.DebtorUserIdentityId != query.OwnerUserIdentityId);

        IReadOnlyList<ConsumerUtangSourceHistoryNote> history = Array.Empty<ConsumerUtangSourceHistoryNote>();
        if (query.HistoryEntryIds is { Count: > 0 })
        {
            var ids = query.HistoryEntryIds.Distinct().ToArray();
            history = await db.PersonalUtangEntries
                .AsNoTracking()
                .Where(e => e.RelationshipId == row.Id && ids.Contains(e.Id))
                .Select(e => new ConsumerUtangSourceHistoryNote(e.Id, e.Notes))
                .ToListAsync(cancellationToken)
                .ConfigureAwait(false);
        }

        return new ConsumerUtangSourceSnapshot(
            row.Id,
            row.LedgerOwnerUserIdentityId,
            row.AggregateVersion,
            row.Status,
            row.CurrentBalance,
            row.CurrencyCode,
            linked,
            contactId,
            contact?.DisplayName,
            contact?.Email,
            contact?.Phone,
            row.DueDateUtc,
            history);
    }

    public async Task<bool> ReserveAsync(
        ConsumerUtangSourceCommand command,
        CancellationToken cancellationToken = default)
    {
        if (!IsValidCommand(command))
        {
            return false;
        }

        if (db.Database.CurrentTransaction is not null || System.Transactions.Transaction.Current is not null)
        {
            throw new InvalidOperationException("Consumer source reservation must not join an ambient transaction.");
        }

        await using var tx = await db.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
        foreach (var item in command.Items.OrderBy(i => i.RelationshipId))
        {
            await db.Database.ExecuteSqlInterpolatedAsync(
                    $"SELECT 1 FROM consumer.personal_debt_relationships WHERE id = {item.RelationshipId} AND ledger_owner_user_identity_id = {command.OwnerUserIdentityId} FOR UPDATE",
                    cancellationToken)
                .ConfigureAwait(false);
            var locked = await db.PersonalDebtRelationships
                .SingleOrDefaultAsync(
                    x => x.Id == item.RelationshipId && x.LedgerOwnerUserIdentityId == command.OwnerUserIdentityId,
                    cancellationToken)
                .ConfigureAwait(false);
            if (locked is null)
            {
                return false;
            }

            if (locked.MigrationBatchId == command.BatchId
                && locked.DestinationOrganizationId == command.OrganizationId)
            {
                continue;
            }

            if (locked.MigrationBatchId is not null
                || !string.Equals(locked.Status, "Active", StringComparison.Ordinal))
            {
                return false;
            }

            var contactId = locked.DebtorContactId ?? locked.CreditorContactId;
            PersonalContactRecord? contact = null;
            if (contactId is Guid cid)
            {
                contact = await db.PersonalContacts
                    .AsNoTracking()
                    .FirstOrDefaultAsync(
                        x => x.Id == cid && x.OwnerUserIdentityId == command.OwnerUserIdentityId && !x.IsDeleted,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (contact is null)
                {
                    return false;
                }
            }

            var linked = contact?.LinkedUserIdentityId is not null
                || (locked.CreditorUserIdentityId is not null && locked.CreditorUserIdentityId != command.OwnerUserIdentityId)
                || (locked.DebtorUserIdentityId is not null && locked.DebtorUserIdentityId != command.OwnerUserIdentityId);
            var hash = ComputeFingerprint(
                command.BatchId,
                command.OrganizationId,
                item.ItemId,
                locked.LedgerOwnerUserIdentityId,
                locked.Id,
                locked.AggregateVersion,
                locked.Status,
                locked.CurrentBalance,
                locked.CurrencyCode,
                contactId,
                linked);
            if (!string.IsNullOrEmpty(item.SnapshotHash)
                && !string.Equals(hash, item.SnapshotHash, StringComparison.Ordinal))
            {
                return false;
            }

            locked.MigrationBatchId = command.BatchId;
            locked.DestinationOrganizationId = command.OrganizationId;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
        db.ChangeTracker.Clear();
        return true;
    }

    public async Task<bool> ApplyDispositionAsync(
        ConsumerUtangSourceCommand command,
        CancellationToken cancellationToken = default)
    {
        if (!IsValidCommand(command))
        {
            return false;
        }

        if (db.Database.CurrentTransaction is not null || System.Transactions.Transaction.Current is not null)
        {
            throw new InvalidOperationException("Consumer source disposition must not join an ambient transaction.");
        }

        var now = DateTimeOffset.UtcNow;
        await using var tx = await db.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);

        var alreadyApplied = await db.OutboxMessages
            .AnyAsync(
                x => x.AggregateType == "PersonalUtangMigrationBatch"
                    && x.AggregateId == command.BatchId
                    && x.EventType == "UtangSourceDispositionApplied",
                cancellationToken)
            .ConfigureAwait(false);
        if (alreadyApplied)
        {
            await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
            return true;
        }

        foreach (var item in command.Items.OrderBy(i => i.RelationshipId))
        {
            await db.Database.ExecuteSqlInterpolatedAsync(
                    $"SELECT 1 FROM consumer.personal_debt_relationships WHERE id = {item.RelationshipId} AND ledger_owner_user_identity_id = {command.OwnerUserIdentityId} FOR UPDATE",
                    cancellationToken)
                .ConfigureAwait(false);
            var locked = await db.PersonalDebtRelationships
                .SingleOrDefaultAsync(
                    x => x.Id == item.RelationshipId && x.LedgerOwnerUserIdentityId == command.OwnerUserIdentityId,
                    cancellationToken)
                .ConfigureAwait(false);
            if (locked is null)
            {
                return false;
            }

            if (locked.MigrationBatchId is not null && locked.MigrationBatchId != command.BatchId)
            {
                return false;
            }

            if (locked.DestinationOrganizationId is not null && locked.DestinationOrganizationId != command.OrganizationId)
            {
                return false;
            }

            var contactId = locked.DebtorContactId ?? locked.CreditorContactId;
            PersonalContactRecord? contact = null;
            if (contactId is Guid cid)
            {
                contact = await db.PersonalContacts
                    .FirstOrDefaultAsync(
                        x => x.Id == cid && x.OwnerUserIdentityId == command.OwnerUserIdentityId && !x.IsDeleted,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (contact is null)
                {
                    return false;
                }
            }

            if (locked.MigrationBatchId is null)
            {
                if (!string.Equals(locked.Status, "Active", StringComparison.Ordinal))
                {
                    return false;
                }

                var linked = contact?.LinkedUserIdentityId is not null
                    || (locked.CreditorUserIdentityId is not null && locked.CreditorUserIdentityId != command.OwnerUserIdentityId)
                    || (locked.DebtorUserIdentityId is not null && locked.DebtorUserIdentityId != command.OwnerUserIdentityId);
                var hash = ComputeFingerprint(
                    command.BatchId,
                    command.OrganizationId,
                    item.ItemId,
                    locked.LedgerOwnerUserIdentityId,
                    locked.Id,
                    locked.AggregateVersion,
                    locked.Status,
                    locked.CurrentBalance,
                    locked.CurrencyCode,
                    contactId,
                    linked);
                if (!string.IsNullOrEmpty(item.SnapshotHash)
                    && !string.Equals(hash, item.SnapshotHash, StringComparison.Ordinal))
                {
                    return false;
                }
            }

            switch (command.Disposition)
            {
                case "Archive":
                    if (!string.Equals(locked.Status, "Active", StringComparison.Ordinal))
                    {
                        return false;
                    }

                    locked.Status = "Archived";
                    locked.MigrationBatchId = command.BatchId;
                    locked.DestinationOrganizationId = command.OrganizationId;
                    locked.UpdatedAtUtc = now;
                    locked.AggregateVersion += 1;
                    if (contact is not null && !string.Equals(contact.Status, "Archived", StringComparison.Ordinal))
                    {
                        contact.Status = "Archived";
                        contact.UpdatedAtUtc = now;
                    }

                    break;

                case "MarkTransferred":
                    if (item.DestinationCreditCustomerId is not Guid creditCustomerId
                        || creditCustomerId == Guid.Empty
                        || !string.Equals(locked.Status, "Active", StringComparison.Ordinal))
                    {
                        return false;
                    }

                    locked.Status = "Transferred";
                    locked.DestinationOrganizationId = command.OrganizationId;
                    locked.DestinationCreditCustomerId = creditCustomerId;
                    locked.MigrationBatchId = command.BatchId;
                    locked.UpdatedAtUtc = now;
                    locked.AggregateVersion += 1;
                    break;

                case "Retain":
                    if (!string.Equals(locked.Status, "Active", StringComparison.Ordinal))
                    {
                        return false;
                    }

                    locked.MigrationBatchId = command.BatchId;
                    locked.DestinationOrganizationId = command.OrganizationId;
                    break;

                default:
                    return false;
            }
        }

        var payloadJson = JsonSerializer.Serialize(new
        {
            batchId = command.BatchId,
            organizationId = command.OrganizationId,
            ownerUserIdentityId = command.OwnerUserIdentityId,
            disposition = command.Disposition,
            itemCount = command.Items.Count
        });
        db.OutboxMessages.Add(new ConsumerOutboxMessageRecord
        {
            Id = Guid.NewGuid(),
            AggregateType = "PersonalUtangMigrationBatch",
            AggregateId = command.BatchId,
            EventType = "UtangSourceDispositionApplied",
            EventId = Guid.NewGuid(),
            PayloadJson = payloadJson,
            Status = "Pending",
            AttemptCount = 0,
            NextAttemptAtUtc = now,
            CreatedAtUtc = now
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        await tx.CommitAsync(cancellationToken).ConfigureAwait(false);
        db.ChangeTracker.Clear();
        return true;
    }

    private static bool IsValidCommand(ConsumerUtangSourceCommand? command) =>
        command is not null
        && command.BatchId != Guid.Empty
        && command.OwnerUserIdentityId != Guid.Empty
        && command.OrganizationId != Guid.Empty
        && command.Items is { Count: > 0 }
        && command.Items.All(i => i.ItemId != Guid.Empty && i.RelationshipId != Guid.Empty)
        && command.Disposition is "Archive" or "MarkTransferred" or "Retain";

    private static string ComputeFingerprint(
        Guid batchId,
        Guid orgId,
        Guid itemId,
        Guid ownerId,
        Guid relationshipId,
        int version,
        string status,
        decimal balance,
        string currencyCode,
        Guid? contactId,
        bool linked)
    {
        var canonical = FormattableString.Invariant(
            $"v1|consumer|{batchId:D}|{orgId:D}|{itemId:D}|{ownerId:D}|{relationshipId:D}|{version}|{status}|{balance:0.0000}|{currencyCode}|{contactId:D}|{linked}");
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(canonical)));
    }
}

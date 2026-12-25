using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Domain.Personal;

namespace ExItS.Platform.Application.Personal;

/// <summary>Exactly one source for the entire operation. A failed Consumer read never falls back to Platform.</summary>
internal sealed class MigrationSource(
    IPersonalDebtRelationshipRepository relationships,
    IPersonalContactRepository contacts,
    IPersonalUtangEntryRepository? entries,
    IConsumerUtangMigrationSourceStore? consumer)
{
    internal const string FreezeOperation = "utang.migration.snapshot.v1";
    internal const string DestinationOperation = "utang.migration.destination.v1";

    // The immutable workflow key is the preview item id. Fingerprint the financial facts
    // even for contact-only previews, where OpeningBalanceAmount must remain null.
    internal string Fingerprint(MigrationSourceSnapshot row, Guid batch, Guid org, Guid item)
    {
        var authority = consumer is null ? "platform" : "consumer";
        return WorkflowPayloadHasher.Hash(FormattableString.Invariant(
            $"v1|{authority}|{batch:D}|{org:D}|{item:D}|{row.OwnerUserIdentityId:D}|{row.RelationshipId:D}|{row.Version}|{row.Status}|{row.Balance:0.0000}|{row.CurrencyCode}|{row.ContactId:D}|{row.Linked}"));
    }

    internal async Task<MigrationSourceSnapshot?> ReadAsync(PersonalUtangMigrationBatch batch,
        Guid relationshipId, IReadOnlyList<Guid>? historyIds, CancellationToken ct)
    {
        var owner = batch.OwnerUserIdentityId;
        if (consumer is not null)
        {
            var result = await consumer.ReadAsync(new ConsumerSourceQuery(batch.Id.Value, owner.Value,
                batch.DestinationOrganizationId.Value, relationshipId, historyIds), ct);
            return result?.RelationshipId == relationshipId && result.OwnerUserIdentityId == owner.Value
                ? result : null;
        }

        var row = await relationships.GetByIdAsync(PersonalDebtRelationshipId.From(relationshipId), ct);
        if (row is null || row.LedgerOwnerUserIdentityId != owner) return null;

        var contactId = row.DebtorContactId ?? row.CreditorContactId;
        var contact = contactId is null ? null : await contacts.GetByIdAsync(contactId, ct);
        if (contactId is not null && (contact is null || contact.OwnerUserIdentityId != owner || contact.IsDeleted))
            return null;
        var linked = contact?.IsLinked == true
            || (row.CreditorUserIdentityId is not null && row.CreditorUserIdentityId != owner)
            || (row.DebtorUserIdentityId is not null && row.DebtorUserIdentityId != owner);
        var history = historyIds is { Count: > 0 } && entries is not null
            ? (await entries.ListByRelationshipAsync(row.Id, ct))
                .Where(e => historyIds.Contains(e.Id.Value))
                .Select(e => new MigrationHistoryNote(e.Id.Value, e.Notes)).ToList()
            : new List<MigrationHistoryNote>();
        return new MigrationSourceSnapshot(row.Id.Value, owner.Value, row.Version, row.Status.ToString(),
            row.CurrentBalance, row.CurrencyCode, linked, contactId?.Value, contact?.DisplayName,
            contact?.Email, contact?.Phone, row.DueDateUtc, history);
    }
}

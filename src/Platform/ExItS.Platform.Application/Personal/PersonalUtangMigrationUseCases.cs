using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;
using ExItS.Platform.Domain.Products;

namespace ExItS.Platform.Application.Personal;

public sealed record UtangMigrationSelectionRequest(
    Guid RelationshipId,
    Guid? ContactId = null,
    IReadOnlyList<Guid>? HistoryEntryIds = null);

public sealed record PreviewUtangMigrationRequest(
    string? DestinationProductCode,
    DateTimeOffset? EffectiveMigrationDateUtc,
    bool IncludeContact = true,
    bool IncludeOpeningBalance = true,
    bool IncludeSelectedHistory = false,
    bool IncludeDueDatesAndNotes = true,
    string SourceDisposition = nameof(PersonalUtangSourceDisposition.Archive),
    bool LinkedParticipantConsentAcknowledged = false,
    IReadOnlyList<UtangMigrationSelectionRequest>? Selections = null);

public sealed record UtangMigrationPreviewItemDto(
    Guid ItemId,
    string SourceType,
    Guid SourceRecordId,
    string Status,
    string? BlockedReason,
    string? ContactDisplayName,
    decimal? ProposedOpeningBalance,
    string? CurrencyCode,
    DateTimeOffset? DueDateUtc,
    string? NotesSnapshot,
    int HistoryEntryCount,
    bool RequiresLinkedParticipantConsent);

public sealed record UtangMigrationPreviewDto(
    Guid BatchId,
    Guid ConfirmationToken,
    Guid DestinationOrganizationId,
    string DestinationProductCode,
    DateTimeOffset EffectiveMigrationDateUtc,
    string SourceDisposition,
    bool IncludeContact,
    bool IncludeOpeningBalance,
    bool IncludeSelectedHistory,
    bool IncludeDueDatesAndNotes,
    bool LinkedParticipantConsentAcknowledged,
    IReadOnlyList<UtangMigrationPreviewItemDto> Items,
    int MigratableItemCount,
    int BlockedItemCount);

public sealed record ExecuteUtangMigrationRequest(
    Guid BatchId,
    Guid ConfirmationToken,
    string IdempotencyKey);

public sealed record UtangMigrationExecuteItemDto(
    Guid ItemId,
    string SourceType,
    Guid SourceRecordId,
    string Status,
    Guid? BusinessCustomerId,
    Guid? CreditCustomerId,
    Guid? OpeningBalanceId,
    decimal? OpeningBalanceAmount);

public sealed record UtangMigrationExecuteDto(
    Guid BatchId,
    Guid DestinationOrganizationId,
    string DestinationProductCode,
    string Status,
    bool IdempotentReplay,
    IReadOnlyList<UtangMigrationExecuteItemDto> Items);

public sealed class PreviewPersonalUtangMigration
{
    private readonly IOrganizationMembershipRepository _memberships;
    private readonly MigrationSource _source;
    private readonly IPlatformWorkflowStore _workflows;
    private readonly IPersonalUtangMigrationBatchRepository _batches;
    private readonly IPersonalUtangMigrationItemRepository _items;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IAuditWriter _auditWriter;
    private readonly IClock _clock;

    public PreviewPersonalUtangMigration(
        IOrganizationMembershipRepository memberships,
        IPersonalContactRepository contacts,
        IPersonalDebtRelationshipRepository relationships,
        IPersonalUtangEntryRepository entries,
        IPersonalUtangMigrationBatchRepository batches,
        IPersonalUtangMigrationItemRepository items,
        IPlatformUnitOfWork unitOfWork,
        IAuditWriter auditWriter,
        IClock clock,
        IPlatformWorkflowStore workflows,
        IConsumerUtangMigrationSourceStore? consumer = null)
    {
        _memberships = memberships;
        _source = new MigrationSource(relationships, contacts, entries, consumer);
        _workflows = workflows;
        _batches = batches;
        _items = items;
        _unitOfWork = unitOfWork;
        _auditWriter = auditWriter;
        _clock = clock;
    }

    public async Task<ApplicationResult<UtangMigrationPreviewDto>> ExecuteAsync(
        PlatformUserId actingUserId,
        PlatformOrganizationId organizationId,
        PreviewUtangMigrationRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(actingUserId);
        ArgumentNullException.ThrowIfNull(organizationId);
        ArgumentNullException.ThrowIfNull(request);

        var ownerCheck = await EnsureOrganizationOwnerAsync(actingUserId, organizationId, cancellationToken)
            .ConfigureAwait(false);
        if (ownerCheck is not null)
        {
            return ownerCheck;
        }

        if (request.Selections is null || request.Selections.Count == 0)
        {
            return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                ApplicationErrorCodes.UtangMigrationSelectionRequired,
                "Explicit migration selection is required; silent full dump is not allowed.");
        }

        if ((!request.IncludeContact && !request.IncludeOpeningBalance)
            || request.Selections.Select(x => x.RelationshipId).Distinct().Count() != request.Selections.Count)
        {
            return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                ApplicationErrorCodes.UtangMigrationSelectionRequired,
                "Select distinct relationships and include a contact or opening balance.");
        }

        if (!Enum.TryParse<PersonalUtangSourceDisposition>(request.SourceDisposition, ignoreCase: true, out var disposition)
            || !Enum.IsDefined(disposition)
            || (disposition == PersonalUtangSourceDisposition.MarkTransferred && !request.IncludeOpeningBalance))
        {
            return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                ApplicationErrorCodes.MigrationBatchInvalid,
                "Source disposition is invalid.");
        }

        var productCode = string.IsNullOrWhiteSpace(request.DestinationProductCode)
            ? ProductCode.PinoyBusinessPos
            : request.DestinationProductCode.Trim().ToLowerInvariant();
        var effectiveDate = request.EffectiveMigrationDateUtc ?? _clock.UtcNow;
        if (effectiveDate.Offset != TimeSpan.Zero)
        {
            effectiveDate = effectiveDate.ToUniversalTime();
        }

        try
        {
            var batch = PersonalUtangMigrationBatch.CreatePreview(
                actingUserId,
                organizationId,
                productCode,
                effectiveDate,
                request.IncludeContact,
                request.IncludeOpeningBalance,
                request.IncludeSelectedHistory,
                request.IncludeDueDatesAndNotes,
                disposition,
                request.LinkedParticipantConsentAcknowledged,
                _clock.UtcNow);

            var previewItems = new List<UtangMigrationPreviewItemDto>();

            foreach (var selection in request.Selections)
            {
                var relationship = await _source.ReadAsync(batch, selection.RelationshipId, selection.HistoryEntryIds, cancellationToken);
                if (relationship is null)
                {
                    return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                        ApplicationErrorCodes.PersonalUtangRelationshipNotFound,
                        "Selected Personal Utang relationship was not found.");
                }

                if (selection.ContactId is Guid selectedContact && selectedContact != relationship.ContactId)
                {
                    return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                        ApplicationErrorCodes.PersonalContactNotFound,
                        "Contact does not belong to this relationship.");
                }

                var already = await _items
                    .FindMigratedByDestinationAndSourceAsync(
                        organizationId,
                        PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                        relationship.RelationshipId,
                        cancellationToken)
                    .ConfigureAwait(false);

                var selectedHistory = relationship.History;
                if (request.IncludeSelectedHistory && selection.HistoryEntryIds is { Count: > 0 }
                    && selectedHistory.Count != selection.HistoryEntryIds.Count)
                {
                    return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                        ApplicationErrorCodes.MigrationBatchInvalid,
                        "One or more selected history entry ids are invalid for the relationship.");
                }

                var requiresConsent = relationship.Linked;

                string? blocked = null;
                var itemStatus = PersonalUtangMigrationItemStatus.Previewed;
                if (already is not null)
                {
                    blocked = "Source relationship already migrated into this organization.";
                    itemStatus = PersonalUtangMigrationItemStatus.Blocked;
                }
                else if (relationship.Status != "Active")
                {
                    return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                        ApplicationErrorCodes.UtangMigrationPreviewStale, "Only active source relationships may be migrated.");
                }
                else if (requiresConsent && !request.LinkedParticipantConsentAcknowledged)
                {
                    blocked = "Linked participant consent is required before transferring relationship data.";
                    itemStatus = PersonalUtangMigrationItemStatus.Blocked;
                }

                var historyCsv = request.IncludeSelectedHistory && selectedHistory.Count > 0
                    ? string.Join(',', selectedHistory.Select(e => e.Id.ToString("D")))
                    : null;
                var notes = request.IncludeDueDatesAndNotes
                    ? BuildNotesSnapshot(selectedHistory, relationship)
                    : null;
                var due = request.IncludeDueDatesAndNotes ? relationship.DueDateUtc : null;
                decimal? opening = request.IncludeOpeningBalance ? relationship.Balance : null;

                var item = PersonalUtangMigrationItem.CreatePreview(
                    batch.Id,
                    PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                    relationship.RelationshipId,
                    opening,
                    relationship.CurrencyCode,
                    notes,
                    due,
                    historyCsv,
                    itemStatus,
                    blocked);
                if (itemStatus == PersonalUtangMigrationItemStatus.Blocked && blocked is not null)
                {
                    item.MarkBlocked(blocked);
                }

                await _items.AddAsync(item, cancellationToken).ConfigureAwait(false);
                var now = _clock.UtcNow;
                await _workflows.AddAsync(new PlatformWorkflowOperation(Guid.NewGuid(), actingUserId.Value,
                    MigrationSource.FreezeOperation, item.Id.Value.ToString("D"),
                    _source.Fingerprint(relationship, batch.Id.Value, organizationId.Value, item.Id.Value),
                    "Frozen", batch.Id.Value, now, now), cancellationToken);
                previewItems.Add(new UtangMigrationPreviewItemDto(
                    item.Id.Value,
                    item.SourceType.ToString(),
                    item.SourceRecordId,
                    item.Status.ToString(),
                    item.BlockedReason,
                    relationship.DisplayName,
                    opening,
                    relationship.CurrencyCode,
                    due,
                    notes,
                    selectedHistory.Count,
                    requiresConsent));
            }

            await _batches.AddAsync(batch, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

            await _auditWriter.WriteAsync(
                $"platform-user:{actingUserId.Value:D}",
                AuditActorType.PlatformUser,
                PlatformAuditActions.UtangMigrationPreviewed,
                nameof(PersonalUtangMigrationBatch),
                batch.Id.Value.ToString("D"),
                AuditOutcome.Succeeded,
                organizationId: organizationId,
                productCode: ProductCode.Create(productCode),
                summary: $"Migration preview created with {previewItems.Count} selected item(s).",
                cancellationToken: cancellationToken).ConfigureAwait(false);

            return ApplicationResult<UtangMigrationPreviewDto>.Success(new UtangMigrationPreviewDto(
                batch.Id.Value,
                batch.ConfirmationToken,
                organizationId.Value,
                productCode,
                effectiveDate,
                disposition.ToString(),
                batch.IncludeContact,
                batch.IncludeOpeningBalance,
                batch.IncludeSelectedHistory,
                batch.IncludeDueDatesAndNotes,
                batch.LinkedParticipantConsentAcknowledged,
                previewItems,
                previewItems.Count(i => i.Status == nameof(PersonalUtangMigrationItemStatus.Previewed)),
                previewItems.Count(i => i.Status == nameof(PersonalUtangMigrationItemStatus.Blocked))));
        }
        catch (DomainException ex)
        {
            return ApplicationResult<UtangMigrationPreviewDto>.Failure(ex.ErrorCode, ex.Message);
        }
    }

    private async Task<ApplicationResult<UtangMigrationPreviewDto>?> EnsureOrganizationOwnerAsync(
        PlatformUserId userId,
        PlatformOrganizationId organizationId,
        CancellationToken cancellationToken)
    {
        var membership = await _memberships
            .FindActiveByUserAndOrganizationAsync(userId, organizationId, cancellationToken)
            .ConfigureAwait(false);
        if (membership is null || membership.Role != OrganizationRole.OrganizationOwner)
        {
            return ApplicationResult<UtangMigrationPreviewDto>.Failure(
                ApplicationErrorCodes.StartBusinessOwnerRequired,
                "Only the Organization Owner may migrate Personal Utang into this organization.");
        }

        return null;
    }

    private static string? BuildNotesSnapshot(
        IReadOnlyList<MigrationHistoryNote> selectedHistory,
        MigrationSourceSnapshot relationship)
    {
        var notes = selectedHistory
            .Where(e => !string.IsNullOrWhiteSpace(e.Notes))
            .Select(e => e.Notes!.Trim())
            .ToList();
        if (notes.Count == 0 && relationship.DueDateUtc is null)
        {
            return null;
        }

        var due = relationship.DueDateUtc is DateTimeOffset d
            ? $"Due:{d:yyyy-MM-dd}; "
            : string.Empty;
        var joined = string.Join(" | ", notes);
        var combined = (due + joined).Trim();
        return combined.Length > 512 ? combined[..512] : combined;
    }
}

using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Audit;
using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Personal;

namespace ExItS.Platform.Application.Personal;

public sealed record PersonalContactDeleteEligibilityDto(
    bool Allowed,
    string? BlockReason,
    int OpenRecordCount,
    decimal ReceivableBalance,
    decimal PayableBalance,
    int ActiveReminderCount);

public sealed class SoftDeletePersonalContact
{
    private readonly IPersonalContactRepository _contacts;
    private readonly IPersonalDebtRelationshipRepository _relationships;
    private readonly IPersonalUtangEntryRepository _entries;
    private readonly IPersonalReminderRepository _reminders;
    private readonly IAuditWriter _auditWriter;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;

    public SoftDeletePersonalContact(
        IPersonalContactRepository contacts,
        IPersonalDebtRelationshipRepository relationships,
        IPersonalUtangEntryRepository entries,
        IPersonalReminderRepository reminders,
        IAuditWriter auditWriter,
        IPlatformUnitOfWork unitOfWork,
        IClock clock)
    {
        _contacts = contacts;
        _relationships = relationships;
        _entries = entries;
        _reminders = reminders;
        _auditWriter = auditWriter;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<ApplicationResult<PersonalContactDeleteEligibilityDto>> AssessAsync(
        PlatformUserId ownerUserIdentityId,
        Guid contactId,
        CancellationToken cancellationToken = default)
    {
        var contact = await LoadOwnedAsync(ownerUserIdentityId, contactId, cancellationToken).ConfigureAwait(false);
        if (contact is null)
        {
            return ApplicationResult<PersonalContactDeleteEligibilityDto>.Failure(
                ApplicationErrorCodes.PersonalContactNotFound,
                "Personal contact was not found.");
        }

        var eligibility = await EvaluateAsync(ownerUserIdentityId, contact, cancellationToken).ConfigureAwait(false);
        return ApplicationResult<PersonalContactDeleteEligibilityDto>.Success(eligibility);
    }

    public async Task<ApplicationResult<PersonalContactDto>> ExecuteAsync(
        PlatformUserId ownerUserIdentityId,
        Guid contactId,
        CancellationToken cancellationToken = default)
    {
        ApplicationResult<PersonalContactDto>? result = null;
        await _unitOfWork.ExecuteWithAdvisoryLockAsync(
            ownerUserIdentityId.Value,
            contactId,
            async ct =>
            {
                var contact = await LoadOwnedAsync(ownerUserIdentityId, contactId, ct).ConfigureAwait(false);
                if (contact is null)
                {
                    result = ApplicationResult<PersonalContactDto>.Failure(
                        ApplicationErrorCodes.PersonalContactNotFound,
                        "Personal contact was not found.");
                    return;
                }

                var eligibility = await EvaluateAsync(ownerUserIdentityId, contact, ct).ConfigureAwait(false);
                if (!eligibility.Allowed)
                {
                    result = ApplicationResult<PersonalContactDto>.Failure(
                        ApplicationErrorCodes.PersonalContactDeleteBlocked,
                        eligibility.BlockReason ?? "This contact cannot be deleted.");
                    return;
                }

                contact.SoftDelete(ownerUserIdentityId, _clock.UtcNow);
                await _contacts.UpdateAsync(contact, ct).ConfigureAwait(false);
                await _unitOfWork.SaveChangesAsync(ct).ConfigureAwait(false);
                await _auditWriter.WriteAsync(
                    $"platform-user:{ownerUserIdentityId.Value:D}",
                    AuditActorType.PlatformUser,
                    PlatformAuditActions.PersonalContactSoftDeleted,
                    nameof(PersonalContact),
                    contact.Id.Value.ToString("D"),
                    AuditOutcome.Succeeded,
                    summary: $"Local contact '{contact.DisplayName}' soft-deleted. Financial history retained.",
                    cancellationToken: ct).ConfigureAwait(false);
                result = ApplicationResult<PersonalContactDto>.Success(CreatePersonalContact.ToDto(contact));
            },
            cancellationToken).ConfigureAwait(false);

        return result ?? ApplicationResult<PersonalContactDto>.Failure(
            ApplicationErrorCodes.PersonalContactNotFound,
            "Personal contact was not found.");
    }

    private async Task<PersonalContact?> LoadOwnedAsync(
        PlatformUserId ownerUserIdentityId,
        Guid contactId,
        CancellationToken cancellationToken)
    {
        var contact = await _contacts
            .GetByIdAsync(PersonalContactId.From(contactId), cancellationToken)
            .ConfigureAwait(false);
        if (contact is null || contact.OwnerUserIdentityId != ownerUserIdentityId || contact.IsDeleted)
        {
            return null;
        }

        return contact;
    }

    private async Task<PersonalContactDeleteEligibilityDto> EvaluateAsync(
        PlatformUserId ownerUserIdentityId,
        PersonalContact contact,
        CancellationToken cancellationToken)
    {
        if (contact.IsLinked)
        {
            return new PersonalContactDeleteEligibilityDto(
                false,
                "Connected contacts are managed with unlink, not local delete.",
                0,
                0,
                0,
                0);
        }

        var relationships = (await _relationships.ListForUserAsync(ownerUserIdentityId, cancellationToken).ConfigureAwait(false))
            .Where(rel => Involves(rel, contact.Id))
            .ToList();

        var open = new List<PersonalDebtRelationship>();
        decimal receivable = 0;
        decimal payable = 0;
        var reminders = 0;

        foreach (var rel in relationships)
        {
            var closed = rel.Status is PersonalDebtRelationshipStatus.Closed
                or PersonalDebtRelationshipStatus.Archived
                or PersonalDebtRelationshipStatus.Transferred;
            if (!closed || rel.CurrentBalance != 0)
            {
                open.Add(rel);
            }

            if (rel.CreditorContactId == contact.Id && rel.CurrentBalance > 0)
            {
                receivable += rel.CurrentBalance;
            }

            if (rel.DebtorContactId == contact.Id && rel.CurrentBalance > 0)
            {
                payable += rel.CurrentBalance;
            }

            var entries = await _entries.ListByRelationshipAsync(rel.Id, cancellationToken).ConfigureAwait(false);
            if (entries.Any(entry => entry.Status is PersonalUtangEntryStatus.Disputed or PersonalUtangEntryStatus.Pending))
            {
                if (!open.Contains(rel))
                {
                    open.Add(rel);
                }
            }

            var scheduled = await _reminders.ListByRelationshipAsync(rel.Id, cancellationToken).ConfigureAwait(false);
            reminders += scheduled.Count(reminder => reminder.Status == PersonalReminderStatus.Scheduled);
        }

        if (reminders > 0)
        {
            return new PersonalContactDeleteEligibilityDto(
                false,
                "Cancel or complete active reminders before removing this contact.",
                open.Count,
                receivable,
                payable,
                reminders);
        }

        if (open.Count > 0)
        {
            return new PersonalContactDeleteEligibilityDto(
                false,
                "Open financial records must be settled and closed before this contact can be removed.",
                open.Count,
                receivable,
                payable,
                reminders);
        }

        return new PersonalContactDeleteEligibilityDto(true, null, 0, receivable, payable, 0);
    }

    private static bool Involves(PersonalDebtRelationship relationship, PersonalContactId contactId) =>
        relationship.CreditorContactId == contactId || relationship.DebtorContactId == contactId;
}

public sealed class RestorePersonalContact
{
    private readonly IPersonalContactRepository _contacts;
    private readonly IAuditWriter _auditWriter;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;

    public RestorePersonalContact(
        IPersonalContactRepository contacts,
        IAuditWriter auditWriter,
        IPlatformUnitOfWork unitOfWork,
        IClock clock)
    {
        _contacts = contacts;
        _auditWriter = auditWriter;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<ApplicationResult<PersonalContactDto>> ExecuteAsync(
        PlatformUserId ownerUserIdentityId,
        Guid contactId,
        CancellationToken cancellationToken = default)
    {
        var contact = await _contacts
            .GetByIdAsync(PersonalContactId.From(contactId), cancellationToken)
            .ConfigureAwait(false);
        if (contact is null || contact.OwnerUserIdentityId != ownerUserIdentityId || !contact.IsDeleted)
        {
            return ApplicationResult<PersonalContactDto>.Failure(
                ApplicationErrorCodes.PersonalContactNotFound,
                "Deleted contact was not found.");
        }

        if (!string.IsNullOrWhiteSpace(contact.Email))
        {
            var conflict = await _contacts
                .FindActiveByOwnerAndNormalizedEmailAsync(
                    ownerUserIdentityId,
                    contact.Email,
                    cancellationToken)
                .ConfigureAwait(false);
            if (conflict is not null && conflict.Id != contact.Id)
            {
                return ApplicationResult<PersonalContactDto>.Failure(
                    ApplicationErrorCodes.PersonalContactEmailConflict,
                    "An active contact already uses this email.");
            }
        }

        contact.Restore(_clock.UtcNow);
        await _contacts.UpdateAsync(contact, cancellationToken).ConfigureAwait(false);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        await _auditWriter.WriteAsync(
            $"platform-user:{ownerUserIdentityId.Value:D}",
            AuditActorType.PlatformUser,
            PlatformAuditActions.PersonalContactRestored,
            nameof(PersonalContact),
            contact.Id.Value.ToString("D"),
            AuditOutcome.Succeeded,
            summary: $"Contact '{contact.DisplayName}' restored to the active directory.",
            cancellationToken: cancellationToken).ConfigureAwait(false);
        return ApplicationResult<PersonalContactDto>.Success(CreatePersonalContact.ToDto(contact));
    }
}

public sealed class ListDeletedPersonalContacts
{
    private readonly IPersonalContactRepository _contacts;

    public ListDeletedPersonalContacts(IPersonalContactRepository contacts) => _contacts = contacts;

    public async Task<IReadOnlyList<PersonalContactDto>> ExecuteAsync(
        PlatformUserId ownerUserIdentityId,
        CancellationToken cancellationToken = default)
    {
        var list = await _contacts.ListDeletedByOwnerAsync(ownerUserIdentityId, cancellationToken).ConfigureAwait(false);
        return list.Select(CreatePersonalContact.ToDto).ToList();
    }
}

using ExItS.Platform.Domain.Common;
using ExItS.Platform.Domain.Identity;

namespace ExItS.Platform.Domain.Personal;

/// <summary>
/// Peer debt relationship between a creditor and debtor participant.
/// <see cref="LedgerOwnerUserIdentityId"/> (creator) is the sole financial writer;
/// a shared counterparty receives a mirrored read-only view.
/// </summary>
public sealed class PersonalDebtRelationship
{
    public PersonalDebtRelationshipId Id { get; }
    /// <summary>Immutable creator; sole financial writer for the relationship lifetime.</summary>
    public PlatformUserId LedgerOwnerUserIdentityId { get; private set; }
    public PlatformUserId? CreditorUserIdentityId { get; private set; }
    public PersonalContactId? CreditorContactId { get; private set; }
    public PlatformUserId? DebtorUserIdentityId { get; private set; }
    public PersonalContactId? DebtorContactId { get; private set; }
    public string CurrencyCode { get; }
    public decimal CurrentBalance { get; private set; }
    public DateTimeOffset? DueDateUtc { get; private set; }
    /// <summary>Calendar date of the opening lend/borrow (distinct from <see cref="CreatedAtUtc"/> audit time).</summary>
    public DateOnly? TransactionDate { get; private set; }
    public PersonalDebtRelationshipStatus Status { get; private set; }
    public Guid? DestinationOrganizationId { get; private set; }
    public Guid? DestinationCreditCustomerId { get; private set; }
    public Guid? MigrationBatchId { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }
    public int Version { get; private set; }

    private PersonalDebtRelationship(
        PersonalDebtRelationshipId id,
        PlatformUserId ledgerOwnerUserIdentityId,
        PlatformUserId? creditorUserIdentityId,
        PersonalContactId? creditorContactId,
        PlatformUserId? debtorUserIdentityId,
        PersonalContactId? debtorContactId,
        string currencyCode,
        decimal currentBalance,
        DateTimeOffset? dueDateUtc,
        DateOnly? transactionDate,
        PersonalDebtRelationshipStatus status,
        Guid? destinationOrganizationId,
        Guid? destinationCreditCustomerId,
        Guid? migrationBatchId,
        DateTimeOffset createdAtUtc,
        DateTimeOffset updatedAtUtc,
        int version)
    {
        Id = id;
        LedgerOwnerUserIdentityId = ledgerOwnerUserIdentityId;
        CreditorUserIdentityId = creditorUserIdentityId;
        CreditorContactId = creditorContactId;
        DebtorUserIdentityId = debtorUserIdentityId;
        DebtorContactId = debtorContactId;
        CurrencyCode = currencyCode;
        CurrentBalance = currentBalance;
        DueDateUtc = dueDateUtc;
        TransactionDate = transactionDate;
        Status = status;
        DestinationOrganizationId = destinationOrganizationId;
        DestinationCreditCustomerId = destinationCreditCustomerId;
        MigrationBatchId = migrationBatchId;
        CreatedAtUtc = createdAtUtc;
        UpdatedAtUtc = updatedAtUtc;
        Version = version;
    }

    public static PersonalDebtRelationship Create(
        PlatformUserId actingUserIdentityId,
        PlatformUserId? creditorUserIdentityId,
        PersonalContactId? creditorContactId,
        PlatformUserId? debtorUserIdentityId,
        PersonalContactId? debtorContactId,
        string currencyCode,
        DateTimeOffset utcNow,
        DateTimeOffset? dueDateUtc = null,
        PersonalDebtRelationshipId? id = null,
        DateOnly? transactionDate = null)
    {
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        ValidateParticipantSide(creditorUserIdentityId, creditorContactId, "Creditor");
        ValidateParticipantSide(debtorUserIdentityId, debtorContactId, "Debtor");

        if (creditorUserIdentityId is not null && debtorUserIdentityId is not null
            && creditorUserIdentityId == debtorUserIdentityId)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Creditor and debtor cannot be the same user.");
        }

        if (actingUserIdentityId != creditorUserIdentityId && actingUserIdentityId != debtorUserIdentityId
            && creditorContactId is null && debtorContactId is null)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangUnauthorized,
                "At least one relationship participant must belong to the authenticated Personal account.");
        }

        currencyCode = NormalizeCurrency(currencyCode);
        if (dueDateUtc is not null)
        {
            EnsureUtc(dueDateUtc.Value);
        }

        return new PersonalDebtRelationship(
            id ?? PersonalDebtRelationshipId.New(),
            actingUserIdentityId,
            creditorUserIdentityId,
            creditorContactId,
            debtorUserIdentityId,
            debtorContactId,
            currencyCode,
            currentBalance: 0m,
            dueDateUtc,
            transactionDate,
            PersonalDebtRelationshipStatus.Active,
            destinationOrganizationId: null,
            destinationCreditCustomerId: null,
            migrationBatchId: null,
            utcNow,
            utcNow,
            version: 1);
    }

    public static PersonalDebtRelationship Rehydrate(
        PersonalDebtRelationshipId id,
        PlatformUserId ledgerOwnerUserIdentityId,
        PlatformUserId? creditorUserIdentityId,
        PersonalContactId? creditorContactId,
        PlatformUserId? debtorUserIdentityId,
        PersonalContactId? debtorContactId,
        string currencyCode,
        decimal currentBalance,
        DateTimeOffset? dueDateUtc,
        PersonalDebtRelationshipStatus status,
        DateTimeOffset createdAtUtc,
        DateTimeOffset updatedAtUtc,
        int version,
        Guid? destinationOrganizationId = null,
        Guid? destinationCreditCustomerId = null,
        Guid? migrationBatchId = null,
        DateOnly? transactionDate = null) =>
        new(
            id,
            ledgerOwnerUserIdentityId,
            creditorUserIdentityId,
            creditorContactId,
            debtorUserIdentityId,
            debtorContactId,
            currencyCode,
            currentBalance,
            dueDateUtc,
            transactionDate,
            status,
            destinationOrganizationId,
            destinationCreditCustomerId,
            migrationBatchId,
            createdAtUtc,
            updatedAtUtc,
            version);

    public bool CanBeViewedBy(PlatformUserId userIdentityId) =>
        CreditorUserIdentityId == userIdentityId
        || DebtorUserIdentityId == userIdentityId;

    public bool CanBeViewedByContactOwner(PlatformUserId ownerUserIdentityId, PersonalContact contact) =>
        (CreditorContactId is not null && contact.Id == CreditorContactId && contact.IsOwnedBy(ownerUserIdentityId))
        || (DebtorContactId is not null && contact.Id == DebtorContactId && contact.IsOwnedBy(ownerUserIdentityId));

    /// <summary>
    /// Both sides are linked Personal users — shared visibility (one owner-writer ledger).
    /// </summary>
    public bool IsSharedLinked =>
        CreditorUserIdentityId is not null && DebtorUserIdentityId is not null;

    public bool IsLedgerOwner(PlatformUserId userIdentityId) =>
        LedgerOwnerUserIdentityId == userIdentityId;

    public void EnsureIsLedgerOwner(PlatformUserId actingUserIdentityId)
    {
        if (!IsLedgerOwner(actingUserIdentityId))
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangNotLedgerOwner,
                "Only the ledger owner can change this Utang record.");
        }
    }

    public bool IsLinkedParticipant(PlatformUserId userIdentityId) =>
        CreditorUserIdentityId == userIdentityId || DebtorUserIdentityId == userIdentityId;

    public PlatformUserId? GetCounterpartyUserIdentityId(PlatformUserId actingUserIdentityId)
    {
        if (CreditorUserIdentityId == actingUserIdentityId)
        {
            return DebtorUserIdentityId;
        }

        if (DebtorUserIdentityId == actingUserIdentityId)
        {
            return CreditorUserIdentityId;
        }

        return null;
    }

    /// <summary>
    /// After explicit invitation acceptance, promote a contact participant to the linked user.
    /// Does not create Organization membership or product roles.
    /// </summary>
    public void AuthorizeLinkedParticipant(
        PersonalContactId contactId,
        PlatformUserId linkedUserIdentityId,
        DateTimeOffset utcNow,
        int? expectedVersion = null)
    {
        ArgumentNullException.ThrowIfNull(contactId);
        ArgumentNullException.ThrowIfNull(linkedUserIdentityId);
        EnsureUtc(utcNow);
        EnsureVersion(expectedVersion);

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Cannot authorize participants on a closed relationship.");
        }

        if (CreditorContactId == contactId)
        {
            if (DebtorUserIdentityId == linkedUserIdentityId)
            {
                throw new DomainException(
                    DomainErrorCodes.InvalidPersonalDebtRelationship,
                    "Creditor and debtor cannot be the same user.");
            }

            CreditorUserIdentityId = linkedUserIdentityId;
            CreditorContactId = null;
        }
        else if (DebtorContactId == contactId)
        {
            if (CreditorUserIdentityId == linkedUserIdentityId)
            {
                throw new DomainException(
                    DomainErrorCodes.InvalidPersonalDebtRelationship,
                    "Creditor and debtor cannot be the same user.");
            }

            DebtorUserIdentityId = linkedUserIdentityId;
            DebtorContactId = null;
        }
        else
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Contact is not a participant on this relationship.");
        }

        UpdatedAtUtc = utcNow;
        Version++;
    }

    public PersonalUtangEntry RecordEntry(
        PlatformUserId actingUserIdentityId,
        PersonalUtangEntryType entryType,
        decimal amount,
        decimal signedDelta,
        DateTimeOffset utcNow,
        int? expectedVersion,
        string? notes = null,
        DateTimeOffset? dueDateUtc = null,
        DateOnly? transactionDate = null,
        PersonalUtangEntryId? entryId = null,
        PersonalUtangEntryIntent intent = PersonalUtangEntryIntent.Regular,
        decimal? settlementBalanceSnapshot = null)
    {
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        EnsureVersion(expectedVersion);
        EnsureIsLedgerOwner(actingUserIdentityId);

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Cannot record entries on a closed relationship.");
        }

        if (amount <= 0)
        {
            throw new DomainException(DomainErrorCodes.PersonalUtangAmountInvalid, "Entry amount must be positive.");
        }

        if (intent is PersonalUtangEntryIntent.Settlement)
        {
            if (entryType is not PersonalUtangEntryType.Payment)
            {
                throw new DomainException(
                    DomainErrorCodes.PersonalUtangSettlementInvalid,
                    "Settlement intent requires a Payment entry.");
            }

            if (settlementBalanceSnapshot is null
                || settlementBalanceSnapshot.Value <= 0
                || settlementBalanceSnapshot.Value != amount)
            {
                throw new DomainException(
                    DomainErrorCodes.PersonalUtangSettlementInvalid,
                    "Settlement requires a positive balance snapshot equal to the payment amount.");
            }
        }

        if (dueDateUtc is not null)
        {
            EnsureUtc(dueDateUtc.Value);
        }

        // Owner-model: creator writes Confirmed immediately (sharing is visibility only).
        // Legacy dual-writer Pending path is not used for new writes.
        var requiresConfirmation = false;
        var status = PersonalUtangEntryStatus.Confirmed;

        decimal balanceAfter;
        if (requiresConfirmation)
        {
            balanceAfter = CurrentBalance;
        }
        else
        {
            balanceAfter = CurrentBalance + signedDelta;
            CurrentBalance = balanceAfter;
            if (dueDateUtc is not null && entryType is PersonalUtangEntryType.Loan)
            {
                DueDateUtc = dueDateUtc;
            }
        }

        UpdatedAtUtc = utcNow;
        Version++;

        if (transactionDate is not null
            && entryType is PersonalUtangEntryType.Loan
            && TransactionDate is null)
        {
            TransactionDate = transactionDate;
        }

        return PersonalUtangEntry.Create(
            entryId,
            Id,
            entryType,
            amount,
            signedDelta,
            balanceAfter,
            actingUserIdentityId,
            utcNow,
            status,
            notes,
            dueDateUtc,
            transactionDate,
            intent,
            settlementBalanceSnapshot);
    }

    /// <summary>
    /// Records an explicit full-balance settlement Payment against the existing ledger.
    /// Owner-model: Confirmed immediately.
    /// </summary>
    public PersonalUtangEntry RecordSettlementPayment(
        PlatformUserId actingUserIdentityId,
        DateTimeOffset utcNow,
        int? expectedVersion,
        PersonalUtangEntryId? entryId = null,
        string? notes = null)
    {
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        EnsureIsLedgerOwner(actingUserIdentityId);

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangSettlementInvalid,
                $"Cannot settle a relationship in status {Status}.");
        }

        if (CurrentBalance == 0m)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangSettlementInvalid,
                "Balance is already zero; close the relationship instead of settling.");
        }

        if (CurrentBalance < 0m)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangSettlementInvalid,
                "Cannot settle a relationship with a negative balance.");
        }

        var snapshot = CurrentBalance;
        return RecordEntry(
            actingUserIdentityId,
            PersonalUtangEntryType.Payment,
            amount: snapshot,
            signedDelta: -snapshot,
            utcNow,
            expectedVersion,
            notes,
            dueDateUtc: null,
            entryId: entryId,
            intent: PersonalUtangEntryIntent.Settlement,
            settlementBalanceSnapshot: snapshot);
    }

    /// <summary>
    /// Closes an Active relationship whose confirmed balance is exactly zero.
    /// Idempotent when already Closed. Does not create a Payment entry.
    /// </summary>
    public void CloseAsSettled(
        PlatformUserId actingUserIdentityId,
        DateTimeOffset utcNow,
        int? expectedVersion = null,
        bool hasUnresolvedPending = false)
    {
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        EnsureVersion(expectedVersion);
        EnsureIsLedgerOwner(actingUserIdentityId);

        if (Status is PersonalDebtRelationshipStatus.Closed)
        {
            return;
        }

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangCloseInvalid,
                $"Cannot close a relationship in status {Status}.");
        }

        if (hasUnresolvedPending)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangPendingBlocksSettlement,
                "Unresolved pending entries must be resolved before closing.");
        }

        if (CurrentBalance != 0m)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangCloseInvalid,
                "Relationship balance must be zero before closing as settled.");
        }

        Status = PersonalDebtRelationshipStatus.Closed;
        UpdatedAtUtc = utcNow;
        Version++;
    }

    /// <summary>
    /// Counterparty confirms a Pending entry. Idempotent if already Confirmed.
    /// Proposer cannot self-confirm. Settlement confirmation may close the relationship
    /// in the same version bump when the confirmed balance reaches zero.
    /// </summary>
    public PersonalUtangEntry ConfirmEntry(
        PersonalUtangEntry entry,
        PlatformUserId actingUserIdentityId,
        DateTimeOffset utcNow,
        int? expectedVersion = null,
        PersonalUtangConfirmationSource confirmationSource = PersonalUtangConfirmationSource.Manual)
    {
        ArgumentNullException.ThrowIfNull(entry);
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        EnsureEntryBelongs(entry);
        EnsureVersion(expectedVersion);

        if (entry.Status is PersonalUtangEntryStatus.Confirmed)
        {
            // Idempotent retry: balance already applied once (including settlement → Closed).
            return entry;
        }

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Cannot confirm entries on a closed relationship.");
        }

        if (entry.Status is not PersonalUtangEntryStatus.Pending)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangEntryInvalid,
                $"Only pending entries can be confirmed (current status: {entry.Status}).");
        }

        if (confirmationSource is PersonalUtangConfirmationSource.RecipientAutoAccept)
        {
            EnsureStandingAutoAcceptMayResolve(entry, actingUserIdentityId);
        }
        else
        {
            EnsureCounterpartyMayResolve(entry, actingUserIdentityId);
        }

        if (entry.IsSettlement)
        {
            if (confirmationSource is PersonalUtangConfirmationSource.RecipientAutoAccept)
            {
                throw new DomainException(
                    DomainErrorCodes.PersonalUtangSettlementInvalid,
                    "Settlement entries cannot be auto-accepted by recipient preference.");
            }

            if (!entry.SettlementBalanceSnapshot.HasValue
                || CurrentBalance != entry.SettlementBalanceSnapshot.Value)
            {
                throw new DomainException(
                    DomainErrorCodes.PersonalUtangSettlementStale,
                    "Settlement confirmation is stale because the relationship balance changed.");
            }
        }

        var newBalance = CurrentBalance + entry.SignedDelta;
        CurrentBalance = newBalance;
        if (entry.DueDateUtc is not null && entry.EntryType is PersonalUtangEntryType.Loan)
        {
            DueDateUtc = entry.DueDateUtc;
        }

        entry.MarkConfirmed(actingUserIdentityId, utcNow, newBalance, confirmationSource);
        UpdatedAtUtc = utcNow;
        Version++;

        if (entry.IsSettlement && CurrentBalance == 0m)
        {
            Status = PersonalDebtRelationshipStatus.Closed;
        }

        return entry;
    }

    /// <summary>
    /// Counterparty disputes a Pending entry. No balance effect. Idempotent if already Disputed by same rules.
    /// </summary>
    public PersonalUtangEntry DisputeEntry(
        PersonalUtangEntry entry,
        PlatformUserId actingUserIdentityId,
        DateTimeOffset utcNow,
        int? expectedVersion = null,
        string? disputeReason = null)
    {
        ArgumentNullException.ThrowIfNull(entry);
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        EnsureEntryBelongs(entry);
        EnsureVersion(expectedVersion);

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Cannot dispute entries on a closed relationship.");
        }

        if (entry.Status is PersonalUtangEntryStatus.Disputed)
        {
            return entry;
        }

        if (entry.Status is not PersonalUtangEntryStatus.Pending)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangEntryInvalid,
                $"Only pending entries can be disputed (current status: {entry.Status}).");
        }

        EnsureCounterpartyMayResolve(entry, actingUserIdentityId);

        entry.MarkDisputed(actingUserIdentityId, utcNow, disputeReason);
        UpdatedAtUtc = utcNow;
        Version++;
        return entry;
    }

    /// <summary>Proposer withdraws their own Pending entry. No balance effect.</summary>
    public PersonalUtangEntry CancelPendingEntry(
        PersonalUtangEntry entry,
        PlatformUserId actingUserIdentityId,
        DateTimeOffset utcNow,
        int? expectedVersion = null)
    {
        ArgumentNullException.ThrowIfNull(entry);
        ArgumentNullException.ThrowIfNull(actingUserIdentityId);
        EnsureUtc(utcNow);
        EnsureEntryBelongs(entry);
        EnsureVersion(expectedVersion);

        if (Status is not PersonalDebtRelationshipStatus.Active)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Cannot cancel entries on a closed relationship.");
        }

        if (entry.Status is PersonalUtangEntryStatus.Cancelled)
        {
            return entry;
        }

        if (entry.Status is not PersonalUtangEntryStatus.Pending)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangEntryInvalid,
                $"Only pending entries can be cancelled (current status: {entry.Status}).");
        }

        if (entry.CreatedByUserIdentityId != actingUserIdentityId)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangUnauthorized,
                "Only the proposer can cancel a pending entry.");
        }

        entry.MarkCancelled(actingUserIdentityId, utcNow);
        UpdatedAtUtc = utcNow;
        Version++;
        return entry;
    }

    private void EnsureEntryBelongs(PersonalUtangEntry entry)
    {
        if (entry.RelationshipId != Id)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangEntryInvalid,
                "Entry does not belong to this relationship.");
        }
    }

    private void EnsureCounterpartyMayResolve(PersonalUtangEntry entry, PlatformUserId actingUserIdentityId)
    {
        if (!IsSharedLinked || !IsLinkedParticipant(actingUserIdentityId))
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangUnauthorized,
                "Only a linked counterparty can confirm or dispute shared ledger entries.");
        }

        if (entry.CreatedByUserIdentityId == actingUserIdentityId)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangUnauthorized,
                "The proposer cannot confirm or dispute their own entry.");
        }
    }

    /// <summary>
    /// Standing recipient auto-accept: resolver must be the counterparty (not the proposer),
    /// even though the proposer is the API actor recording the shared entry.
    /// </summary>
    private void EnsureStandingAutoAcceptMayResolve(PersonalUtangEntry entry, PlatformUserId recipientUserIdentityId)
    {
        if (!IsSharedLinked || !IsLinkedParticipant(recipientUserIdentityId))
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangUnauthorized,
                "Only a linked counterparty preference can auto-accept shared ledger entries.");
        }

        if (entry.CreatedByUserIdentityId == recipientUserIdentityId)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangUnauthorized,
                "The proposer cannot auto-accept their own entry.");
        }

        if (entry.IsSettlement)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangSettlementInvalid,
                "Settlement entries cannot be auto-accepted by recipient preference.");
        }
    }


    public static decimal ComputeSignedDelta(PersonalUtangEntryType entryType, decimal amount, decimal? adjustmentDelta = null) =>
        entryType switch
        {
            PersonalUtangEntryType.Loan => amount,
            PersonalUtangEntryType.Payment => -amount,
            PersonalUtangEntryType.Adjustment when adjustmentDelta is null =>
                throw new DomainException(DomainErrorCodes.PersonalUtangAmountInvalid, "Adjustment delta is required."),
            PersonalUtangEntryType.Adjustment => adjustmentDelta!.Value,
            _ => throw new DomainException(DomainErrorCodes.InvalidPersonalUtangEntryType, "Entry type is invalid.")
        };

    public void Archive(DateTimeOffset utcNow, int? expectedVersion = null)
    {
        EnsureUtc(utcNow);
        EnsureVersion(expectedVersion);
        if (Status is PersonalDebtRelationshipStatus.Archived or PersonalDebtRelationshipStatus.Transferred)
        {
            return;
        }

        if (Status is not PersonalDebtRelationshipStatus.Active and not PersonalDebtRelationshipStatus.Closed)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                $"Cannot archive a relationship in status {Status}.");
        }

        Status = PersonalDebtRelationshipStatus.Archived;
        UpdatedAtUtc = utcNow;
        Version++;
    }

    public void MarkTransferred(
        Guid destinationOrganizationId,
        Guid destinationCreditCustomerId,
        Guid migrationBatchId,
        DateTimeOffset utcNow,
        int? expectedVersion = null)
    {
        EnsureUtc(utcNow);
        EnsureVersion(expectedVersion);
        if (destinationOrganizationId == Guid.Empty || destinationCreditCustomerId == Guid.Empty || migrationBatchId == Guid.Empty)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                "Transfer destination identifiers are required.");
        }

        if (Status is PersonalDebtRelationshipStatus.Transferred)
        {
            if (DestinationOrganizationId == destinationOrganizationId
                && DestinationCreditCustomerId == destinationCreditCustomerId
                && MigrationBatchId == migrationBatchId)
            {
                return;
            }

            throw new DomainException(
                DomainErrorCodes.PersonalUtangAlreadyMigrated,
                "Relationship was already transferred to a different destination.");
        }

        if (Status is not PersonalDebtRelationshipStatus.Active and not PersonalDebtRelationshipStatus.Closed
            and not PersonalDebtRelationshipStatus.Archived)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                $"Cannot transfer a relationship in status {Status}.");
        }

        Status = PersonalDebtRelationshipStatus.Transferred;
        DestinationOrganizationId = destinationOrganizationId;
        DestinationCreditCustomerId = destinationCreditCustomerId;
        MigrationBatchId = migrationBatchId;
        UpdatedAtUtc = utcNow;
        Version++;
    }

    private void EnsureVersion(int? expectedVersion)
    {
        if (expectedVersion is null)
        {
            return;
        }

        if (expectedVersion.Value != Version)
        {
            throw new DomainException(
                DomainErrorCodes.PersonalUtangConcurrencyConflict,
                "The debt relationship was modified by another request.");
        }
    }

    private static void ValidateParticipantSide(
        PlatformUserId? userIdentityId,
        PersonalContactId? contactId,
        string sideName)
    {
        var hasUser = userIdentityId is not null;
        var hasContact = contactId is not null;
        if (hasUser == hasContact)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidPersonalDebtRelationship,
                $"{sideName} must reference exactly one user or contact.");
        }
    }

    private static string NormalizeCurrency(string currencyCode)
    {
        if (string.IsNullOrWhiteSpace(currencyCode))
        {
            return "PHP";
        }

        var normalized = currencyCode.Trim().ToUpperInvariant();
        if (normalized.Length != 3)
        {
            throw new DomainException(DomainErrorCodes.PersonalUtangAmountInvalid, "Currency code must be three letters.");
        }

        return normalized;
    }

    private static void EnsureUtc(DateTimeOffset value)
    {
        if (value.Offset != TimeSpan.Zero)
        {
            throw new DomainException(DomainErrorCodes.InvalidUtcTimestamp, "Timestamps must be UTC.");
        }
    }
}

public sealed class PersonalDebtRelationshipId : IEquatable<PersonalDebtRelationshipId>
{
    public Guid Value { get; }

    private PersonalDebtRelationshipId(Guid value) => Value = value;

    public static PersonalDebtRelationshipId New() => new(Guid.NewGuid());

    public static PersonalDebtRelationshipId From(Guid value)
    {
        if (value == Guid.Empty)
        {
            throw new DomainException(DomainErrorCodes.InvalidPersonalDebtRelationshipId, "Debt relationship id is required.");
        }

        return new PersonalDebtRelationshipId(value);
    }

    public bool Equals(PersonalDebtRelationshipId? other) =>
        other is not null && Value.Equals(other.Value);

    public override bool Equals(object? obj) =>
        obj is PersonalDebtRelationshipId other && Equals(other);

    public override int GetHashCode() => Value.GetHashCode();

    public override string ToString() => Value.ToString("D");

    public static bool operator ==(PersonalDebtRelationshipId? left, PersonalDebtRelationshipId? right) => Equals(left, right);

    public static bool operator !=(PersonalDebtRelationshipId? left, PersonalDebtRelationshipId? right) => !Equals(left, right);
}

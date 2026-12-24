using System.Globalization;
using System.Text;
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

/// <summary>
/// Durable Utang-to-credit saga. Destination remains Platform commercial credit.
/// Frozen preview amounts are the only amounts written. POS ledgers are not written.
/// </summary>
public sealed class ExecutePersonalUtangMigration
{
    private readonly IOrganizationMembershipRepository _memberships;
    private readonly IPersonalContactRepository _contacts;
    private readonly IPersonalDebtRelationshipRepository _relationships;
    private readonly IPersonalUtangMigrationBatchRepository _batches;
    private readonly IPersonalUtangMigrationItemRepository _items;
    private readonly IBusinessCustomerRepository _businessCustomers;
    private readonly ICreditCustomerRepository _creditCustomers;
    private readonly IBusinessCreditOpeningBalanceRepository _openingBalances;
    private readonly IPlatformWorkflowStore _workflows;
    private readonly IUtangMigrationSagaHooks _hooks;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IAuditWriter _auditWriter;
    private readonly IClock _clock;
    private readonly IConsumerUtangMigrationSourceStore? _consumer;
    private readonly MigrationSource _source;

    public ExecutePersonalUtangMigration(
        IOrganizationMembershipRepository memberships,
        IPersonalContactRepository contacts,
        IPersonalDebtRelationshipRepository relationships,
        IPersonalUtangMigrationBatchRepository batches,
        IPersonalUtangMigrationItemRepository items,
        IBusinessCustomerRepository businessCustomers,
        ICreditCustomerRepository creditCustomers,
        IBusinessCreditOpeningBalanceRepository openingBalances,
        IPlatformWorkflowStore workflows,
        IUtangMigrationSagaHooks hooks,
        IPlatformUnitOfWork unitOfWork,
        IAuditWriter auditWriter,
        IClock clock,
        IConsumerUtangMigrationSourceStore? consumer = null)
    {
        _memberships = memberships;
        _contacts = contacts;
        _relationships = relationships;
        _batches = batches;
        _items = items;
        _businessCustomers = businessCustomers;
        _creditCustomers = creditCustomers;
        _openingBalances = openingBalances;
        _workflows = workflows;
        _hooks = hooks;
        _unitOfWork = unitOfWork;
        _auditWriter = auditWriter;
        _clock = clock;
        _consumer = consumer;
        _source = new MigrationSource(relationships, contacts, entries: null, consumer);
    }

    public async Task<ApplicationResult<UtangMigrationExecuteDto>> ExecuteAsync(
        PlatformUserId actingUserId,
        PlatformOrganizationId organizationId,
        ExecuteUtangMigrationRequest request,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(actingUserId);
        ArgumentNullException.ThrowIfNull(organizationId);
        ArgumentNullException.ThrowIfNull(request);

        var membership = await _memberships
            .FindActiveByUserAndOrganizationAsync(actingUserId, organizationId, cancellationToken)
            .ConfigureAwait(false);
        if (membership is null || membership.Role != OrganizationRole.OrganizationOwner)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.StartBusinessOwnerRequired,
                "Only the Organization Owner may execute Personal Utang migration into this organization.");
        }

        if (string.IsNullOrWhiteSpace(request.IdempotencyKey))
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.MigrationBatchInvalid,
                "Idempotency key is required.");
        }

        var idempotencyKey = request.IdempotencyKey.Trim();
        if (idempotencyKey.Length > 128)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.MigrationBatchInvalid,
                "Idempotency key must be at most 128 characters.");
        }

        var payloadHash = WorkflowPayloadHasher.Hash(
            $"{request.BatchId:D}|{request.ConfirmationToken:D}|{organizationId.Value:D}");

        var existingOperation = await _workflows
            .FindAsync(actingUserId.Value, PlatformWorkflowOperations.UtangMigrationExecute, idempotencyKey, cancellationToken)
            .ConfigureAwait(false);
        if (existingOperation is not null
            && (!string.Equals(existingOperation.PayloadHash, payloadHash, StringComparison.Ordinal)
                || existingOperation.AggregateId != request.BatchId))
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.WorkflowIdempotencyConflict,
                "Idempotency key was reused with a different payload.");
        }

        await using var claim = await _batches
            .TryClaimAsync(request.BatchId, cancellationToken)
            .ConfigureAwait(false);
        if (claim is null)
        {
            var concurrentBatch = await _batches
                .GetByIdAsync(PersonalUtangMigrationBatchId.From(request.BatchId), cancellationToken)
                .ConfigureAwait(false);
            if (concurrentBatch is null || concurrentBatch.OwnerUserIdentityId != actingUserId)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationBatchNotFound,
                    "Migration batch was not found.");
            }

            if (concurrentBatch.DestinationOrganizationId != organizationId)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.CrossOrganizationMismatch,
                    "Migration destination organization does not match the request organization.");
            }

            if (concurrentBatch.ConfirmationToken != request.ConfirmationToken)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationConfirmationMismatch,
                    "Confirmation token does not match the previewed migration batch.");
            }

            if (concurrentBatch.Status == PersonalUtangMigrationBatchStatus.Executed
                && (concurrentBatch.IdempotencyKey is null
                    || string.Equals(concurrentBatch.IdempotencyKey, idempotencyKey, StringComparison.Ordinal)))
            {
                var completedItems = await _items.ListByBatchAsync(concurrentBatch.Id, cancellationToken).ConfigureAwait(false);
                return ApplicationResult<UtangMigrationExecuteDto>.Success(
                    await MapExecuteDtoAsync(concurrentBatch, completedItems, idempotentReplay: true, cancellationToken)
                        .ConfigureAwait(false));
            }

            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationInFlight,
                "Migration batch is currently in flight.");
        }

        var existingByKey = await _batches
            .FindByOwnerAndIdempotencyKeyAsync(actingUserId, idempotencyKey, cancellationToken)
            .ConfigureAwait(false);
        if (existingByKey is not null)
        {
            if (existingByKey.Id.Value != request.BatchId
                || existingByKey.DestinationOrganizationId != organizationId
                || existingByKey.ConfirmationToken != request.ConfirmationToken)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.WorkflowIdempotencyConflict,
                    "Idempotency key was reused with a different migration batch.");
            }

            if (existingByKey.Status == PersonalUtangMigrationBatchStatus.Executed)
            {
                var priorItems = await _items.ListByBatchAsync(existingByKey.Id, cancellationToken).ConfigureAwait(false);
                return ApplicationResult<UtangMigrationExecuteDto>.Success(
                    await MapExecuteDtoAsync(existingByKey, priorItems, idempotentReplay: true, cancellationToken)
                        .ConfigureAwait(false));
            }
        }

        var batch = await _batches
            .GetByIdAsync(PersonalUtangMigrationBatchId.From(request.BatchId), cancellationToken)
            .ConfigureAwait(false);
        if (batch is null || batch.OwnerUserIdentityId != actingUserId)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationBatchNotFound,
                "Migration batch was not found.");
        }

        if (batch.DestinationOrganizationId != organizationId)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.CrossOrganizationMismatch,
                "Migration destination organization does not match the request organization.");
        }

        if (batch.ConfirmationToken != request.ConfirmationToken)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationConfirmationMismatch,
                "Confirmation token does not match the previewed migration batch.");
        }

        if (batch.Status == PersonalUtangMigrationBatchStatus.Executed)
        {
            var priorItems = await _items.ListByBatchAsync(batch.Id, cancellationToken).ConfigureAwait(false);
            return ApplicationResult<UtangMigrationExecuteDto>.Success(
                await MapExecuteDtoAsync(batch, priorItems, idempotentReplay: true, cancellationToken)
                    .ConfigureAwait(false));
        }

        if (batch.IdempotencyKey is not null
            && !string.Equals(batch.IdempotencyKey, idempotencyKey, StringComparison.Ordinal))
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationInFlight,
                "Migration batch is already claimed by an in-flight execution.");
        }

        if (batch.Status == PersonalUtangMigrationBatchStatus.NeedsManualReconcile)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationNeedsManualReconcile,
                "Migration requires manual financial reconciliation and will not overwrite destination amounts.");
        }

        if (batch.Status is not PersonalUtangMigrationBatchStatus.Previewed
            && !batch.IsRecoverable)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationPreviewRequired,
                "Migration must be previewed before confirmation.");
        }

        var items = (await _items.ListByBatchAsync(batch.Id, cancellationToken).ConfigureAwait(false)).ToList();
        if (items.Count == 0)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationSelectionRequired,
                "Migration batch has no selected items.");
        }

        if (items.All(i => i.Status == PersonalUtangMigrationItemStatus.Blocked))
        {
            var alreadyMigrated = items.Any(i =>
                i.BlockedReason is not null
                && i.BlockedReason.Contains("already migrated", StringComparison.OrdinalIgnoreCase));
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                alreadyMigrated
                    ? ApplicationErrorCodes.UtangMigrationAlreadyMigrated
                    : ApplicationErrorCodes.UtangMigrationConsentRequired,
                alreadyMigrated
                    ? "Selected source records were already migrated into this organization."
                    : "All selected items are blocked; resolve consent or duplicate selection before execute.");
        }

        try
        {
            if (batch.Status == PersonalUtangMigrationBatchStatus.Previewed)
            {
                var accept = await AcceptExecuteAsync(
                        actingUserId,
                        organizationId,
                        batch,
                        items,
                        idempotencyKey,
                        payloadHash,
                        existingOperation,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (accept is not null)
                {
                    return accept;
                }
            }
            else if (existingOperation is null)
            {
                await PersistOperationAsync(
                        actingUserId,
                        batch,
                        idempotencyKey,
                        payloadHash,
                        batch.Status.ToString(),
                        cancellationToken)
                    .ConfigureAwait(false);
            }

            if (batch.Status is PersonalUtangMigrationBatchStatus.ExecuteAccepted
                or PersonalUtangMigrationBatchStatus.DestinationUnknown)
            {
                var destination = await CommitDestinationAsync(
                        actingUserId,
                        organizationId,
                        batch,
                        items,
                        cancellationToken)
                    .ConfigureAwait(false);
                if (destination is not null)
                {
                    return destination;
                }
            }

            if (batch.Status is PersonalUtangMigrationBatchStatus.DestinationCommitted
                or PersonalUtangMigrationBatchStatus.SourceDispositionFailed)
            {
                var source = await ApplySourceDispositionAsync(batch, items, cancellationToken)
                    .ConfigureAwait(false);
                if (source is not null)
                {
                    return source;
                }
            }

            if (batch.Status == PersonalUtangMigrationBatchStatus.SourceDispositionApplied)
            {
                batch.MarkExecuted(_clock.UtcNow);
                await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
                await EnqueueAsync(
                        "PersonalUtangMigrationBatch",
                        batch.Id.Value,
                        PlatformOutboxEventTypes.UtangMigrationExecuted,
                        $"{{\"batchId\":\"{batch.Id.Value:D}\",\"organizationId\":\"{organizationId.Value:D}\",\"status\":\"Executed\"}}",
                        cancellationToken)
                    .ConfigureAwait(false);
                await UpdateOperationStatusAsync(
                        actingUserId,
                        idempotencyKey,
                        PersonalUtangMigrationBatchStatus.Executed.ToString(),
                        cancellationToken)
                    .ConfigureAwait(false);
                await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }

            items = (await _items.ListByBatchAsync(batch.Id, cancellationToken).ConfigureAwait(false)).ToList();
            await _auditWriter.WriteAsync(
                $"platform-user:{actingUserId.Value:D}",
                AuditActorType.PlatformUser,
                PlatformAuditActions.UtangMigrationExecuted,
                nameof(PersonalUtangMigrationBatch),
                batch.Id.Value.ToString("D"),
                AuditOutcome.Succeeded,
                organizationId: organizationId,
                productCode: ProductCode.Create(batch.DestinationProductCode),
                summary: $"Migration executed for {items.Count(i => i.Status == PersonalUtangMigrationItemStatus.Migrated)} item(s). Frozen amounts only. No continuous sync. No staff invented from contacts.",
                cancellationToken: cancellationToken).ConfigureAwait(false);

            return ApplicationResult<UtangMigrationExecuteDto>.Success(
                await MapExecuteDtoAsync(batch, items, idempotentReplay: false, cancellationToken)
                    .ConfigureAwait(false));
        }
        catch (DomainException ex)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(ex.ErrorCode, ex.Message);
        }
        catch (PersistenceConflictException ex)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(ex.ErrorCode, ex.Message);
        }
    }

    public async Task<int> RecoverIncompleteAsync(
        PlatformOrganizationId? organizationId = null,
        CancellationToken cancellationToken = default)
    {
        var recovered = 0;
        var batches = await _batches.ListRecoverableAsync(cancellationToken).ConfigureAwait(false);
        foreach (var batch in batches)
        {
            if (organizationId is not null && batch.DestinationOrganizationId != organizationId)
            {
                continue;
            }

            if (string.IsNullOrWhiteSpace(batch.IdempotencyKey) || batch.ConfirmationToken == Guid.Empty)
            {
                continue;
            }

            var result = await ExecuteAsync(
                    batch.OwnerUserIdentityId,
                    batch.DestinationOrganizationId,
                    new ExecuteUtangMigrationRequest(batch.Id.Value, batch.ConfirmationToken, batch.IdempotencyKey),
                    cancellationToken)
                .ConfigureAwait(false);
            if (result.IsSuccess)
            {
                recovered++;
            }
        }

        return recovered;
    }

    private async Task<ApplicationResult<UtangMigrationExecuteDto>?> AcceptExecuteAsync(
        PlatformUserId actingUserId,
        PlatformOrganizationId organizationId,
        PersonalUtangMigrationBatch batch,
        List<PersonalUtangMigrationItem> items,
        string idempotencyKey,
        string payloadHash,
        PlatformWorkflowOperation? existingOperation,
        CancellationToken cancellationToken)
    {
        var reserveItems = new List<ConsumerSourceItem>();
        foreach (var item in items.Where(i => i.Status == PersonalUtangMigrationItemStatus.Previewed))
        {
            MigrationSourceSnapshot? snapshot;
            try
            {
                snapshot = await _source.ReadAsync(batch, item.SourceRecordId, historyIds: null, cancellationToken)
                    .ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationDestinationUnavailable,
                    "Consumer migration source is unavailable.");
            }

            if (snapshot is null)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.PersonalUtangRelationshipNotFound,
                    "Source relationship disappeared before execute.");
            }

            var duplicate = await _items
                .FindMigratedByDestinationAndSourceAsync(
                    organizationId,
                    PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                    snapshot.RelationshipId,
                    cancellationToken)
                .ConfigureAwait(false);
            if (duplicate is not null)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationAlreadyMigrated,
                    "Source relationship was already migrated into this organization.");
            }

            if (snapshot.Linked && !batch.LinkedParticipantConsentAcknowledged)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationConsentRequired,
                    "Linked participant consent is required before transferring relationship data.");
            }

            if (!string.Equals(snapshot.Status, "Active", StringComparison.Ordinal))
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationPreviewStale,
                    "Preview is stale because the source relationship is no longer active.");
            }

            var currentFingerprint = _source.Fingerprint(snapshot, batch.Id.Value, organizationId.Value, item.Id.Value);
            var frozen = await _workflows
                .FindAsync(actingUserId.Value, MigrationSource.FreezeOperation, item.Id.Value.ToString("D"), cancellationToken)
                .ConfigureAwait(false);
            if (frozen is not null && !string.Equals(frozen.PayloadHash, currentFingerprint, StringComparison.Ordinal))
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationPreviewStale,
                    "Preview is stale because the source relationship changed after preview.");
            }

            if (batch.IncludeOpeningBalance)
            {
                if (item.OpeningBalanceAmount is null)
                {
                    return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                        ApplicationErrorCodes.UtangMigrationFrozenAmountRequired,
                        "Execute requires the frozen preview opening-balance amount.");
                }

                if (item.OpeningBalanceAmount.Value != snapshot.Balance)
                {
                    return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                        ApplicationErrorCodes.UtangMigrationPreviewStale,
                        "Preview is stale because the source balance changed.");
                }
            }

            reserveItems.Add(new ConsumerSourceItem(item.Id.Value, snapshot.RelationshipId, currentFingerprint));
        }

        if (_consumer is not null && reserveItems.Count > 0)
        {
            bool reserved;
            try
            {
                reserved = await _consumer.ReserveAsync(
                        new ConsumerSourceCommand(
                            batch.Id.Value,
                            actingUserId.Value,
                            organizationId.Value,
                            batch.SourceDisposition.ToString(),
                            reserveItems),
                        cancellationToken)
                    .ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationDestinationUnavailable,
                    "Consumer migration source could not be reserved.");
            }

            if (!reserved)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationPreviewStale,
                    "Source relationship changed or was already reserved before execute.");
            }
        }

        batch.BindIdempotencyKey(idempotencyKey);
        batch.AcceptExecute();
        await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
        if (existingOperation is null)
        {
            await PersistOperationAsync(
                    actingUserId,
                    batch,
                    idempotencyKey,
                    payloadHash,
                    PersonalUtangMigrationBatchStatus.ExecuteAccepted.ToString(),
                    cancellationToken)
                .ConfigureAwait(false);
        }

        await EnqueueAsync(
                "PersonalUtangMigrationBatch",
                batch.Id.Value,
                PlatformOutboxEventTypes.UtangDestinationRequested,
                BuildAmountPayload(batch, items),
                cancellationToken)
            .ConfigureAwait(false);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return null;
    }

    private async Task<ApplicationResult<UtangMigrationExecuteDto>?> CommitDestinationAsync(
        PlatformUserId actingUserId,
        PlatformOrganizationId organizationId,
        PersonalUtangMigrationBatch batch,
        List<PersonalUtangMigrationItem> items,
        CancellationToken cancellationToken)
    {
        try
        {
            await _hooks.BeforeDestinationCommitAsync(batch.Id.Value, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            batch.MarkDestinationUnknown();
            await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationDestinationUnavailable,
                "Platform commercial-credit destination is unavailable. Source remains active.");
        }

        foreach (var item in items.Where(i =>
                     i.Status is PersonalUtangMigrationItemStatus.Previewed
                         or PersonalUtangMigrationItemStatus.DestinationCommitted))
        {
            if (item.Status == PersonalUtangMigrationItemStatus.DestinationCommitted)
            {
                continue;
            }

            MigrationSourceSnapshot? snapshot;
            try
            {
                snapshot = await _source.ReadAsync(batch, item.SourceRecordId, historyIds: null, cancellationToken)
                    .ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                batch.MarkDestinationUnknown();
                await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
                await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationDestinationUnavailable,
                    "Consumer migration source is unavailable during destination commit.");
            }

            if (snapshot is null)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.PersonalUtangRelationshipNotFound,
                    "Source relationship disappeared before execute.");
            }

            var existingOpening = await _openingBalances
                .FindByOrganizationAndSourceAsync(
                    organizationId,
                    PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                    snapshot.RelationshipId,
                    cancellationToken)
                .ConfigureAwait(false);
            if (existingOpening is not null)
            {
                if (batch.IncludeOpeningBalance
                    && item.OpeningBalanceAmount is decimal frozen
                    && existingOpening.Amount != frozen)
                {
                    batch.MarkNeedsManualReconcile();
                    await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
                    await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                    return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                        ApplicationErrorCodes.UtangMigrationNeedsManualReconcile,
                        "Destination amount conflicts with the frozen preview. Amounts were not overwritten.");
                }

                item.MarkDestinationCommitted(
                    PersonalUtangMigrationDestinationType.BusinessCustomer,
                    existingOpening.BusinessCustomerId.Value);
                await _items.UpdateAsync(item, cancellationToken).ConfigureAwait(false);
                continue;
            }

            var itemDestinationOp = await _workflows
                .FindAsync(actingUserId.Value, MigrationSource.DestinationOperation, item.Id.Value.ToString("D"), cancellationToken)
                .ConfigureAwait(false);
            if (itemDestinationOp is not null && itemDestinationOp.AggregateId != Guid.Empty)
            {
                item.MarkDestinationCommitted(
                    PersonalUtangMigrationDestinationType.BusinessCustomer,
                    itemDestinationOp.AggregateId);
                await _items.UpdateAsync(item, cancellationToken).ConfigureAwait(false);
                continue;
            }

            var displayName = !string.IsNullOrWhiteSpace(snapshot.DisplayName)
                ? snapshot.DisplayName
                : "Migrated Customer";
            var notes = batch.IncludeDueDatesAndNotes ? item.NotesSnapshot : null;
            BusinessCustomer? customer = null;

            if (batch.IncludeContact || batch.IncludeOpeningBalance)
            {
                customer = BusinessCustomer.Create(
                    organizationId,
                    displayName,
                    _clock.UtcNow,
                    email: snapshot.Email,
                    phone: snapshot.Phone,
                    notes: notes,
                    owningProductCode: batch.DestinationProductCode);
                await _businessCustomers.AddAsync(customer, cancellationToken).ConfigureAwait(false);
            }

            if (batch.IncludeOpeningBalance && customer is not null)
            {
                if (item.OpeningBalanceAmount is not decimal frozenAmount)
                {
                    return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                        ApplicationErrorCodes.UtangMigrationFrozenAmountRequired,
                        "Execute requires the frozen preview opening-balance amount.");
                }

                var credit = CreditCustomer.Create(
                    organizationId,
                    customer.Id,
                    _clock.UtcNow,
                    snapshot.CurrencyCode);
                await _creditCustomers.AddAsync(credit, cancellationToken).ConfigureAwait(false);

                var opening = BusinessCreditOpeningBalance.Create(
                    organizationId,
                    credit.Id,
                    customer.Id,
                    frozenAmount,
                    snapshot.CurrencyCode,
                    batch.EffectiveMigrationDateUtc,
                    PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                    snapshot.RelationshipId,
                    batch.Id,
                    actingUserId,
                    _clock.UtcNow,
                    batch.DestinationProductCode);
                await _openingBalances.AddAsync(opening, cancellationToken).ConfigureAwait(false);
            }

            if (customer is null)
            {
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationSelectionRequired,
                    "Migration execute requires contact and/or opening-balance include options.");
            }

            var now = _clock.UtcNow;
            await _workflows.AddAsync(
                    new PlatformWorkflowOperation(
                        Guid.NewGuid(),
                        actingUserId.Value,
                        MigrationSource.DestinationOperation,
                        item.Id.Value.ToString("D"),
                        WorkflowPayloadHasher.Hash($"{batch.Id.Value:D}|{item.Id.Value:D}"),
                        PersonalUtangMigrationItemStatus.DestinationCommitted.ToString(),
                        customer.Id.Value,
                        now,
                        now),
                    cancellationToken)
                .ConfigureAwait(false);

            item.MarkDestinationCommitted(PersonalUtangMigrationDestinationType.BusinessCustomer, customer.Id.Value);
            await _items.UpdateAsync(item, cancellationToken).ConfigureAwait(false);
        }

        var payload = BuildAmountPayload(batch, items);
        batch.MarkDestinationCommitted();
        await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
        await EnqueueAsync(
                "PersonalUtangMigrationBatch",
                batch.Id.Value,
                PlatformOutboxEventTypes.UtangDestinationCommitted,
                payload,
                cancellationToken)
            .ConfigureAwait(false);
        await EnqueueAsync(
                "PersonalUtangMigrationBatch",
                batch.Id.Value,
                PlatformOutboxEventTypes.UtangSourceDispositionRequested,
                payload,
                cancellationToken)
            .ConfigureAwait(false);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        try
        {
            await _hooks.AfterDestinationCommitAsync(batch.Id.Value, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationInFlight,
                "Destination committed. Source disposition is pending recovery.");
        }

        return null;
    }

    private async Task<ApplicationResult<UtangMigrationExecuteDto>?> ApplySourceDispositionAsync(
        PersonalUtangMigrationBatch batch,
        List<PersonalUtangMigrationItem> items,
        CancellationToken cancellationToken)
    {
        try
        {
            await _hooks.BeforeSourceDispositionAsync(batch.Id.Value, cancellationToken).ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            batch.MarkSourceDispositionFailed();
            await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                ApplicationErrorCodes.UtangMigrationInFlight,
                "Destination committed. Source disposition failed and will be recovered.");
        }

        if (_consumer is not null)
        {
            var consumerItems = new List<ConsumerSourceItem>();
            foreach (var item in items.Where(i =>
                         i.Status is PersonalUtangMigrationItemStatus.DestinationCommitted
                             or PersonalUtangMigrationItemStatus.Migrated))
            {
                Guid? creditCustomerId = null;
                if (batch.SourceDisposition == PersonalUtangSourceDisposition.MarkTransferred)
                {
                    var opening = await _openingBalances
                        .FindByOrganizationAndSourceAsync(
                            batch.DestinationOrganizationId,
                            PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                            item.SourceRecordId,
                            cancellationToken)
                        .ConfigureAwait(false);
                    if (opening is null)
                    {
                        return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                            ApplicationErrorCodes.MigrationBatchInvalid,
                            "MarkTransferred requires opening-balance / credit customer creation.");
                    }

                    creditCustomerId = opening.CreditCustomerId.Value;
                }

                var frozen = await _workflows
                    .FindAsync(
                        batch.OwnerUserIdentityId.Value,
                        MigrationSource.FreezeOperation,
                        item.Id.Value.ToString("D"),
                        cancellationToken)
                    .ConfigureAwait(false);
                consumerItems.Add(new ConsumerSourceItem(
                    item.Id.Value,
                    item.SourceRecordId,
                    frozen?.PayloadHash ?? string.Empty,
                    creditCustomerId));
            }

            bool applied;
            try
            {
                applied = await _consumer.ApplyDispositionAsync(
                        new ConsumerSourceCommand(
                            batch.Id.Value,
                            batch.OwnerUserIdentityId.Value,
                            batch.DestinationOrganizationId.Value,
                            batch.SourceDisposition.ToString(),
                            consumerItems),
                        cancellationToken)
                    .ConfigureAwait(false);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                applied = false;
            }

            if (!applied)
            {
                batch.MarkSourceDispositionFailed();
                await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
                await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.UtangMigrationInFlight,
                    "Destination committed. Consumer source disposition failed and will be recovered.");
            }

            foreach (var item in items.Where(i => i.Status == PersonalUtangMigrationItemStatus.DestinationCommitted))
            {
                item.MarkMigrated(
                    item.DestinationType ?? PersonalUtangMigrationDestinationType.BusinessCustomer,
                    item.DestinationRecordId ?? Guid.Empty);
                await _items.UpdateAsync(item, cancellationToken).ConfigureAwait(false);
            }

            batch.MarkSourceDispositionApplied();
            await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return null;
        }

        foreach (var item in items.Where(i =>
                     i.Status is PersonalUtangMigrationItemStatus.DestinationCommitted
                         or PersonalUtangMigrationItemStatus.Migrated))
        {
            if (item.Status == PersonalUtangMigrationItemStatus.Migrated)
            {
                continue;
            }

            var relationship = await _relationships
                .GetByIdAsync(PersonalDebtRelationshipId.From(item.SourceRecordId), cancellationToken)
                .ConfigureAwait(false);
            if (relationship is null)
            {
                batch.MarkSourceDispositionFailed();
                await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
                await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                    ApplicationErrorCodes.PersonalUtangRelationshipNotFound,
                    "Source relationship disappeared after destination commit.");
            }

            var ownedContacts = (await _contacts.ListByOwnerAsync(batch.OwnerUserIdentityId, cancellationToken)
                    .ConfigureAwait(false))
                .ToDictionary(c => c.Id.Value);
            var contact = ResolveCounterpartyContact(relationship, ownedContacts);

            item.MarkMigrated(
                item.DestinationType ?? PersonalUtangMigrationDestinationType.BusinessCustomer,
                item.DestinationRecordId ?? Guid.Empty);
            await _items.UpdateAsync(item, cancellationToken).ConfigureAwait(false);

            switch (batch.SourceDisposition)
            {
                case PersonalUtangSourceDisposition.Archive:
                    relationship.Archive(_clock.UtcNow);
                    if (contact is not null)
                    {
                        contact.Archive(_clock.UtcNow);
                        await _contacts.UpdateAsync(contact, cancellationToken).ConfigureAwait(false);
                    }

                    break;
                case PersonalUtangSourceDisposition.MarkTransferred:
                    var opening = await _openingBalances
                        .FindByOrganizationAndSourceAsync(
                            batch.DestinationOrganizationId,
                            PersonalUtangMigrationSourceType.PersonalDebtRelationship,
                            relationship.Id.Value,
                            cancellationToken)
                        .ConfigureAwait(false);
                    if (opening is null)
                    {
                        return ApplicationResult<UtangMigrationExecuteDto>.Failure(
                            ApplicationErrorCodes.MigrationBatchInvalid,
                            "MarkTransferred requires opening-balance / credit customer creation.");
                    }

                    relationship.MarkTransferred(
                        batch.DestinationOrganizationId.Value,
                        opening.CreditCustomerId.Value,
                        batch.Id.Value,
                        _clock.UtcNow);
                    break;
                case PersonalUtangSourceDisposition.Retain:
                    break;
            }

            await _relationships.UpdateAsync(relationship, cancellationToken).ConfigureAwait(false);
        }

        batch.MarkSourceDispositionApplied();
        await _batches.UpdateAsync(batch, cancellationToken).ConfigureAwait(false);
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return null;
    }

    private async Task PersistOperationAsync(
        PlatformUserId actingUserId,
        PersonalUtangMigrationBatch batch,
        string idempotencyKey,
        string payloadHash,
        string status,
        CancellationToken cancellationToken)
    {
        var now = _clock.UtcNow;
        await _workflows.AddAsync(
                new PlatformWorkflowOperation(
                    Guid.NewGuid(),
                    actingUserId.Value,
                    PlatformWorkflowOperations.UtangMigrationExecute,
                    idempotencyKey,
                    payloadHash,
                    status,
                    batch.Id.Value,
                    now,
                    now),
                cancellationToken)
            .ConfigureAwait(false);
    }

    private async Task UpdateOperationStatusAsync(
        PlatformUserId actingUserId,
        string idempotencyKey,
        string status,
        CancellationToken cancellationToken)
    {
        var existing = await _workflows
            .FindAsync(actingUserId.Value, PlatformWorkflowOperations.UtangMigrationExecute, idempotencyKey, cancellationToken)
            .ConfigureAwait(false);
        if (existing is null)
        {
            return;
        }

        await _workflows.UpdateAsync(existing with { Status = status, UpdatedAtUtc = _clock.UtcNow }, cancellationToken)
            .ConfigureAwait(false);
    }

    private async Task EnqueueAsync(
        string aggregateType,
        Guid aggregateId,
        string eventType,
        string payloadJson,
        CancellationToken cancellationToken)
    {
        var eventId = Guid.NewGuid();
        await _workflows.EnqueueOutboxAsync(
                new PlatformOutboxMessage(
                    Guid.NewGuid(),
                    aggregateType,
                    aggregateId,
                    eventType,
                    eventId,
                    payloadJson,
                    PlatformOutboxStatuses.Pending,
                    0,
                    _clock.UtcNow,
                    _clock.UtcNow,
                    null,
                    null),
                cancellationToken)
            .ConfigureAwait(false);
    }

    private static string BuildAmountPayload(
        PersonalUtangMigrationBatch batch,
        IReadOnlyList<PersonalUtangMigrationItem> items)
    {
        var builder = new StringBuilder();
        builder.Append("{\"batchId\":\"").Append(batch.Id.Value.ToString("D"))
            .Append("\",\"organizationId\":\"").Append(batch.DestinationOrganizationId.Value.ToString("D"))
            .Append("\",\"disposition\":\"").Append(batch.SourceDisposition)
            .Append("\",\"items\":[");
        var first = true;
        foreach (var item in items)
        {
            if (!first)
            {
                builder.Append(',');
            }

            first = false;
            builder.Append("{\"sourceRecordId\":\"").Append(item.SourceRecordId.ToString("D")).Append("\",\"amount\":\"");
            builder.Append((item.OpeningBalanceAmount ?? 0m).ToString("0.0000", CultureInfo.InvariantCulture));
            builder.Append("\",\"currency\":\"").Append(item.CurrencyCode ?? string.Empty).Append("\"}");
        }

        builder.Append("]}");
        return builder.ToString();
    }

    private async Task<UtangMigrationExecuteDto> MapExecuteDtoAsync(
        PersonalUtangMigrationBatch batch,
        IReadOnlyList<PersonalUtangMigrationItem> items,
        bool idempotentReplay,
        CancellationToken cancellationToken)
    {
        var dtos = new List<UtangMigrationExecuteItemDto>(items.Count);
        foreach (var i in items)
        {
            BusinessCreditOpeningBalance? opening = null;
            if (batch.IncludeOpeningBalance)
            {
                opening = await _openingBalances
                    .FindByOrganizationAndSourceAsync(
                        batch.DestinationOrganizationId,
                        i.SourceType,
                        i.SourceRecordId,
                        cancellationToken)
                    .ConfigureAwait(false);
            }

            dtos.Add(new UtangMigrationExecuteItemDto(
                i.Id.Value,
                i.SourceType.ToString(),
                i.SourceRecordId,
                i.Status.ToString(),
                opening?.BusinessCustomerId.Value
                    ?? (i.DestinationType == PersonalUtangMigrationDestinationType.BusinessCustomer
                        ? i.DestinationRecordId
                        : null),
                opening?.CreditCustomerId.Value,
                opening?.Id.Value,
                opening?.Amount ?? i.OpeningBalanceAmount));
        }

        return new UtangMigrationExecuteDto(
            batch.Id.Value,
            batch.DestinationOrganizationId.Value,
            batch.DestinationProductCode,
            batch.Status.ToString(),
            idempotentReplay,
            dtos);
    }

    private static PersonalContact? ResolveCounterpartyContact(
        PersonalDebtRelationship relationship,
        Dictionary<Guid, PersonalContact> ownedContacts)
    {
        if (relationship.CreditorContactId is PersonalContactId cc
            && ownedContacts.TryGetValue(cc.Value, out var creditor))
        {
            return creditor;
        }

        if (relationship.DebtorContactId is PersonalContactId dc
            && ownedContacts.TryGetValue(dc.Value, out var debtor))
        {
            return debtor;
        }

        return null;
    }
}

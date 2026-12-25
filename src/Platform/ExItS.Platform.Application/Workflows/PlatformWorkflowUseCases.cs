using System.Text.Json;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Common;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Application.Personal;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;
using Microsoft.Extensions.DependencyInjection;

namespace ExItS.Platform.Application.Workflows;

public sealed class DispatchPlatformOutbox
{
    public const int MaxAttempts = 8;

    // Remote-only messages stay pending without consuming attempts until a publisher is installed.
    private static readonly string[] LocalEvents =
    [
        PlatformOutboxEventTypes.CustomerLinkAccepted,
        PlatformOutboxEventTypes.OrganizationDisconnectBlockRequested,
        "DuplicateProbe"
    ];

    private readonly IServiceScopeFactory _scopes;
    private readonly IClock _clock;
    private readonly IConsumerWorkflowPublisher? _publisher;

    public DispatchPlatformOutbox(
        IServiceScopeFactory scopes,
        IClock clock,
        IConsumerWorkflowPublisher? publisher = null)
    {
        _scopes = scopes;
        _clock = clock;
        _publisher = publisher;
    }

    public async Task<int> ExecuteAsync(CancellationToken cancellationToken = default)
    {
        var now = _clock.UtcNow;
        var processed = 0;
        for (var i = 0; i < 50; i++)
        {
            // Never reuse the calling saga's context or a previous delivery's failed unit of work.
            await using var scope = _scopes.CreateAsyncScope();
            var services = scope.ServiceProvider;
            var store = services.GetRequiredService<IPlatformWorkflowStore>();
            var publisher = services.GetService<IConsumerWorkflowPublisher>() ?? _publisher;
            var result = await store.DispatchNextAsync(
                now,
                publisher is null ? LocalEvents : null,
                (message, ct) => HandleAsync(message, services, publisher, ct),
                cancellationToken).ConfigureAwait(false);
            if (result == PlatformDispatchResult.Empty)
            {
                break;
            }
            if (result == PlatformDispatchResult.Acked)
            {
                processed++;
            }
        }

        return processed;
    }

    private async Task HandleAsync(
        PlatformOutboxMessage message,
        IServiceProvider services,
        IConsumerWorkflowPublisher? publisher,
        CancellationToken cancellationToken)
    {
        if (publisher is not null)
        {
            await publisher.PublishAsync(message, cancellationToken).ConfigureAwait(false);
            if (message.EventType != PlatformOutboxEventTypes.CustomerLinkAccepted)
            {
                return;
            }
        }

        if (message.EventType == PlatformOutboxEventTypes.OrganizationDisconnectBlockRequested)
        {
            using var document = JsonDocument.Parse(message.PayloadJson);
            var organizationId = Guid.Parse(document.RootElement.GetProperty("organizationId").GetString()!);
            var personalUserIdentityId = Guid.Parse(
                document.RootElement.GetProperty("personalUserIdentityId").GetString()!);
            await CustomerConnectionBlockSupport
                .ActivateOrCreateAsync(
                    services.GetRequiredService<IPersonalOrganizationConnectionBlockRepository>(),
                    PlatformUserId.From(personalUserIdentityId),
                    PlatformOrganizationId.From(organizationId),
                    _clock.UtcNow,
                    sourceRequestId: null,
                    cancellationToken,
                    requestedAtUtc: message.CreatedAtUtc)
                .ConfigureAwait(false);
            return;
        }

        if (message.EventType == "DuplicateProbe")
        {
            // A diagnostic receipt's entire requested effect is the unique, durable inbox entry.
            using var probe = JsonDocument.Parse(message.PayloadJson);
            if (!probe.RootElement.GetProperty("probe").GetBoolean())
            {
                throw new InvalidOperationException("Invalid inbox receipt probe.");
            }
            return;
        }

        if (message.EventType != PlatformOutboxEventTypes.CustomerLinkAccepted)
        {
            throw new InvalidOperationException("No local handler for this workflow event.");
        }

        var request = await services.GetRequiredService<ICustomerLinkRequestRepository>()
            .GetByIdAsync(CustomerLinkRequestId.From(message.AggregateId), cancellationToken)
            .ConfigureAwait(false);
        if (request?.AcceptedByUserId is null)
        {
            throw new InvalidOperationException("Accepted customer link request not found.");
        }
        if (request.InvitedByUserId is null)
        {
            return;
        }

        var relatedId = request.Id.Value.ToString("D");
        var orgNotifications = services.GetRequiredService<IOrganizationInAppNotificationRepository>();
        var existing = await orgNotifications
            .FindByRecipientRelatedAsync(
                request.InvitedByUserId,
                CustomerLinkNotificationTypes.OrganizationAccepted,
                relatedId,
                cancellationToken)
            .ConfigureAwait(false);
        if (existing is not null)
        {
            return;
        }

        var personalName = "A customer";
        var acceptor = await services.GetRequiredService<IPlatformUserRepository>()
            .GetByIdAsync(request.AcceptedByUserId, cancellationToken)
            .ConfigureAwait(false);
        if (acceptor is not null && !string.IsNullOrWhiteSpace(acceptor.DisplayName))
        {
            personalName = acceptor.DisplayName;
        }

        var notification = OrganizationInAppNotification.Create(
            request.OrganizationId,
            request.InvitedByUserId,
            title: "Customer link accepted",
            preview: $"{personalName} accepted the customer link request.",
            CustomerLinkNotificationTypes.OrganizationAccepted,
            _clock.UtcNow,
            relatedId);
        await orgNotifications.AddAsync(notification, cancellationToken).ConfigureAwait(false);
    }
}

public sealed class ReconcilePlatformWorkflows
{
    private readonly IPersonalUtangMigrationBatchRepository _batches;
    private readonly IPersonalUtangMigrationItemRepository _items;
    private readonly IBusinessCreditOpeningBalanceRepository _openingBalances;
    private readonly IPlatformWorkflowStore _store;

    public ReconcilePlatformWorkflows(
        IPersonalUtangMigrationBatchRepository batches,
        IPersonalUtangMigrationItemRepository items,
        IBusinessCreditOpeningBalanceRepository openingBalances,
        IPlatformWorkflowStore store)
    {
        _batches = batches;
        _items = items;
        _openingBalances = openingBalances;
        _store = store;
    }

    public async Task<WorkflowDiagnosticDto> ExecuteAsync(
        PlatformOrganizationId organizationId,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(organizationId);
        var incomplete = new List<UtangMigrationReconciliationItemDto>();
        var batches = (await _batches.ListIncompleteAsync(cancellationToken).ConfigureAwait(false))
            .Where(batch => batch.DestinationOrganizationId == organizationId)
            .ToList();
        foreach (var batch in batches)
        {
            var items = await _items.ListByBatchAsync(batch.Id, cancellationToken).ConfigureAwait(false);
            var frozen = items.Sum(i => i.OpeningBalanceAmount ?? 0m);
            decimal destination = 0m;
            var uniquePresent = true;
            foreach (var item in items.Where(i => i.Status != PersonalUtangMigrationItemStatus.Blocked))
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
                    uniquePresent = false;
                    continue;
                }

                destination += opening.Amount;
            }

            incomplete.Add(new UtangMigrationReconciliationItemDto(
                batch.Id.Value,
                batch.OwnerUserIdentityId.Value,
                batch.DestinationOrganizationId.Value,
                batch.Status.ToString(),
                batch.IdempotencyKey,
                frozen,
                destination,
                destination - frozen,
                uniquePresent));
        }

        var (pending, deadLetter) = await _store.CountOrganizationOutboxAsync(organizationId, cancellationToken)
            .ConfigureAwait(false);
        return new WorkflowDiagnosticDto(incomplete, pending, deadLetter);
    }
}

public sealed class CoordinatePersonalAccountDeletion(
    IPlatformUserRepository users,
    IAccountProfileRepository profiles,
    Authorization.IPlatformActorAccessor actors,
    Authorization.IPlatformAuthorizationService authorization,
    PlatformLifecycleStepUp stepUp,
    Audit.IAuditWriter audit,
    IAccountLifecycleRecordStore lifecycle,
    IPlatformWorkflowStore workflows,
    IPlatformUnitOfWork unitOfWork,
    IClock clock)
{
    public sealed record Result(AccountDeletionCoordinationDto Account, bool IdempotentReplay);

    public async Task<ApplicationResult<Result>> ExecuteAsync(
        PlatformUserId userIdentityId,
        bool requestErasure,
        string? idempotencyKey,
        string? reason,
        string? actorPassword,
        string? mfaCode,
        CancellationToken cancellationToken = default)
    {
        var actor = actors.GetCurrent();
        var action = requestErasure ? PlatformWorkflowOperations.AccountErasure : PlatformWorkflowOperations.AccountDeletionCoordinate;
        var target = userIdentityId.Value.ToString("D");
        async Task<ApplicationResult<Result>> DeniedAsync(string code, string message)
        {
            await audit.WriteAsync(actor, action, nameof(PlatformUser), target, Domain.Audit.AuditOutcome.Denied,
                reason: code, cancellationToken: cancellationToken).ConfigureAwait(false);
            return ApplicationResult<Result>.Failure(code, message);
        }

        if (actor.PlatformUserId is not { } admin || actor.AccountClass != AccountClass.Platform
            || actor.OrganizationId is not null || !actor.CanExercisePlatformPermissions)
        {
            return await DeniedAsync(ApplicationErrorCodes.AccountScopeDenied, "A Platform administrator session is required.");
        }

        var permission = await authorization.EnsurePermissionForActorAsync(
            actor, Domain.Authorization.PlatformPermission.ManagePlatformUsers, cancellationToken: cancellationToken)
            .ConfigureAwait(false);
        if (!permission.IsSuccess)
        {
            return await DeniedAsync(permission.ErrorCode!, permission.ErrorMessage!);
        }

        var key = idempotencyKey?.Trim();
        reason = reason?.Trim();
        if (string.IsNullOrEmpty(key) || key.Length > 128 || key.Contains(',')
            || string.IsNullOrEmpty(reason) || reason.Length > 512)
        {
            return await DeniedAsync(ApplicationErrorCodes.DomainViolation,
                "Supply one Idempotency-Key (up to 128 characters) and a reason (up to 512 characters).");
        }

        // Serialize same-admin step-up + key reuse across targets, then same-target coordination across administrators.
        // Step-up, lifecycle, operation, outbox and audit all commit in this one Platform transaction.
        ApplicationResult<Result> result = null!;
        await unitOfWork.ExecuteWithAdvisoryLockAsync(admin.Value, Guid.Empty, async ct =>
        {
            var failure = await stepUp.VerifyAsync(admin, actorPassword, mfaCode, ct).ConfigureAwait(false);
            if (failure is not null)
            {
                result = await DeniedAsync(failure.ErrorCode!, failure.ErrorMessage!);
                return;
            }

            await unitOfWork.AcquireTransactionAdvisoryLockAsync(userIdentityId.Value, userIdentityId.Value, ct)
                .ConfigureAwait(false);
            var payloadHash = WorkflowPayloadHasher.Hash($"{target}|{reason}");
            var existing = await workflows.FindAsync(admin.Value, action, key, ct).ConfigureAwait(false);
            if (existing is not null && (existing.AggregateId != userIdentityId.Value || existing.PayloadHash != payloadHash))
            {
                result = await DeniedAsync(ApplicationErrorCodes.WorkflowIdempotencyConflict,
                    "Idempotency key was reused with a different target or reason.");
                return;
            }

            var user = await users.GetByIdAsync(userIdentityId, ct).ConfigureAwait(false);
            if (user is null)
            {
                result = await DeniedAsync(ApplicationErrorCodes.UserNotFound, "Platform User was not found.");
                return;
            }

            // A Personal owner may also have an Organization profile; staff and Platform identities are never targets.
            var accounts = await profiles.ListByUserAsync(userIdentityId, ct).ConfigureAwait(false);
            if (admin == userIdentityId || user.HomeOrganizationId is not null
                || !accounts.Any(p => p.AccountClass == AccountClass.Personal)
                || accounts.Any(p => p.AccountClass == AccountClass.Platform))
            {
                result = await DeniedAsync(ApplicationErrorCodes.AccountScopeDenied, "A Personal account is required.");
                return;
            }

            if (requestErasure)
            {
                result = await DeniedAsync(ApplicationErrorCodes.AccountErasureNotAuthorized,
                    "Erasure remains owner-gated and is not performed by deletion coordination.");
                return;
            }

            if (user.Status is not (AccountStatus.Deactivated or AccountStatus.Suspended))
            {
                result = await DeniedAsync(ApplicationErrorCodes.AccountDeletionIdentityStillActive,
                    "Disable login before coordinating account deletion. Finance is retained.");
                return;
            }

            if (existing is not null)
            {
                result = existing.Status switch
                {
                    "Completed:Deactivated" => Completed(AccountStatus.Deactivated, replay: true),
                    "Completed:Suspended" => Completed(AccountStatus.Suspended, replay: true),
                    _ => await DeniedAsync(ApplicationErrorCodes.WorkflowIdempotencyConflict,
                        $"Deletion coordination is not complete ({existing.Status}).")
                };
                return;
            }

            var now = clock.UtcNow;
            await workflows.AddAsync(new PlatformWorkflowOperation(
                Guid.NewGuid(), admin.Value, action, key, payloadHash, $"Completed:{user.Status}",
                userIdentityId.Value, now, now), ct).ConfigureAwait(false);
            await RecordRetentionAsync(userIdentityId, now, ct).ConfigureAwait(false);
            await audit.WriteAsync(actor, action, nameof(PlatformUser), target, Domain.Audit.AuditOutcome.Succeeded,
                reason: reason, summary: "Login disabled; finance retained; no erasure.", cancellationToken: ct)
                .ConfigureAwait(false);
            result = Completed(user.Status, replay: false);
        }, cancellationToken).ConfigureAwait(false);
        return result;

        ApplicationResult<Result> Completed(AccountStatus status, bool replay) =>
            ApplicationResult<Result>.Success(new Result(new AccountDeletionCoordinationDto(
                userIdentityId.Value, status.ToString(), LoginDisabled: true, FinanceRetained: true,
                ErasurePerformed: false, Status: "FinanceRetained"), replay));
    }

    private async Task RecordRetentionAsync(PlatformUserId userIdentityId, DateTimeOffset now, CancellationToken cancellationToken)
    {
        await lifecycle.UpsertAsync(
                userIdentityId.Value,
                "FinanceRetained",
                financeRetained: true,
                erasurePerformed: false,
                now,
                cancellationToken)
            .ConfigureAwait(false);
        await workflows.EnqueueOutboxAsync(
                new PlatformOutboxMessage(
                    Guid.NewGuid(),
                    "PlatformUser",
                    userIdentityId.Value,
                    PlatformOutboxEventTypes.AccountDeletionCoordinated,
                    Guid.NewGuid(),
                    $"{{\"userIdentityId\":\"{userIdentityId.Value:D}\",\"financeRetained\":true,\"erasurePerformed\":false}}",
                    PlatformOutboxStatuses.Pending,
                    0,
                    now,
                    now,
                    null,
                    null),
                cancellationToken)
            .ConfigureAwait(false);
        await unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    // Unauthenticated/keyless service calls must not bypass the governance boundary.
    public Task<ApplicationResult<AccountDeletionCoordinationDto>> CoordinateAsync(
        PlatformUserId userIdentityId,
        bool erasureAuthorized,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(ApplicationResult<AccountDeletionCoordinationDto>.Failure(
            ApplicationErrorCodes.StepUpRequired, "Deletion coordination requires administrator step-up and an idempotency key."));

    public Task<ApplicationResult<AccountDeletionCoordinationDto>> RequestErasureAsync(
        PlatformUserId userIdentityId,
        bool separatelyAuthorized,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(ApplicationResult<AccountDeletionCoordinationDto>.Failure(
            ApplicationErrorCodes.AccountErasureNotAuthorized,
            "Erasure remains owner-gated and is not executed by this coordination package."));
}

public sealed class RecoverPersonalUtangMigrations
{
    private readonly ExecutePersonalUtangMigration _execute;
    private readonly DispatchPlatformOutbox _dispatch;

    public RecoverPersonalUtangMigrations(
        ExecutePersonalUtangMigration execute,
        DispatchPlatformOutbox dispatch)
    {
        _execute = execute;
        _dispatch = dispatch;
    }

    public Task<int> ExecuteAsync(CancellationToken cancellationToken = default) =>
        ExecuteAsync(organizationId: null, cancellationToken);

    public async Task<int> ExecuteAsync(
        PlatformOrganizationId? organizationId,
        CancellationToken cancellationToken = default)
    {
        var recovered = await _execute.RecoverIncompleteAsync(organizationId, cancellationToken)
            .ConfigureAwait(false);
        recovered += await _dispatch.ExecuteAsync(cancellationToken).ConfigureAwait(false);
        return recovered;
    }
}

public sealed record InboundConsumerWorkflowEvent(
    Guid EventId,
    string EventType,
    Guid AggregateId,
    string PayloadJson);

public sealed class ReceiveConsumerWorkflowEvent(
    IPlatformWorkflowStore workflows,
    Personal.IPersonalUtangMigrationBatchRepository batches,
    Personal.IPersonalUtangMigrationItemRepository items,
    IClock clock)
{
    public async Task<bool> ReceiveAsync(
        InboundConsumerWorkflowEvent message,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(message);
        if (message.EventId == Guid.Empty || message.AggregateId == Guid.Empty)
        {
            throw new InvalidOperationException("Inbound Consumer workflow event and aggregate ids are required.");
        }

        if (!string.Equals(message.EventType, "UtangSourceDispositionApplied", StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Unsupported inbound Consumer workflow event.");
        }

        using var doc = JsonDocument.Parse(message.PayloadJson);
        if (!doc.RootElement.TryGetProperty("batchId", out var batchProp)
            || !batchProp.TryGetGuid(out var batchId)
            || batchId != message.AggregateId
            || !doc.RootElement.TryGetProperty("organizationId", out var orgProp)
            || !orgProp.TryGetGuid(out var organizationId)
            || organizationId == Guid.Empty)
        {
            throw new InvalidOperationException("Invalid UtangSourceDispositionApplied payload.");
        }

        var now = clock.UtcNow;
        return await workflows.ReceiveInboundAsync(
            message.EventId,
            message.EventType,
            now,
            async ct =>
            {
                var batch = await batches
                    .GetByIdAsync(PersonalUtangMigrationBatchId.From(batchId), ct)
                    .ConfigureAwait(false);
                if (batch is null || batch.DestinationOrganizationId.Value != organizationId)
                {
                    throw new InvalidOperationException("Unknown migration batch for Consumer disposition event.");
                }

                if (batch.Status == PersonalUtangMigrationBatchStatus.Executed)
                {
                    return;
                }

                if (batch.Status is PersonalUtangMigrationBatchStatus.DestinationCommitted
                    or PersonalUtangMigrationBatchStatus.SourceDispositionFailed
                    or PersonalUtangMigrationBatchStatus.SourceDispositionApplied)
                {
                    var batchItems = await items.ListByBatchAsync(batch.Id, ct).ConfigureAwait(false);
                    foreach (var item in batchItems.Where(i => i.Status == PersonalUtangMigrationItemStatus.DestinationCommitted))
                    {
                        item.MarkMigrated(
                            item.DestinationType ?? PersonalUtangMigrationDestinationType.BusinessCustomer,
                            item.DestinationRecordId ?? Guid.Empty);
                        await items.UpdateAsync(item, ct).ConfigureAwait(false);
                    }

                    if (batch.Status != PersonalUtangMigrationBatchStatus.SourceDispositionApplied)
                    {
                        batch.MarkSourceDispositionApplied();
                    }

                    batch.MarkExecuted(now);
                    await batches.UpdateAsync(batch, ct).ConfigureAwait(false);
                    await workflows.EnqueueOutboxAsync(
                            new PlatformOutboxMessage(
                                Guid.NewGuid(),
                                "PersonalUtangMigrationBatch",
                                batch.Id.Value,
                                PlatformOutboxEventTypes.UtangMigrationExecuted,
                                Guid.NewGuid(),
                                $"{{\"batchId\":\"{batch.Id.Value:D}\",\"organizationId\":\"{organizationId:D}\",\"status\":\"Executed\"}}",
                                PlatformOutboxStatuses.Pending,
                                0,
                                now,
                                now,
                                null,
                                null),
                            ct)
                        .ConfigureAwait(false);
                }
            },
            cancellationToken).ConfigureAwait(false);
    }
}

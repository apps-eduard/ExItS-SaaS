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

namespace ExItS.Platform.Application.Workflows;

public sealed class DispatchPlatformOutbox
{
    public const int MaxAttempts = 8;

    private readonly IPlatformWorkflowStore _store;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IPersonalOrganizationConnectionBlockRepository? _blocks;
    private readonly ICustomerLinkRequestRepository? _requests;
    private readonly IOrganizationInAppNotificationRepository? _orgNotifications;
    private readonly IPlatformUserRepository? _users;

    public DispatchPlatformOutbox(
        IPlatformWorkflowStore store,
        IPlatformUnitOfWork unitOfWork,
        IClock clock,
        IPersonalOrganizationConnectionBlockRepository? blocks = null,
        ICustomerLinkRequestRepository? requests = null,
        IOrganizationInAppNotificationRepository? orgNotifications = null,
        IPlatformUserRepository? users = null)
    {
        _store = store;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _blocks = blocks;
        _requests = requests;
        _orgNotifications = orgNotifications;
        _users = users;
    }

    public async Task<int> ExecuteAsync(CancellationToken cancellationToken = default)
    {
        var now = _clock.UtcNow;
        var messages = await _store.ListDispatchableAsync(now, 50, cancellationToken).ConfigureAwait(false);
        var processed = 0;
        foreach (var message in messages)
        {
            try
            {
                if (await _store.InboxContainsAsync(message.EventId, cancellationToken).ConfigureAwait(false))
                {
                    await _store.UpdateOutboxAsync(
                            message with
                            {
                                Status = PlatformOutboxStatuses.Acked,
                                PublishedAtUtc = now,
                                LastError = null
                            },
                            cancellationToken)
                        .ConfigureAwait(false);
                    processed++;
                    continue;
                }

                await HandleAsync(message, cancellationToken).ConfigureAwait(false);
                await _store.AddInboxAsync(
                        new PlatformInboxMessage(message.EventId, message.EventType, now),
                        cancellationToken)
                    .ConfigureAwait(false);
                await _store.UpdateOutboxAsync(
                        message with
                        {
                            Status = PlatformOutboxStatuses.Acked,
                            AttemptCount = message.AttemptCount + 1,
                            PublishedAtUtc = now,
                            LastError = null
                        },
                        cancellationToken)
                    .ConfigureAwait(false);
                processed++;
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                var attempts = message.AttemptCount + 1;
                var dead = attempts >= MaxAttempts;
                var delaySeconds = Math.Min(300, (int)Math.Pow(2, Math.Min(attempts, 8)));
                await _store.UpdateOutboxAsync(
                        message with
                        {
                            Status = dead ? PlatformOutboxStatuses.DeadLetter : PlatformOutboxStatuses.Pending,
                            AttemptCount = attempts,
                            NextAttemptAtUtc = now.AddSeconds(delaySeconds),
                            LastError = ex.Message.Length > 512 ? ex.Message[..512] : ex.Message
                        },
                        cancellationToken)
                    .ConfigureAwait(false);
            }
        }

        if (messages.Count > 0)
        {
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return processed;
    }

    private async Task HandleAsync(PlatformOutboxMessage message, CancellationToken cancellationToken)
    {
        if (message.EventType == PlatformOutboxEventTypes.OrganizationDisconnectBlockRequested
            && _blocks is not null)
        {
            using var document = JsonDocument.Parse(message.PayloadJson);
            var organizationId = Guid.Parse(document.RootElement.GetProperty("organizationId").GetString()!);
            var personalUserIdentityId = Guid.Parse(
                document.RootElement.GetProperty("personalUserIdentityId").GetString()!);
            await CustomerConnectionBlockSupport
                .ActivateOrCreateAsync(
                    _blocks,
                    PlatformUserId.From(personalUserIdentityId),
                    PlatformOrganizationId.From(organizationId),
                    _clock.UtcNow,
                    sourceRequestId: null,
                    cancellationToken)
                .ConfigureAwait(false);
            return;
        }

        if (message.EventType != PlatformOutboxEventTypes.CustomerLinkAccepted
            || _requests is null
            || _orgNotifications is null)
        {
            return;
        }

        var request = await _requests
            .GetByIdAsync(CustomerLinkRequestId.From(message.AggregateId), cancellationToken)
            .ConfigureAwait(false);
        if (request?.InvitedByUserId is null || request.AcceptedByUserId is null)
        {
            return;
        }

        var relatedId = request.Id.Value.ToString("D");
        var existing = await _orgNotifications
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
        if (_users is not null)
        {
            var acceptor = await _users.GetByIdAsync(request.AcceptedByUserId, cancellationToken)
                .ConfigureAwait(false);
            if (acceptor is not null && !string.IsNullOrWhiteSpace(acceptor.DisplayName))
            {
                personalName = acceptor.DisplayName;
            }
        }

        var notification = OrganizationInAppNotification.Create(
            request.OrganizationId,
            request.InvitedByUserId,
            title: "Customer link accepted",
            preview: $"{personalName} accepted the customer link request.",
            CustomerLinkNotificationTypes.OrganizationAccepted,
            _clock.UtcNow,
            relatedId);
        await _orgNotifications.AddAsync(notification, cancellationToken).ConfigureAwait(false);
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

        var pending = await _store.ListDispatchableAsync(DateTimeOffset.UtcNow.AddYears(10), 500, cancellationToken)
            .ConfigureAwait(false);
        return new WorkflowDiagnosticDto(
            incomplete,
            pending.Count(m => m.Status != PlatformOutboxStatuses.DeadLetter),
            pending.Count(m => m.Status == PlatformOutboxStatuses.DeadLetter));
    }
}

public sealed class CoordinatePersonalAccountDeletion
{
    private readonly IPlatformUserRepository _users;
    private readonly IAccountLifecycleRecordStore _lifecycle;
    private readonly IPlatformWorkflowStore _workflows;
    private readonly IPlatformUnitOfWork _unitOfWork;
    private readonly IClock _clock;

    public CoordinatePersonalAccountDeletion(
        IPlatformUserRepository users,
        IAccountLifecycleRecordStore lifecycle,
        IPlatformWorkflowStore workflows,
        IPlatformUnitOfWork unitOfWork,
        IClock clock)
    {
        _users = users;
        _lifecycle = lifecycle;
        _workflows = workflows;
        _unitOfWork = unitOfWork;
        _clock = clock;
    }

    public async Task<ApplicationResult<AccountDeletionCoordinationDto>> CoordinateAsync(
        PlatformUserId userIdentityId,
        bool erasureAuthorized,
        CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByIdAsync(userIdentityId, cancellationToken).ConfigureAwait(false);
        if (user is null)
        {
            return ApplicationResult<AccountDeletionCoordinationDto>.Failure(
                ApplicationErrorCodes.UserNotFound,
                "Platform User was not found.");
        }

        if (user.Status == AccountStatus.Active)
        {
            return ApplicationResult<AccountDeletionCoordinationDto>.Failure(
                ApplicationErrorCodes.AccountDeletionIdentityStillActive,
                "Disable login before coordinating account deletion. Finance is retained.");
        }

        if (erasureAuthorized)
        {
            return ApplicationResult<AccountDeletionCoordinationDto>.Failure(
                ApplicationErrorCodes.AccountErasureNotAuthorized,
                "Erasure is a separately authorized workflow and is not performed by deactivation.");
        }

        var now = _clock.UtcNow;
        await _lifecycle.UpsertAsync(
                userIdentityId.Value,
                "FinanceRetained",
                financeRetained: true,
                erasurePerformed: false,
                now,
                cancellationToken)
            .ConfigureAwait(false);
        await _workflows.EnqueueOutboxAsync(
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
        await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);

        return ApplicationResult<AccountDeletionCoordinationDto>.Success(
            new AccountDeletionCoordinationDto(
                userIdentityId.Value,
                user.Status.ToString(),
                LoginDisabled: true,
                FinanceRetained: true,
                ErasurePerformed: false,
                Status: "FinanceRetained"));
    }

    public Task<ApplicationResult<AccountDeletionCoordinationDto>> RequestErasureAsync(
        PlatformUserId userIdentityId,
        bool separatelyAuthorized,
        CancellationToken cancellationToken = default)
    {
        _ = userIdentityId;
        _ = cancellationToken;
        if (!separatelyAuthorized)
        {
            return Task.FromResult(ApplicationResult<AccountDeletionCoordinationDto>.Failure(
                ApplicationErrorCodes.AccountErasureNotAuthorized,
                "Erasure requires a separate owner authorization."));
        }

        return Task.FromResult(ApplicationResult<AccountDeletionCoordinationDto>.Failure(
            ApplicationErrorCodes.AccountErasureNotAuthorized,
            "Erasure remains owner-gated and is not executed by this coordination package."));
    }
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

using ExItS.Platform.Domain.Identity;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Domain.Personal;

namespace ExItS.Platform.Application.Workflows;

public static class PlatformWorkflowOperations
{
    public const string UtangMigrationExecute = "utang.migration.execute";
    public const string CustomerLinkAccept = "customer.link.accept";
    public const string DisconnectAndBlock = "customer.disconnect.block";
    public const string AccountDeletionCoordinate = "account.deletion.coordinate";
    public const string AccountErasure = "account.erasure";
}

public static class PlatformOutboxEventTypes
{
    public const string UtangDestinationRequested = "UtangDestinationRequested";
    public const string UtangDestinationCommitted = "UtangDestinationCommitted";
    public const string UtangSourceDispositionRequested = "UtangSourceDispositionRequested";
    public const string CustomerLinkAccepted = "CustomerLinkAccepted";
    public const string CustomerLinkRevoked = "CustomerLinkRevoked";
    public const string OrganizationDisconnectBlockRequested = "OrganizationDisconnectBlockRequested";
    public const string AccountDeletionCoordinated = "AccountDeletionCoordinated";
}

public static class PlatformOutboxStatuses
{
    public const string Pending = "Pending";
    public const string Published = "Published";
    public const string Acked = "Acked";
    public const string DeadLetter = "DeadLetter";
}

public sealed record PlatformWorkflowOperation(
    Guid Id,
    Guid ActorUserIdentityId,
    string Operation,
    string IdempotencyKey,
    string PayloadHash,
    string Status,
    Guid AggregateId,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc);

public sealed record PlatformOutboxMessage(
    Guid Id,
    string AggregateType,
    Guid AggregateId,
    string EventType,
    Guid EventId,
    string PayloadJson,
    string Status,
    int AttemptCount,
    DateTimeOffset? NextAttemptAtUtc,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset? PublishedAtUtc,
    string? LastError);

public sealed record PlatformInboxMessage(
    Guid EventId,
    string EventType,
    DateTimeOffset ProcessedAtUtc);

public interface IPlatformWorkflowStore
{
    Task<PlatformWorkflowOperation?> FindAsync(
        Guid actorUserIdentityId,
        string operation,
        string idempotencyKey,
        CancellationToken cancellationToken = default);

    Task AddAsync(PlatformWorkflowOperation operation, CancellationToken cancellationToken = default);

    Task UpdateAsync(PlatformWorkflowOperation operation, CancellationToken cancellationToken = default);

    Task EnqueueOutboxAsync(PlatformOutboxMessage message, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PlatformOutboxMessage>> ListDispatchableAsync(
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken = default);

    Task UpdateOutboxAsync(PlatformOutboxMessage message, CancellationToken cancellationToken = default);

    Task<bool> InboxContainsAsync(Guid eventId, CancellationToken cancellationToken = default);

    Task AddInboxAsync(PlatformInboxMessage message, CancellationToken cancellationToken = default);

    Task<IReadOnlyList<PersonalUtangMigrationBatch>> ListRecoverableUtangBatchesAsync(
        CancellationToken cancellationToken = default);
}

public interface IUtangMigrationSagaHooks
{
    Task BeforeDestinationCommitAsync(Guid batchId, CancellationToken cancellationToken = default);

    Task AfterDestinationCommitAsync(Guid batchId, CancellationToken cancellationToken = default);

    Task BeforeSourceDispositionAsync(Guid batchId, CancellationToken cancellationToken = default);

    Task AfterPlatformLinkAcceptedAsync(Guid requestId, CancellationToken cancellationToken = default);

    Task AfterDisconnectRevokedAsync(Guid organizationId, CancellationToken cancellationToken = default);
}

public sealed class NullUtangMigrationSagaHooks : IUtangMigrationSagaHooks
{
    public Task BeforeDestinationCommitAsync(Guid batchId, CancellationToken cancellationToken = default) =>
        Task.CompletedTask;

    public Task AfterDestinationCommitAsync(Guid batchId, CancellationToken cancellationToken = default) =>
        Task.CompletedTask;

    public Task BeforeSourceDispositionAsync(Guid batchId, CancellationToken cancellationToken = default) =>
        Task.CompletedTask;

    public Task AfterPlatformLinkAcceptedAsync(Guid requestId, CancellationToken cancellationToken = default) =>
        Task.CompletedTask;

    public Task AfterDisconnectRevokedAsync(Guid organizationId, CancellationToken cancellationToken = default) =>
        Task.CompletedTask;
}

public sealed record UtangMigrationReconciliationItemDto(
    Guid BatchId,
    Guid OwnerUserIdentityId,
    Guid DestinationOrganizationId,
    string Status,
    string? IdempotencyKey,
    decimal FrozenOpeningTotal,
    decimal DestinationOpeningTotal,
    decimal ConservationDifference,
    bool DestinationUniqueKeyPresent);

public sealed record WorkflowDiagnosticDto(
    IReadOnlyList<UtangMigrationReconciliationItemDto> IncompleteUtangBatches,
    int PendingOutboxCount,
    int DeadLetterOutboxCount);

public sealed record AccountDeletionCoordinationDto(
    Guid UserIdentityId,
    string IdentityStatus,
    bool LoginDisabled,
    bool FinanceRetained,
    bool ErasurePerformed,
    string Status);

public interface IAccountLifecycleRecordStore
{
    Task UpsertAsync(
        Guid userIdentityId,
        string status,
        bool financeRetained,
        bool erasurePerformed,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default);

    Task<(string Status, bool FinanceRetained, bool ErasurePerformed)?> GetAsync(
        Guid userIdentityId,
        CancellationToken cancellationToken = default);
}

public static class WorkflowPayloadHasher
{
    public static string Hash(string payload)
    {
        var bytes = System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(payload));
        return Convert.ToHexString(bytes);
    }
}

public sealed record ConsumerSourceDispositionCommand(
    Guid BatchId,
    Guid RelationshipId,
    Guid OwnerUserIdentityId,
    string Disposition,
    Guid DestinationOrganizationId,
    Guid? DestinationCreditCustomerId);

/// <summary>
/// Dual-database source port. Implementations must open only the Consumer database.
/// </summary>
public interface IConsumerUtangMigrationSourceStore
{
    Task ApplyDispositionAsync(
        ConsumerSourceDispositionCommand command,
        CancellationToken cancellationToken = default);

    Task<decimal?> GetConfirmedBalanceAsync(
        Guid relationshipId,
        CancellationToken cancellationToken = default);
}

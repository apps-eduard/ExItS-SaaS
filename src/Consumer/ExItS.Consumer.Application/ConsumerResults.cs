namespace ExItS.Consumer.Application;

public sealed class ConsumerResult
{
    public bool IsSuccess { get; }
    public string? ErrorCode { get; }
    public string? ErrorMessage { get; }
    public int StatusCode { get; }

    private ConsumerResult(bool isSuccess, string? errorCode, string? errorMessage, int statusCode)
    {
        IsSuccess = isSuccess;
        ErrorCode = errorCode;
        ErrorMessage = errorMessage;
        StatusCode = statusCode;
    }

    public static ConsumerResult Success() => new(true, null, null, 200);

    public static ConsumerResult Failure(string errorCode, string message, int statusCode) =>
        new(false, errorCode, message, statusCode);
}

public sealed class ConsumerResult<T>
{
    public bool IsSuccess { get; }
    public T? Value { get; }
    public string? ErrorCode { get; }
    public string? ErrorMessage { get; }
    public int StatusCode { get; }

    private ConsumerResult(bool isSuccess, T? value, string? errorCode, string? errorMessage, int statusCode)
    {
        IsSuccess = isSuccess;
        Value = value;
        ErrorCode = errorCode;
        ErrorMessage = errorMessage;
        StatusCode = statusCode;
    }

    public static ConsumerResult<T> Success(T value, int statusCode = 200) =>
        new(true, value, null, null, statusCode);

    public static ConsumerResult<T> Failure(string errorCode, string message, int statusCode) =>
        new(false, default, errorCode, message, statusCode);
}

public static class ConsumerErrorCodes
{
    public const string SessionInvalid = "consumer.session.invalid";
    public const string AccountScopeDenied = "consumer.account.scope_denied";
    public const string IdentityUnavailable = "consumer.identity.unavailable";
    public const string PersistenceUnavailable = "consumer.persistence.unavailable";
    public const string IdentityRejected = "consumer.identity.rejected";
    public const string NotFound = "consumer.not_found";
    public const string Forbidden = "consumer.forbidden";
    public const string Validation = "consumer.validation";
    public const string Conflict = "consumer.conflict";
    public const string NotesRequired = "platform.personal.utang.notes.required";
    public const string UtangNotLedgerOwner = "platform.personal.utang.not_ledger_owner";
    public const string UtangIdempotencyConflict = "platform.personal.utang.idempotency_conflict";
    public const string UtangPendingBlocksSettlement = "platform.personal.utang.pending_blocks_settlement";
    public const string UtangSettlementStale = "platform.personal.utang.settlement_stale";
    public const string UtangSettlementConflict = "platform.personal.utang.settlement_conflict";
    public const string UtangAlreadyMigrated = "platform.personal.utang.already_migrated";
    public const string ContactEmailConflict = "platform.personal.contact.email_conflict";
    public const string ContactIdentityConflict = "platform.personal.contact.identity_conflict";
    public const string ContactDeleteBlocked = "platform.personal.contact.delete_blocked";
    public const string ConnectionBlocked = "platform.personal.connection.blocked";
    public const string ConnectionConflict = "platform.personal.connection.conflict";
    public const string TodoInvalidTransition = "platform.personal.todo.invalid_transition";
    public const string ReminderRateLimited = "platform.personal.reminder.rate_limited";
    public const string ProfilePhotoInvalid = "platform.personal.profile.photo_invalid";
    public const string InsufficientRewardPoints = "platform.personal.rewards.insufficient_points";
    public const string AdClaimProviderUnavailable = "platform.personal.ads.provider_unavailable";
    public const string EntitlementRequired = "consumer.entitlement.required";
    public const string LifecycleRetained = "consumer.lifecycle.retained";
}

public sealed record ConsumerExternalNotificationDispatch(
    Guid RecipientUserIdentityId,
    string Channel,
    string Title,
    string MinimizedPreview,
    string RelatedType,
    string RelatedId,
    string IdempotencyKey);

public sealed record ConsumerExternalNotificationOutcome(
    bool Sent,
    bool Skipped,
    string? FailureReason = null,
    string? ProviderMessageId = null);

/// <summary>
/// Explicit boundary for external push/email dispatch.
/// At-least-once external dispatch with a durable per-occurrence idempotency key;
/// never claims unverified external exactly-once delivery.
/// </summary>
public interface IConsumerExternalNotificationSink
{
    bool IsProviderConfigured { get; }

    Task<ConsumerExternalNotificationOutcome> SendAsync(
        ConsumerExternalNotificationDispatch dispatch,
        CancellationToken cancellationToken = default);
}

public sealed class DisabledConsumerExternalNotificationSink : IConsumerExternalNotificationSink
{
    public static readonly DisabledConsumerExternalNotificationSink Instance = new();

    public bool IsProviderConfigured => false;

    public Task<ConsumerExternalNotificationOutcome> SendAsync(
        ConsumerExternalNotificationDispatch dispatch,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(new ConsumerExternalNotificationOutcome(
            Sent: false,
            Skipped: true,
            FailureReason: "External push provider is not configured; in-app notification only."));
}

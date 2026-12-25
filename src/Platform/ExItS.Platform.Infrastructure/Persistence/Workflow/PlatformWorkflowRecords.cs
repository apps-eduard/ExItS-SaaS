namespace ExItS.Platform.Infrastructure.Persistence.Workflow;

internal sealed class PlatformWorkflowOperationRecord
{
    public Guid Id { get; set; }
    public Guid ActorUserIdentityId { get; set; }
    public string Operation { get; set; } = string.Empty;
    public string IdempotencyKey { get; set; } = string.Empty;
    public string PayloadHash { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public Guid AggregateId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

internal sealed class PlatformOutboxMessageRecord
{
    public Guid Id { get; set; }
    public string AggregateType { get; set; } = string.Empty;
    public Guid AggregateId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public Guid EventId { get; set; }
    public string PayloadJson { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int AttemptCount { get; set; }
    public DateTimeOffset? NextAttemptAtUtc { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset? PublishedAtUtc { get; set; }
    public string? LastError { get; set; }
}

internal sealed class PlatformInboxMessageRecord
{
    public Guid EventId { get; set; }
    public string EventType { get; set; } = string.Empty;
    public DateTimeOffset ProcessedAtUtc { get; set; }
}

internal sealed class PlatformAccountLifecycleRecord
{
    public Guid UserIdentityId { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool FinanceRetained { get; set; }
    public bool ErasurePerformed { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

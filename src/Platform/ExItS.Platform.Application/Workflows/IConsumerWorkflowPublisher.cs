namespace ExItS.Platform.Application.Workflows;

/// <summary>
/// Complete only after durable receipt. Deliveries are at least once: deduplicate by EventId
/// even when a previous receipt succeeded but Platform crashed before recording the acknowledgement.
/// Reject unsupported events by throwing; they must not be acknowledged.
/// </summary>
public interface IConsumerWorkflowPublisher
{
    Task PublishAsync(PlatformOutboxMessage message, CancellationToken cancellationToken);
}

public enum PlatformDispatchResult
{
    Empty,
    Acked,
    Failed
}

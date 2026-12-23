namespace ExItS.PinoyBusinessPOS.Application.Abstractions;

/// <summary>Server-side idempotency for POS mutations (Application contract).</summary>
public interface IPosIdempotencyService
{
    Task<PosIdempotencyOutcome> ExecuteAsync(
        PosIdempotencyRequest request,
        Func<CancellationToken, Task<PosIdempotencyExecutionResult>> execute,
        CancellationToken ct = default,
        Func<CancellationToken, Task>? beforeFirstTransaction = null);

    Task<PosTransientExecutionOutcome<T>> ExecuteTransientAsync<T>(
        Func<CancellationToken, Task<T>> execute,
        Func<T, bool> shouldCommit,
        CancellationToken ct = default,
        Func<CancellationToken, Task>? beforeFirstTransaction = null,
        Func<CancellationToken, Task<T?>>? reconcileAmbiguousCommit = null);
}

public sealed record PosIdempotencyRequest(
    Guid OrganizationId,
    string ProductCode,
    string OperationType,
    string IdempotencyKey,
    string PayloadHash,
    Guid? OperationId = null,
    bool AllowTransientTransactionRetry = false,
    string? LegacyClientPayloadHash = null,
    string? RawBodyPayloadHash = null);

public sealed record PosIdempotencyExecutionResult(
    string OutcomeCode,
    string? OutcomeBodyJson,
    string? ServerReference);

public sealed record PosIdempotencyOutcome(
    bool IsReplay,
    bool IsConflict,
    string OutcomeCode,
    string? OutcomeBodyJson,
    string? ServerReference,
    int RetryCount = 0);

public sealed record PosTransientExecutionOutcome<T>(
    T Result,
    int RetryCount = 0);

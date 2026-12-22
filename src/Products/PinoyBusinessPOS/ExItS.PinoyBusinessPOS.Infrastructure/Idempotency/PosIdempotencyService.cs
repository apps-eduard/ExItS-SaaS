using System.Data;
using System.Diagnostics;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Domain.Abstractions;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Idempotency;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Npgsql;

namespace ExItS.PinoyBusinessPOS.Infrastructure.Idempotency;

/// <summary>
/// PostgreSQL-backed POS idempotency and whole-transaction <see cref="IsolationLevel.Serializable"/> retry coordinator.
/// Exact replay returns the stored outcome; payload mismatch conflicts; confirmed transient serialization/deadlock
/// exhaustion fails predictably with <see cref="ApplicationErrorCodes.ConcurrencyConflict"/> while ambiguous commit
/// outcomes are reconciled before surfacing any error.
/// </summary>
public sealed class PosIdempotencyService(
    PosDbContext db,
    IClock clock,
    IConfiguration? configuration = null) : IPosIdempotencyService
{
    public const int DefaultMaxTransientRetries = 28;
    public const int DefaultRetryTimeBudgetMs = 3500;
    private const int AmbiguousCommitReconcileTimeoutMs = 2000;

    public async Task<PosIdempotencyOutcome> ExecuteAsync(
        PosIdempotencyRequest request,
        Func<CancellationToken, Task<PosIdempotencyExecutionResult>> execute,
        CancellationToken ct = default,
        Func<CancellationToken, Task>? beforeFirstTransaction = null)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(execute);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.ProductCode);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.OperationType);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.IdempotencyKey);
        ArgumentException.ThrowIfNullOrWhiteSpace(request.PayloadHash);

        var normalizedKey = request.IdempotencyKey.Trim();
        var normalizedProduct = request.ProductCode.Trim();
        var normalizedOpType = request.OperationType.Trim();
        var normalizedHash = request.PayloadHash.Trim().ToLowerInvariant();
        var normalizedLegacyHash = string.IsNullOrWhiteSpace(request.LegacyClientPayloadHash)
            ? null
            : request.LegacyClientPayloadHash.Trim().ToLowerInvariant();

        var normalizedRequest = request with
        {
            ProductCode = normalizedProduct,
            OperationType = normalizedOpType,
            IdempotencyKey = normalizedKey,
            PayloadHash = normalizedHash,
            LegacyClientPayloadHash = normalizedLegacyHash
        };

        // Immutable winner rows never mutate after commit; fast-path replays without opening a write transaction.
        var fastExisting = await TryFindWinnerAsync(normalizedRequest, ct).ConfigureAwait(false);
        if (fastExisting is not null)
        {
            return ToWinnerOutcome(fastExisting, normalizedRequest, retryCount: 0);
        }

        if (beforeFirstTransaction is not null)
        {
            await beforeFirstTransaction(ct).ConfigureAwait(false);
        }

        var maxRetries = ResolveMaxTransientRetries();
        var budgetMs = ResolveRetryTimeBudgetMs();
        var maxAttempts = normalizedRequest.AllowTransientTransactionRetry
            ? maxRetries + 1
            : 1;
        var sw = Stopwatch.StartNew();

        for (var attempt = 0; attempt < maxAttempts; attempt++)
        {
            ct.ThrowIfCancellationRequested();
            db.ChangeTracker.Clear();

            var commitAttempted = false;
            var checkWinnerAfterRollback = false;
            var exhaustedTransient = false;
            int? retryDelayMs = null;
            Exception? deferredException = null;
            PosIdempotencyExecutionResult? committedExecution = null;
            PosIdempotencyOutcome? immediateOutcome = null;

            await using (var tx = await db.Database
                .BeginTransactionAsync(IsolationLevel.Serializable, ct)
                .ConfigureAwait(false))
            {
                try
                {
                    var existing = await db.IdempotencyRecords
                        .SingleOrDefaultAsync(
                            r => r.OrganizationId == normalizedRequest.OrganizationId
                                 && r.ProductCode == normalizedRequest.ProductCode
                                 && r.OperationType == normalizedRequest.OperationType
                                 && r.IdempotencyKey == normalizedRequest.IdempotencyKey,
                            ct)
                        .ConfigureAwait(false);

                    if (existing is not null)
                    {
                        await tx.CommitAsync(ct).ConfigureAwait(false);
                        immediateOutcome = ToWinnerOutcome(existing, normalizedRequest, attempt);
                    }
                    else
                    {
                        var execution = await execute(ct).ConfigureAwait(false);
                        var now = clock.UtcNow;
                        var record = new PosIdempotencyRecord
                        {
                            Id = Guid.NewGuid(),
                            OrganizationId = normalizedRequest.OrganizationId,
                            ProductCode = normalizedRequest.ProductCode,
                            OperationType = normalizedRequest.OperationType,
                            IdempotencyKey = normalizedRequest.IdempotencyKey,
                            PayloadHash = normalizedRequest.PayloadHash,
                            OperationId = normalizedRequest.OperationId,
                            OutcomeCode = execution.OutcomeCode,
                            OutcomeBodyJson = execution.OutcomeBodyJson,
                            ServerReference = execution.ServerReference,
                            CreatedAtUtc = now,
                            CompletedAtUtc = now
                        };

                        db.IdempotencyRecords.Add(record);
                        await db.SaveChangesAsync(ct).ConfigureAwait(false);

                        commitAttempted = true;
                        await tx.CommitAsync(ct).ConfigureAwait(false);
                        committedExecution = execution;
                    }
                }
                catch (Exception ex) when (ex is not OperationCanceledException || commitAttempted)
                {
                    db.ChangeTracker.Clear();
                    if (!commitAttempted)
                    {
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                    }

                    if (commitAttempted && !IsDefiniteServerRollback(ex))
                    {
                        // Outcome is ambiguous until verified against pos.idempotency_records after connection release.
                        deferredException = ex;
                    }
                    else if (IsUniqueViolation(ex))
                    {
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                        checkWinnerAfterRollback = true;
                        deferredException = ex;
                    }
                    else if (IsTransientConcurrencyException(ex, normalizedRequest.AllowTransientTransactionRetry))
                    {
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                        var remainingMs = budgetMs - sw.ElapsedMilliseconds;
                        if (attempt + 1 < maxAttempts && remainingMs > 8 && !ct.IsCancellationRequested)
                        {
                            retryDelayMs = ComputeRetryDelayMs(attempt, remainingMs);
                        }
                        else
                        {
                            checkWinnerAfterRollback = true;
                            exhaustedTransient = true;
                            deferredException = ex;
                        }
                    }
                    else
                    {
                        // A concurrent duplicate request with the same Idempotency-Key may have committed
                        // first, causing this attempt's business logic to see MobileConflict / entity PK conflict.
                        // Check pos.idempotency_records after rollback; if no twin won, rethrow the original error.
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                        checkWinnerAfterRollback = true;
                        deferredException = ex;
                    }
                }
            } // Disposes transaction and immediately returns NpgsqlConnection to pool before reconciliation or backoff sleep.

            if (immediateOutcome is not null)
            {
                return immediateOutcome;
            }

            if (committedExecution is not null)
            {
                return new PosIdempotencyOutcome(
                    IsReplay: false,
                    IsConflict: false,
                    OutcomeCode: committedExecution.OutcomeCode,
                    OutcomeBodyJson: committedExecution.OutcomeBodyJson,
                    ServerReference: committedExecution.ServerReference,
                    RetryCount: attempt);
            }

            if (commitAttempted && deferredException is not null && !checkWinnerAfterRollback)
            {
                // Reconcile ambiguous commit outcome; if DB is unreachable, TryFindWinnerAsync throws and
                // we rethrow the original exception rather than concealing an unknown commit as HTTP 409.
                PosIdempotencyRecord? reconciledWinner;
                try
                {
                    using var reconcileCts = new CancellationTokenSource(AmbiguousCommitReconcileTimeoutMs);
                    reconciledWinner = await TryFindWinnerAsync(normalizedRequest, reconcileCts.Token)
                        .ConfigureAwait(false);
                }
                catch
                {
                    System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(deferredException).Throw();
                    throw;
                }

                if (reconciledWinner is not null)
                {
                    if (PayloadMatches(reconciledWinner.PayloadHash, normalizedRequest)
                        && (normalizedRequest.OperationId is null
                            || reconciledWinner.OperationId == normalizedRequest.OperationId))
                    {
                        return new PosIdempotencyOutcome(
                            IsReplay: false,
                            IsConflict: false,
                            OutcomeCode: reconciledWinner.OutcomeCode,
                            OutcomeBodyJson: reconciledWinner.OutcomeBodyJson,
                            ServerReference: reconciledWinner.ServerReference,
                            RetryCount: attempt);
                    }

                    return ToWinnerOutcome(reconciledWinner, normalizedRequest, attempt);
                }

                System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(deferredException).Throw();
            }

            if (checkWinnerAfterRollback)
            {
                var winner = await TryFindWinnerAsync(normalizedRequest, ct).ConfigureAwait(false);
                if (winner is not null)
                {
                    return ToWinnerOutcome(winner, normalizedRequest, attempt);
                }

                if (exhaustedTransient)
                {
                    throw CreateExhaustedConcurrencyException(attempt);
                }

                if (deferredException is not null)
                {
                    System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(deferredException).Throw();
                }
            }

            if (retryDelayMs is int delay && delay > 0)
            {
                await Task.Delay(delay, ct).ConfigureAwait(false);
            }
        }

        throw CreateExhaustedConcurrencyException(maxRetries);
    }

    public async Task<PosTransientExecutionOutcome<T>> ExecuteTransientAsync<T>(
        Func<CancellationToken, Task<T>> execute,
        Func<T, bool> shouldCommit,
        CancellationToken ct = default,
        Func<CancellationToken, Task>? beforeFirstTransaction = null,
        Func<CancellationToken, Task<T?>>? reconcileAmbiguousCommit = null)
    {
        ArgumentNullException.ThrowIfNull(execute);
        ArgumentNullException.ThrowIfNull(shouldCommit);

        if (beforeFirstTransaction is not null)
        {
            await beforeFirstTransaction(ct).ConfigureAwait(false);
        }

        var maxRetries = ResolveMaxTransientRetries();
        var budgetMs = ResolveRetryTimeBudgetMs();
        var maxAttempts = maxRetries + 1;
        var sw = Stopwatch.StartNew();

        for (var attempt = 0; attempt < maxAttempts; attempt++)
        {
            ct.ThrowIfCancellationRequested();
            db.ChangeTracker.Clear();

            var commitAttempted = false;
            var exhaustedTransient = false;
            int? retryDelayMs = null;
            Exception? ambiguousCommitException = null;
            var completed = false;
            T? executionResult = default;

            await using (var tx = await db.Database
                .BeginTransactionAsync(IsolationLevel.Serializable, ct)
                .ConfigureAwait(false))
            {
                try
                {
                    var result = await execute(ct).ConfigureAwait(false);
                    if (!shouldCommit(result))
                    {
                        db.ChangeTracker.Clear();
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                        executionResult = result;
                        completed = true;
                    }
                    else
                    {
                        await db.SaveChangesAsync(ct).ConfigureAwait(false);
                        commitAttempted = true;
                        await tx.CommitAsync(ct).ConfigureAwait(false);
                        executionResult = result;
                        completed = true;
                    }
                }
                catch (Exception ex) when (ex is not OperationCanceledException || commitAttempted)
                {
                    db.ChangeTracker.Clear();
                    if (!commitAttempted)
                    {
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                    }

                    if (commitAttempted && !IsDefiniteServerRollback(ex))
                    {
                        ambiguousCommitException = ex;
                    }
                    else if (IsTransientConcurrencyException(ex, allowPersistenceConflictRetry: true))
                    {
                        await SafeRollbackAsync(tx).ConfigureAwait(false);
                        var remainingMs = budgetMs - sw.ElapsedMilliseconds;
                        if (attempt + 1 < maxAttempts && remainingMs > 8 && !ct.IsCancellationRequested)
                        {
                            retryDelayMs = ComputeRetryDelayMs(attempt, remainingMs);
                        }
                        else
                        {
                            exhaustedTransient = true;
                        }
                    }
                    else
                    {
                        throw;
                    }
                }
            } // Connection returned to pool before reconciliation or backoff sleep.

            if (completed)
            {
                return new PosTransientExecutionOutcome<T>(executionResult!, attempt);
            }

            if (ambiguousCommitException is not null)
            {
                if (reconcileAmbiguousCommit is not null)
                {
                    T? reconciled;
                    try
                    {
                        using var reconcileCts = new CancellationTokenSource(AmbiguousCommitReconcileTimeoutMs);
                        reconciled = await reconcileAmbiguousCommit(reconcileCts.Token).ConfigureAwait(false);
                    }
                    catch
                    {
                        System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(ambiguousCommitException).Throw();
                        throw;
                    }

                    if (reconciled is not null)
                    {
                        return new PosTransientExecutionOutcome<T>(reconciled, attempt);
                    }
                }

                System.Runtime.ExceptionServices.ExceptionDispatchInfo.Capture(ambiguousCommitException).Throw();
            }

            if (exhaustedTransient)
            {
                throw CreateExhaustedConcurrencyException(attempt);
            }

            if (retryDelayMs is int delay && delay > 0)
            {
                await Task.Delay(delay, ct).ConfigureAwait(false);
            }
        }

        throw CreateExhaustedConcurrencyException(maxRetries);
    }

    private int ResolveMaxTransientRetries()
    {
        if (int.TryParse(configuration?["PosConcurrency:MaxTransientRetries"], out var configured)
            && configured is >= 0 and <= 100)
        {
            return configured;
        }

        return DefaultMaxTransientRetries;
    }

    private int ResolveRetryTimeBudgetMs()
    {
        if (int.TryParse(configuration?["PosConcurrency:RetryTimeBudgetMs"], out var configured)
            && configured is >= 50 and <= 30000)
        {
            return configured;
        }

        return DefaultRetryTimeBudgetMs;
    }

    private static PersistenceConflictException CreateExhaustedConcurrencyException(int retryCount) =>
        new(
            ApplicationErrorCodes.ConcurrencyConflict,
            "Concurrent checkout or stock update conflicted under high load. Please retry.",
            retryCount);

    private static async Task SafeRollbackAsync(Microsoft.EntityFrameworkCore.Storage.IDbContextTransaction tx)
    {
        try
        {
            await tx.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
        }
        catch
        {
            // Transaction may already be rolled back by PostgreSQL.
        }
    }

    private Task<PosIdempotencyRecord?> TryFindWinnerAsync(
        PosIdempotencyRequest request,
        CancellationToken ct) =>
        db.IdempotencyRecords
            .AsNoTracking()
            .SingleOrDefaultAsync(
                r => r.OrganizationId == request.OrganizationId
                     && r.ProductCode == request.ProductCode
                     && r.OperationType == request.OperationType
                     && r.IdempotencyKey == request.IdempotencyKey,
                ct);

    private static PosIdempotencyOutcome ToWinnerOutcome(
        PosIdempotencyRecord winner,
        PosIdempotencyRequest request,
        int retryCount)
    {
        if (!PayloadMatches(winner.PayloadHash, request))
        {
            return new PosIdempotencyOutcome(
                IsReplay: false,
                IsConflict: true,
                OutcomeCode: "conflict_payload_mismatch",
                OutcomeBodyJson: null,
                ServerReference: winner.ServerReference,
                RetryCount: retryCount);
        }

        return new PosIdempotencyOutcome(
            IsReplay: true,
            IsConflict: false,
            OutcomeCode: winner.OutcomeCode,
            OutcomeBodyJson: winner.OutcomeBodyJson,
            ServerReference: winner.ServerReference,
            RetryCount: retryCount);
    }

    internal static bool PayloadMatches(string storedHash, PosIdempotencyRequest request)
    {
        if (string.Equals(storedHash, request.PayloadHash, StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        // Backward-compatible verification for pre-M3.1 rows stored with raw 64-hex client hash.
        if (!storedHash.StartsWith("v2:", StringComparison.OrdinalIgnoreCase)
            && !string.IsNullOrWhiteSpace(request.LegacyClientPayloadHash))
        {
            return string.Equals(storedHash, request.LegacyClientPayloadHash, StringComparison.OrdinalIgnoreCase);
        }

        return false;
    }

    internal static int ComputeRetryDelayMs(int attempt, long remainingBudgetMs)
    {
        var (minMs, maxMs) = attempt switch
        {
            <= 2 => (3, 14),
            <= 7 => (10, 45),
            <= 15 => (20, 95),
            _ => (35, 140)
        };

        var sampled = Random.Shared.Next(minMs, maxMs + 1);
        var cap = (int)Math.Max(1, Math.Min(150, remainingBudgetMs - 5));
        return Math.Min(sampled, cap);
    }

    internal static bool IsTransientConcurrencyException(Exception ex, bool allowPersistenceConflictRetry)
    {
        if (ex is DbUpdateConcurrencyException)
        {
            return true;
        }

        if (allowPersistenceConflictRetry
            && ex is PersistenceConflictException pce
            && (pce.ErrorCode == ApplicationErrorCodes.ConcurrencyConflict
                || pce.ErrorCode == ApplicationErrorCodes.InventoryConcurrencyConflict
                || pce.ErrorCode == ApplicationErrorCodes.SaleNumberConflict))
        {
            return true;
        }

        return TryGetSqlState(ex) is PostgresErrorCodes.SerializationFailure or PostgresErrorCodes.DeadlockDetected;
    }

    internal static bool IsUniqueViolation(Exception ex) =>
        TryGetSqlState(ex) == PostgresErrorCodes.UniqueViolation;

    internal static bool IsDefiniteServerRollback(Exception ex) =>
        ex is DbUpdateConcurrencyException
        || TryGetSqlState(ex) is PostgresErrorCodes.SerializationFailure
            or PostgresErrorCodes.DeadlockDetected
            or PostgresErrorCodes.UniqueViolation
            or PostgresErrorCodes.ForeignKeyViolation
            or PostgresErrorCodes.CheckViolation
            or PostgresErrorCodes.TransactionIntegrityConstraintViolation;

    private static string? TryGetSqlState(Exception? ex)
    {
        for (var cur = ex; cur is not null; cur = cur.InnerException)
        {
            if (cur is PostgresException pg)
            {
                return pg.SqlState;
            }
        }

        return null;
    }
}

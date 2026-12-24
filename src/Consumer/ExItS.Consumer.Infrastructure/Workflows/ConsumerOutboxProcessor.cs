using System.Diagnostics;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Workflows;

/// <summary>
/// At-least-once delivery. The publisher must obtain a durable remote receipt before returning.
/// </summary>
public sealed class ConsumerOutboxProcessor(ConsumerDbContext db, IConsumerEventPublisher? publisher = null)
{
    public const int MaxAttempts = 8;
    private const int BatchSize = 50;
    private static readonly TimeSpan Lease = TimeSpan.FromMinutes(1);

    public async Task EnqueueAsync(
        string aggregateType,
        Guid aggregateId,
        string eventType,
        string payloadJson,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default)
    {
        db.Set<ConsumerOutboxMessageRecord>().Add(new ConsumerOutboxMessageRecord
        {
            Id = Guid.NewGuid(),
            AggregateType = aggregateType,
            AggregateId = aggregateId,
            EventType = eventType,
            EventId = Guid.NewGuid(),
            PayloadJson = payloadJson,
            Status = "Pending",
            AttemptCount = 0,
            NextAttemptAtUtc = utcNow,
            CreatedAtUtc = utcNow
        });
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    public async Task<int> DispatchAsync(DateTimeOffset utcNow, CancellationToken cancellationToken = default)
    {
        if (db.Database.CurrentTransaction is not null || System.Transactions.Transaction.Current is not null)
        {
            throw new InvalidOperationException("Dispatch requires an independent, committed Consumer outbox.");
        }

        var started = Stopwatch.GetTimestamp();
        var processed = 0;
        for (var i = 0; i < BatchSize; i++)
        {
            var row = await ClaimAsync(utcNow, utcNow + Stopwatch.GetElapsedTime(started) + Lease, cancellationToken);
            if (row is null)
            {
                break;
            }
            if (row.Status == "DeadLetter")
            {
                continue; // The last allowed attempt crashed and its lease expired.
            }

            string? error = null;
            if (row.EventType != "UtangSourceDispositionApplied")
            {
                error = "Unsupported Consumer event.";
            }
            else if (publisher is null)
            {
                error = "Consumer event publisher is not configured.";
            }
            else
            {
                try
                {
                    using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
                    timeout.CancelAfter(Lease);
                    await publisher.PublishAsync(
                        new ConsumerWorkflowEvent(row.EventId, row.EventType, row.AggregateId, row.PayloadJson),
                        timeout.Token);
                }
                catch (Exception) when (!cancellationToken.IsCancellationRequested)
                {
                    // Transport exceptions can contain credentials or financial data.
                    error = "Consumer event publication failed.";
                }
            }

            cancellationToken.ThrowIfCancellationRequested();
            var completedAt = utcNow + Stopwatch.GetElapsedTime(started);
            var status = error is null ? "Acked" : row.AttemptCount >= MaxAttempts ? "DeadLetter" : "Pending";
            DateTimeOffset? retry = status == "Pending" ? completedAt.AddSeconds(1 << row.AttemptCount) : null;
            DateTimeOffset? published = error is null ? completedAt : null;
            // A late publisher cannot overwrite a newer lease or its outcome.
            var updated = await db.Database.ExecuteSqlInterpolatedAsync($"""
                UPDATE consumer.outbox_messages
                SET status = {status}, next_attempt_at_utc = {retry}, published_at_utc = {published}, last_error = {error}
                WHERE id = {row.Id} AND status = 'Publishing' AND attempt_count = {row.AttemptCount}
                """, cancellationToken);
            if (error is null)
            {
                processed += updated;
            }
        }

        return processed;
    }

    // A single autocommitted statement: attempt_count fences the owner, and next_attempt_at_utc
    // is the lease deadline while Publishing. Never hold a database lock across transport I/O.
    private async Task<ConsumerOutboxMessageRecord?> ClaimAsync(
        DateTimeOffset cutoff, DateTimeOffset leaseUntil, CancellationToken cancellationToken)
    {
        var claimed = await db.OutboxMessages.FromSql($"""
            WITH due AS (
                SELECT id FROM consumer.outbox_messages
                WHERE status IN ('Pending', 'Publishing')
                  AND (next_attempt_at_utc IS NULL OR next_attempt_at_utc <= {cutoff})
                ORDER BY created_at_utc, id
                LIMIT 1 FOR UPDATE SKIP LOCKED
            )
            UPDATE consumer.outbox_messages AS m
            SET status = CASE WHEN attempt_count >= {MaxAttempts} THEN 'DeadLetter' ELSE 'Publishing' END,
                next_attempt_at_utc = CASE WHEN attempt_count < {MaxAttempts} THEN {leaseUntil} END,
                last_error = CASE WHEN attempt_count >= {MaxAttempts} THEN 'Final delivery lease expired.' END,
                attempt_count = LEAST(attempt_count + 1, {MaxAttempts})
            FROM due WHERE m.id = due.id
            RETURNING m.*
            """).AsNoTracking().ToListAsync(cancellationToken);
        return claimed.SingleOrDefault();
    }
}

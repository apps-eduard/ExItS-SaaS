using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Workflows;

/// <summary>
/// Consumer-local outbox dispatcher. Duplicate event ids are ignored through the inbox unique key.
/// </summary>
public sealed class ConsumerOutboxProcessor(ConsumerDbContext db)
{
    public const int MaxAttempts = 8;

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
        var pending = await db.Set<ConsumerOutboxMessageRecord>()
            .Where(x => x.Status == "Pending" && (x.NextAttemptAtUtc == null || x.NextAttemptAtUtc <= utcNow))
            .OrderBy(x => x.CreatedAtUtc)
            .Take(50)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var processed = 0;
        foreach (var message in pending)
        {
            var already = await db.Set<ConsumerInboxMessageRecord>()
                .AnyAsync(x => x.EventId == message.EventId, cancellationToken)
                .ConfigureAwait(false);
            if (!already)
            {
                db.Set<ConsumerInboxMessageRecord>().Add(new ConsumerInboxMessageRecord
                {
                    EventId = message.EventId,
                    EventType = message.EventType,
                    ProcessedAtUtc = utcNow
                });
            }

            message.Status = "Acked";
            message.AttemptCount += 1;
            message.PublishedAtUtc = utcNow;
            processed++;
        }

        if (pending.Count > 0)
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return processed;
    }
}

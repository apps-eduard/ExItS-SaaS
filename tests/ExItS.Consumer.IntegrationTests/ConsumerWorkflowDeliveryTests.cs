using System.Text.Json;
using ExItS.Consumer.Infrastructure.Persistence;
using ExItS.Consumer.Infrastructure.Workflows;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ExItS.Consumer.IntegrationTests;

public sealed class ConsumerWorkflowDeliveryTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder()
        .WithImage("postgres:18")
        .WithDatabase("exits_consumer_delivery")
        .Build();

    private static readonly DateTimeOffset Now = new(2026, 12, 24, 0, 0, 0, TimeSpan.Zero);

    private ConsumerDbContext Open() => new(ConsumerPersistence.CreateOptions(_postgres.GetConnectionString()));

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();
        await using var db = Open();
        await db.Database.MigrateAsync();
    }

    public Task DisposeAsync() => _postgres.DisposeAsync().AsTask();

    [Fact]
    public async Task Unsupported_event_is_not_silently_acked_or_copied_to_local_inbox()
    {
        await using var db = Open();
        var processor = new ConsumerOutboxProcessor(db);
        await processor.EnqueueAsync("Unknown", Guid.NewGuid(), "Unsupported", "{}", Now);
        var processed = await processor.DispatchAsync(Now);

        var row = await db.OutboxMessages.AsNoTracking().SingleAsync();
        Assert.Equal((0, "Pending", 0), (processed, row.Status, await db.InboxMessages.CountAsync()));
        Assert.Null(row.PublishedAtUtc);
        Assert.Equal(1, row.AttemptCount);
        Assert.True(row.NextAttemptAtUtc > Now);
    }

    [Fact]
    public async Task Optional_registration_delivers_only_to_configured_publisher_and_isolates_bad_rows()
    {
        await using var db = Open();
        var unconfigured = new ConsumerOutboxProcessor(db);
        var batchId = Guid.NewGuid();
        await EnqueueAsync(unconfigured, batchId, Now);
        Assert.Equal(0, await unconfigured.DispatchAsync(Now));
        var pending = await db.OutboxMessages.AsNoTracking().SingleAsync();
        Assert.Equal("Pending", pending.Status);
        Assert.NotNull(pending.NextAttemptAtUtc);

        var due = pending.NextAttemptAtUtc.Value;
        var broken = Guid.NewGuid();
        await EnqueueAsync(unconfigured, broken, Now.AddMinutes(-2));
        await unconfigured.EnqueueAsync("Unknown", Guid.NewGuid(), "Unsupported", "{}", Now.AddMinutes(-1));
        var calls = new List<ConsumerWorkflowEvent>();
        var services = new ServiceCollection();
        services.AddDbContext<ConsumerDbContext>(o => ConsumerPersistence.Configure(o, _postgres.GetConnectionString()));
        services.AddConsumerWorkflowDelivery();
        services.AddSingleton<IConsumerEventPublisher>(new Publisher((message, _) =>
        {
            calls.Add(message);
            return message.AggregateId == broken
                ? throw new IOException("Sensitive transport details")
                : Task.CompletedTask;
        }));
        await using var provider = services.BuildServiceProvider(validateScopes: true);
        await using var scope = provider.CreateAsyncScope();
        _ = scope.ServiceProvider.GetRequiredService<ConsumerWorkflowReceiver>();
        var dispatcher = scope.ServiceProvider.GetRequiredService<ConsumerOutboxProcessor>();
        Assert.Equal(1, await dispatcher.DispatchAsync(due));
        Assert.Equal(0, await dispatcher.DispatchAsync(due));
        Assert.Equal(2, calls.Count);
        Assert.Equal(broken, calls[0].AggregateId);
        Assert.Equal(new ConsumerWorkflowEvent(pending.EventId, pending.EventType, batchId, pending.PayloadJson), calls[1]);
        var rows = await db.OutboxMessages.AsNoTracking().ToListAsync();
        Assert.Equal(2, rows.Count(x => x.Status == "Pending"));
        Assert.All(rows, x => Assert.DoesNotContain("Sensitive", x.LastError ?? ""));
        Assert.Equal(2, Assert.Single(rows, x => x.Status == "Acked").AttemptCount);
        Assert.Empty(await db.InboxMessages.ToListAsync());
    }

    [Fact]
    public async Task Repeated_failure_backs_off_and_dead_letters_at_the_exact_attempt_limit()
    {
        await using var db = Open();
        var calls = 0;
        var processor = new ConsumerOutboxProcessor(db, new Publisher((_, _) =>
        {
            calls++;
            throw new IOException();
        }));
        await EnqueueAsync(processor, Guid.NewGuid(), Now);
        var due = Now;
        for (var attempt = 1; attempt <= ConsumerOutboxProcessor.MaxAttempts; attempt++)
        {
            Assert.Equal(0, await processor.DispatchAsync(due));
            var row = await db.OutboxMessages.AsNoTracking().SingleAsync();
            Assert.Equal(attempt, row.AttemptCount);
            Assert.Null(row.PublishedAtUtc);
            Assert.NotNull(row.LastError);
            if (attempt == ConsumerOutboxProcessor.MaxAttempts)
            {
                Assert.Equal("DeadLetter", row.Status);
                Assert.Null(row.NextAttemptAtUtc);
                break;
            }
            Assert.Equal("Pending", row.Status);
            Assert.True(row.NextAttemptAtUtc >= due.AddSeconds(1 << attempt));
            due = row.NextAttemptAtUtc.Value;
            Assert.Equal(0, await processor.DispatchAsync(due.AddMilliseconds(-1)));
            Assert.Equal(attempt, calls);
        }
        Assert.Equal(0, await processor.DispatchAsync(Now.AddYears(1)));
        Assert.Equal(ConsumerOutboxProcessor.MaxAttempts, calls);
    }

    [Fact]
    public async Task Concurrent_workers_skip_locked_rows_and_do_not_republish_an_active_claim()
    {
        await using var first = Open();
        await using var second = Open();
        await using var locker = Open();
        var locked = Guid.NewGuid();
        var leased = Guid.NewGuid();
        var other = Guid.NewGuid();
        var entered = new TaskCompletionSource<ConsumerWorkflowEvent>(TaskCreationOptions.RunContinuationsAsynchronously);
        var release = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var slow = new ConsumerOutboxProcessor(first, new Publisher((message, token) =>
        {
            entered.SetResult(message);
            return release.Task.WaitAsync(token);
        }));
        await EnqueueAsync(slow, locked, Now.AddMinutes(-2));
        await EnqueueAsync(slow, leased, Now.AddMinutes(-1));
        await EnqueueAsync(slow, other, Now);
        await using var tx = await locker.Database.BeginTransactionAsync();
        await locker.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT id FROM consumer.outbox_messages WHERE aggregate_id = {locked} FOR UPDATE");
        var inFlight = slow.DispatchAsync(Now);
        var seen = new List<Guid>();
        var fast = new ConsumerOutboxProcessor(second, new Publisher((message, _) =>
        {
            seen.Add(message.AggregateId);
            return Task.CompletedTask;
        }));
        try
        {
            Assert.Equal(leased, (await entered.Task.WaitAsync(TimeSpan.FromSeconds(10))).AggregateId);
            Assert.Equal(1, await fast.DispatchAsync(Now));
            Assert.Equal(other, Assert.Single(seen));
            Assert.Equal("Publishing", (await second.OutboxMessages.AsNoTracking()
                .SingleAsync(x => x.AggregateId == leased)).Status);
        }
        finally
        {
            release.TrySetResult();
        }
        Assert.Equal(1, await inFlight);
        await tx.RollbackAsync();
        Assert.Equal(1, await fast.DispatchAsync(Now));
        Assert.Equal(locked, seen[1]);
        Assert.Equal(3, await second.OutboxMessages.CountAsync(x => x.Status == "Acked" && x.AttemptCount == 1));
    }

    [Fact]
    public async Task Crash_after_remote_receipt_reuses_event_id_and_exhausted_expired_claim_is_not_republished()
    {
        await using var first = Open();
        await using var next = Open();
        using var stop = new CancellationTokenSource();
        var receipts = new HashSet<Guid>();
        var calls = 0;
        var transport = new Publisher((message, _) =>
        {
            calls++;
            if (receipts.Add(message.EventId))
            {
                stop.Cancel(); // Process lost before local acknowledgement.
            }
            return Task.CompletedTask;
        });
        var worker = new ConsumerOutboxProcessor(first, transport);
        await EnqueueAsync(worker, Guid.NewGuid(), Now);
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => worker.DispatchAsync(Now, stop.Token));
        var abandoned = await next.OutboxMessages.AsNoTracking().SingleAsync();
        Assert.Equal("Publishing", abandoned.Status);
        Assert.NotNull(abandoned.NextAttemptAtUtc);
        var recovery = new ConsumerOutboxProcessor(next, transport);
        Assert.Equal(0, await recovery.DispatchAsync(Now));
        Assert.Equal(1, await recovery.DispatchAsync(abandoned.NextAttemptAtUtc.Value));
        Assert.Equal(abandoned.EventId, Assert.Single(receipts));
        Assert.Equal(2, calls);
        Assert.Equal(2, (await next.OutboxMessages.AsNoTracking().SingleAsync()).AttemptCount);

        await EnqueueAsync(recovery, Guid.NewGuid(), Now);
        await next.Database.ExecuteSqlInterpolatedAsync($"""
            UPDATE consumer.outbox_messages SET status = 'Publishing', attempt_count = {ConsumerOutboxProcessor.MaxAttempts}
            WHERE status = 'Pending'
            """);
        Assert.Equal(0, await recovery.DispatchAsync(Now));
        Assert.Equal(2, calls);
        Assert.Equal(1, await next.OutboxMessages.CountAsync(x => x.Status == "DeadLetter"));
    }

    [Fact]
    public async Task Expired_worker_cannot_overwrite_recovered_acknowledgement()
    {
        await using var first = Open();
        await using var next = Open();
        var entered = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var release = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var worker = new ConsumerOutboxProcessor(first, new Publisher(async (_, token) =>
        {
            entered.SetResult();
            await release.Task.WaitAsync(token);
            throw new IOException();
        }));
        await EnqueueAsync(worker, Guid.NewGuid(), Now);
        var late = worker.DispatchAsync(Now);
        try
        {
            await entered.Task.WaitAsync(TimeSpan.FromSeconds(10));
            var recovery = new ConsumerOutboxProcessor(next, new Publisher((_, _) => Task.CompletedTask));
            Assert.Equal(1, await recovery.DispatchAsync(Now.AddMinutes(2)));
        }
        finally
        {
            release.TrySetResult();
        }
        Assert.Equal(0, await late);
        var final = await next.OutboxMessages.AsNoTracking().SingleAsync();
        Assert.Equal("Acked", final.Status);
        Assert.Equal(2, final.AttemptCount);
        Assert.Null(final.LastError);
    }

    [Fact]
    public async Task Concurrent_replays_create_one_notification_per_link_event_and_do_not_reblock_after_unblock()
    {
        await using var first = Open();
        await using var second = Open();
        var a = new ConsumerWorkflowReceiver(first);
        var b = new ConsumerWorkflowReceiver(second);
        var user = Guid.NewGuid();
        var organizationId = Guid.NewGuid();
        var accepted = new ConsumerWorkflowEvent(Guid.NewGuid(), "CustomerLinkAccepted", Guid.NewGuid(),
            JsonSerializer.Serialize(new { organizationId, businessCustomerId = Guid.NewGuid(), userIdentityId = user }));
        var revoked = new ConsumerWorkflowEvent(Guid.NewGuid(), "CustomerLinkRevoked", organizationId,
            JsonSerializer.Serialize(new { organizationId, personalUserIdentityId = user }));
        var block = revoked with { EventId = Guid.NewGuid(), EventType = "OrganizationDisconnectBlockRequested" };
        foreach (var message in new[] { accepted, revoked, block })
        {
            await Task.WhenAll(a.ReceiveAsync(message), b.ReceiveAsync(message));
            await a.ReceiveAsync(message);
        }
        var notifications = await first.PersonalInAppNotifications.AsNoTracking().ToListAsync();
        Assert.Equal(2, notifications.Count);
        Assert.All(notifications, n => Assert.Equal(user, n.RecipientUserIdentityId));
        Assert.Contains(notifications, n => n.RelatedType == accepted.EventType && n.RelatedId == accepted.AggregateId.ToString("D"));
        Assert.Contains(notifications, n => n.RelatedType == revoked.EventType && n.RelatedId == organizationId.ToString("D"));
        var existing = await first.PersonalOrganizationConnectionBlocks.SingleAsync();
        Assert.Equal((user, organizationId, "Active"), (existing.PersonalUserIdentityId, existing.OrganizationId, existing.Status));
        existing.Status = "Unblocked";
        existing.UnblockedAtUtc = DateTimeOffset.UtcNow;
        await first.SaveChangesAsync();
        await b.ReceiveAsync(block);
        Assert.Equal("Unblocked", (await second.PersonalOrganizationConnectionBlocks.AsNoTracking().SingleAsync()).Status);
        await b.ReceiveAsync(block with { EventId = Guid.NewGuid() });
        var active = await second.PersonalOrganizationConnectionBlocks.AsNoTracking().SingleAsync();
        Assert.Equal(existing.Id, active.Id);
        Assert.Equal("Active", active.Status);
        Assert.Null(active.UnblockedAtUtc);
        Assert.Equal(4, await first.InboxMessages.CountAsync());
        await Assert.ThrowsAsync<InvalidOperationException>(() => a.ReceiveAsync(block with { EventId = revoked.EventId }));
    }

    [Fact]
    public async Task Notification_constraint_failure_rolls_back_receipt_and_allows_redelivery()
    {
        await using var db = Open();
        var receiver = new ConsumerWorkflowReceiver(db);
        var organizationId = Guid.NewGuid();
        var message = new ConsumerWorkflowEvent(Guid.NewGuid(), "CustomerLinkRevoked", organizationId,
            JsonSerializer.Serialize(new { organizationId, personalUserIdentityId = Guid.NewGuid() }));
        var collision = new PersonalInAppNotificationRecord
        {
            Id = message.EventId, RecipientUserIdentityId = Guid.NewGuid(), CreatedAtUtc = Now,
            Title = "Existing", Preview = "Unrelated", RelatedType = "Other"
        };
        db.PersonalInAppNotifications.Add(collision);
        await db.SaveChangesAsync();
        var failure = await Assert.ThrowsAsync<PostgresException>(() => receiver.ReceiveAsync(message));
        Assert.Equal("23505", failure.SqlState);
        Assert.False(await db.InboxMessages.AnyAsync());
        db.PersonalInAppNotifications.Remove(collision);
        await db.SaveChangesAsync();
        await receiver.ReceiveAsync(message);
        Assert.Equal(message.EventId, (await db.InboxMessages.SingleAsync()).EventId);
        Assert.Equal(message.EventType, (await db.PersonalInAppNotifications.SingleAsync()).RelatedType);
    }

    [Fact]
    public async Task Retention_and_milestones_are_validated_receipts_only_and_never_mutate_finance()
    {
        await using var db = Open();
        var receiver = new ConsumerWorkflowReceiver(db);
        var userIdentityId = Guid.NewGuid();
        var batchId = Guid.NewGuid();
        var organizationId = Guid.NewGuid();
        db.PersonalDebtRelationships.Add(new PersonalDebtRelationshipRecord
        {
            Id = Guid.NewGuid(), LedgerOwnerUserIdentityId = userIdentityId, CreditorUserIdentityId = userIdentityId,
            DebtorUserIdentityId = Guid.NewGuid(), CurrentBalance = 750.1234m, CreatedAtUtc = Now, UpdatedAtUtc = Now,
            Status = "Active", AggregateVersion = 1
        });
        await db.SaveChangesAsync();
        var retained = new ConsumerWorkflowEvent(Guid.NewGuid(), "AccountDeletionCoordinated", userIdentityId,
            JsonSerializer.Serialize(new { userIdentityId, financeRetained = true, erasurePerformed = false }));
        await receiver.ReceiveAsync(retained);
        await receiver.ReceiveAsync(retained);
        foreach (var kind in new[] { "UtangDestinationRequested", "UtangDestinationCommitted",
                     "UtangSourceDispositionRequested", "UtangMigrationExecuted" })
        {
            var receipt = new ConsumerWorkflowEvent(Guid.NewGuid(), kind, batchId,
                JsonSerializer.Serialize(new { batchId, organizationId }));
            await receiver.ReceiveAsync(receipt);
            await receiver.ReceiveAsync(receipt);
            await Assert.ThrowsAsync<InvalidOperationException>(() => receiver.ReceiveAsync(
                receipt with { EventId = Guid.NewGuid(), AggregateId = Guid.NewGuid() }));
            await Assert.ThrowsAsync<InvalidOperationException>(() => receiver.ReceiveAsync(
                receipt with { EventId = Guid.NewGuid(), PayloadJson = JsonSerializer.Serialize(new { batchId }) }));
        }
        await Assert.ThrowsAsync<InvalidOperationException>(() => receiver.ReceiveAsync(retained with
        {
            EventId = Guid.NewGuid(),
            PayloadJson = JsonSerializer.Serialize(new { userIdentityId, financeRetained = true, erasurePerformed = true })
        }));
        await Assert.ThrowsAsync<InvalidOperationException>(() => receiver.ReceiveAsync(
            retained with { EventId = Guid.NewGuid(), EventType = "Unknown" }));
        Assert.Equal(5, await db.InboxMessages.CountAsync());
        Assert.False(await db.PersonalInAppNotifications.AnyAsync());
        var debt = await db.PersonalDebtRelationships.AsNoTracking().SingleAsync();
        Assert.Equal(("Active", 750.1234m, 1), (debt.Status, debt.CurrentBalance, debt.AggregateVersion));
        Assert.Null(debt.MigrationBatchId);
        Assert.False(await db.OutboxMessages.AnyAsync());
    }

    private static Task EnqueueAsync(ConsumerOutboxProcessor processor, Guid batchId, DateTimeOffset now) =>
        processor.EnqueueAsync("PersonalUtangMigrationBatch", batchId, "UtangSourceDispositionApplied",
            JsonSerializer.Serialize(new { batchId, organizationId = Guid.NewGuid() }), now);

    private sealed class Publisher(Func<ConsumerWorkflowEvent, CancellationToken, Task> publish) : IConsumerEventPublisher
    {
        public Task PublishAsync(ConsumerWorkflowEvent message, CancellationToken cancellationToken) =>
            publish(message, cancellationToken);
    }
}

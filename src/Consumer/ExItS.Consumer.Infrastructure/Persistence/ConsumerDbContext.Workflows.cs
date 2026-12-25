using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Persistence;

public sealed partial class ConsumerDbContext
{
    internal DbSet<ConsumerOutboxMessageRecord> OutboxMessages => Set<ConsumerOutboxMessageRecord>();
    internal DbSet<ConsumerInboxMessageRecord> InboxMessages => Set<ConsumerInboxMessageRecord>();

    private static void ConfigureWorkflows(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ConsumerOutboxMessageRecord>(entity =>
        {
            entity.ToTable("outbox_messages");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.AggregateType).HasColumnName("aggregate_type").HasMaxLength(64).IsRequired();
            entity.Property(e => e.AggregateId).HasColumnName("aggregate_id");
            entity.Property(e => e.EventType).HasColumnName("event_type").HasMaxLength(64).IsRequired();
            entity.Property(e => e.EventId).HasColumnName("event_id");
            entity.Property(e => e.PayloadJson).HasColumnName("payload_json").IsRequired();
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(16).IsRequired();
            entity.Property(e => e.AttemptCount).HasColumnName("attempt_count");
            entity.Property(e => e.NextAttemptAtUtc).HasColumnName("next_attempt_at_utc");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.PublishedAtUtc).HasColumnName("published_at_utc");
            entity.Property(e => e.LastError).HasColumnName("last_error").HasMaxLength(512);
            entity.HasIndex(e => new { e.AggregateType, e.AggregateId, e.EventType, e.EventId })
                .IsUnique()
                .HasDatabaseName("ux_consumer_outbox_messages_aggregate_event");
            entity.HasIndex(e => new { e.Status, e.NextAttemptAtUtc })
                .HasDatabaseName("ix_consumer_outbox_messages_dispatch");
        });

        modelBuilder.Entity<ConsumerInboxMessageRecord>(entity =>
        {
            entity.ToTable("inbox_messages");
            entity.HasKey(e => e.EventId);
            entity.Property(e => e.EventId).HasColumnName("event_id");
            entity.Property(e => e.EventType).HasColumnName("event_type").HasMaxLength(64).IsRequired();
            entity.Property(e => e.ProcessedAtUtc).HasColumnName("processed_at_utc");
        });
    }
}

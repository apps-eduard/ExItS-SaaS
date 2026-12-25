using System.Runtime.ExceptionServices;
using System.Text.Json;
using ExItS.Consumer.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ExItS.Consumer.Infrastructure.Workflows;

/// <summary>
/// Receives trusted Platform events only. The transport is responsible for authenticating
/// the producer; this is not a user-facing command or a source-disposition authorization.
/// </summary>
public sealed class ConsumerWorkflowReceiver(ConsumerDbContext db)
{
    public async Task ReceiveAsync(ConsumerWorkflowEvent message, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(message);
        if (message.EventId == Guid.Empty || message.AggregateId == Guid.Empty)
        {
            throw new InvalidOperationException("Consumer workflow event and aggregate ids are required.");
        }

        using var payload = JsonDocument.Parse(message.PayloadJson);
        var recipient = Validate(message, payload.RootElement);
        var now = DateTimeOffset.UtcNow;
        db.ChangeTracker.Clear();
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        var eventKey = message.EventId.ToString("D");
        await db.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT pg_advisory_xact_lock(hashtextextended({eventKey}, 743))",
            cancellationToken);

        var existingInbox = await db.InboxMessages
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.EventId == message.EventId, cancellationToken);
        if (existingInbox is not null)
        {
            if (!string.Equals(existingInbox.EventType, message.EventType, StringComparison.Ordinal))
            {
                throw new InvalidOperationException("Consumer event id already used for another event type.");
            }

            await transaction.CommitAsync(cancellationToken);
            return;
        }

        try
        {
            db.InboxMessages.Add(new ConsumerInboxMessageRecord
            {
                EventId = message.EventId,
                EventType = message.EventType,
                ProcessedAtUtc = now
            });

            if (message.EventType == "OrganizationDisconnectBlockRequested")
            {
                var blockKey = $"{recipient!.Value:D}:{message.AggregateId:D}";
                await db.Database.ExecuteSqlInterpolatedAsync(
                    $"SELECT pg_advisory_xact_lock(hashtextextended({blockKey}, 744))",
                    cancellationToken);
                var existingBlock = await db.PersonalOrganizationConnectionBlocks
                    .FirstOrDefaultAsync(
                        x => x.PersonalUserIdentityId == recipient.Value && x.OrganizationId == message.AggregateId,
                        cancellationToken);
                if (existingBlock is null)
                {
                    db.PersonalOrganizationConnectionBlocks.Add(new PersonalOrganizationConnectionBlockRecord
                    {
                        Id = Guid.NewGuid(),
                        PersonalUserIdentityId = recipient.Value,
                        OrganizationId = message.AggregateId,
                        Status = "Active",
                        BlockedAtUtc = now,
                        UpdatedAtUtc = now
                    });
                }
                else if (!string.Equals(existingBlock.Status, "Active", StringComparison.Ordinal))
                {
                    existingBlock.Status = "Active";
                    existingBlock.BlockedAtUtc = now;
                    existingBlock.UpdatedAtUtc = now;
                    existingBlock.UnblockedAtUtc = null;
                    existingBlock.SourceCustomerLinkRequestId = null;
                }
            }
            else if (message.EventType is "CustomerLinkAccepted" or "CustomerLinkRevoked")
            {
                var accepted = message.EventType == "CustomerLinkAccepted";
                var title = accepted ? "Customer link accepted" : "Customer link revoked";
                var preview = accepted ? "You accepted a customer link request." : "Your customer link was disconnected.";
                db.PersonalInAppNotifications.Add(new PersonalInAppNotificationRecord
                {
                    Id = message.EventId,
                    RecipientUserIdentityId = recipient!.Value,
                    Title = title,
                    Preview = preview,
                    RelatedType = message.EventType,
                    RelatedId = message.AggregateId.ToString("D"),
                    IsRead = false,
                    CreatedAtUtc = now
                });
            }

            await db.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            db.ChangeTracker.Clear();
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException pg)
        {
            db.ChangeTracker.Clear();
            ExceptionDispatchInfo.Capture(pg).Throw();
        }
        catch
        {
            db.ChangeTracker.Clear();
            throw;
        }
    }

    private static Guid? Validate(ConsumerWorkflowEvent message, JsonElement payload)
    {
        Guid RequiredId(string key)
        {
            if (payload.ValueKind != JsonValueKind.Object || !payload.TryGetProperty(key, out var value)
                || value.ValueKind != JsonValueKind.String || !value.TryGetGuid(out var id) || id == Guid.Empty)
            {
                throw new InvalidOperationException($"Missing or invalid workflow {key}.");
            }
            return id;
        }

        void RequireAggregate(string key)
        {
            if (RequiredId(key) != message.AggregateId)
            {
                throw new InvalidOperationException("Workflow aggregate does not match its payload.");
            }
        }

        switch (message.EventType)
        {
            case "CustomerLinkAccepted":
                RequiredId("organizationId");
                RequiredId("businessCustomerId");
                return RequiredId("userIdentityId");
            case "CustomerLinkRevoked":
                var revokedOrgId = RequiredId("organizationId");
                if (payload.TryGetProperty("linkId", out _)
                    ? RequiredId("linkId") != message.AggregateId
                    : revokedOrgId != message.AggregateId)
                {
                    throw new InvalidOperationException("Workflow aggregate does not match its payload.");
                }
                return RequiredId("personalUserIdentityId");
            case "OrganizationDisconnectBlockRequested":
                RequireAggregate("organizationId");
                return RequiredId("personalUserIdentityId");
            case "AccountDeletionCoordinated":
                RequireAggregate("userIdentityId");
                if (!payload.TryGetProperty("financeRetained", out var retained) || retained.ValueKind != JsonValueKind.True
                    || !payload.TryGetProperty("erasurePerformed", out var erased) || erased.ValueKind != JsonValueKind.False)
                {
                    throw new InvalidOperationException("Only non-destructive account retention is supported.");
                }
                return null;
            case "UtangDestinationRequested":
            case "UtangDestinationCommitted":
            case "UtangSourceDispositionRequested":
            case "UtangMigrationExecuted":
                RequireAggregate("batchId");
                RequiredId("organizationId");
                return null;
            default:
                throw new InvalidOperationException("Unsupported Consumer workflow event.");
        }
    }
}

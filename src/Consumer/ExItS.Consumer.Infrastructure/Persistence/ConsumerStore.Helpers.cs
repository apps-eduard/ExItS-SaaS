using System.Data;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using ExItS.Consumer.Application;
using ExItS.Consumer.Application.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ExItS.Consumer.Infrastructure.Persistence;

internal sealed partial class ConsumerStore
{
    private static readonly Regex CurrencyDigitsRegex = new(
        @"(?:\b(?:PHP|USD|EUR|GBP|AUD|CAD|SGD|JPY|KRW)\b|[₱$€£¥]|\d+(?:[.,]\d+)*)",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant | RegexOptions.Compiled);

    private static readonly Regex CollapseSpacesRegex = new(
        @"\s{2,}",
        RegexOptions.CultureInvariant | RegexOptions.Compiled);

    // =========================================================================
    // WORKER DELIVERY & EXHAUSTION SWEEPS
    // =========================================================================

    private async Task SweepExhaustedRemindersAsync(
        string workerId,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var leaseUntil = utcNow.AddSeconds(60);
        // Claim ONLY unleased/expired-lease reminders whose unresolved failed attempts (total attempts minus
        // Delivered/Skipped occurrences) have reached MaxWorkerAttempts (8). Active leases are NEVER touched!
        var exhaustedIds = await ClaimIdsAsync(
                """
                UPDATE consumer.personal_reminders
                SET lease_owner = @worker,
                    lease_until_utc = @leaseUntil,
                    updated_at_utc = @utcNow
                WHERE id IN (
                    SELECT r.id FROM consumer.personal_reminders r
                    WHERE r.status = 'Scheduled'
                      AND (r.lease_until_utc IS NULL OR r.lease_until_utc <= @utcNow)
                      AND (
                          r.delivery_attempt_count - (
                              SELECT COUNT(*) FROM consumer.personal_notification_deliveries d
                              WHERE d.reminder_id = r.id
                                AND d.channel = 'InApp'
                                AND d.status IN ('Delivered', 'Skipped')
                          )
                      ) >= 8
                    ORDER BY r.next_delivery_at_utc NULLS FIRST, r.id
                    FOR UPDATE SKIP LOCKED
                    LIMIT @take
                )
                RETURNING id
                """,
                workerId,
                leaseUntil,
                utcNow,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        if (exhaustedIds.Count == 0)
        {
            return;
        }

        foreach (var id in exhaustedIds)
        {
            var reminder = await db.PersonalReminders
                .SingleOrDefaultAsync(x => x.Id == id && x.LeaseOwner == workerId, cancellationToken)
                .ConfigureAwait(false);
            if (reminder is null)
            {
                continue;
            }

            var deadKey = $"reminder:{reminder.Id:D}:deadletter:{(reminder.NextDeliveryAtUtc ?? reminder.ScheduledForUtc).UtcTicks}";
            if (!await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == deadKey, cancellationToken).ConfigureAwait(false))
            {
                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    ReminderId = reminder.Id,
                    RecipientUserIdentityId = reminder.CreatedByUserIdentityId,
                    Channel = "InApp",
                    Status = "DeadLetter",
                    PreviewText = BuildMinimizedReminderPreview(reminder.Message),
                    AttemptedAtUtc = utcNow,
                    FailureReason = "Exceeded maximum reminder delivery attempts.",
                    DeliveryKey = deadKey
                });
            }

            reminder.Status = "DeadLetter";
            reminder.NextDeliveryAtUtc = null;
            reminder.LeaseOwner = null;
            reminder.LeaseUntilUtc = null;
            reminder.UpdatedAtUtc = utcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private async Task SweepExhaustedTodosAsync(
        string workerId,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var leaseUntil = utcNow.AddSeconds(60);
        var exhaustedTodoIds = await ClaimIdsAsync(
                """
                UPDATE consumer.personal_todos
                SET lease_owner = @worker,
                    lease_until_utc = @leaseUntil,
                    updated_at_utc = @utcNow
                WHERE id IN (
                    SELECT t.id FROM consumer.personal_todos t
                    WHERE t.status = 'Open'
                      AND t.reminder_at_utc IS NOT NULL
                      AND t.reminder_notified_at_utc IS NULL
                      AND t.reminder_delivery_attempt_count >= 8
                      AND (t.lease_until_utc IS NULL OR t.lease_until_utc <= @utcNow)
                    ORDER BY t.reminder_at_utc, t.id
                    FOR UPDATE SKIP LOCKED
                    LIMIT @take
                )
                RETURNING id
                """,
                workerId,
                leaseUntil,
                utcNow,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        if (exhaustedTodoIds.Count == 0)
        {
            return;
        }

        foreach (var id in exhaustedTodoIds)
        {
            var todo = await db.PersonalTodos
                .SingleOrDefaultAsync(x => x.Id == id && x.LeaseOwner == workerId, cancellationToken)
                .ConfigureAwait(false);
            if (todo is null)
            {
                continue;
            }

            var deadKey = $"todo:{todo.Id:D}:{(todo.ReminderAtUtc ?? utcNow).UtcTicks}:deadletter";
            if (!await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == deadKey, cancellationToken).ConfigureAwait(false))
            {
                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    RecipientUserIdentityId = todo.OwnerUserIdentityId,
                    Channel = "InApp",
                    Status = "DeadLetter",
                    PreviewText = Truncate(todo.Title, 120),
                    AttemptedAtUtc = utcNow,
                    FailureReason = "Exceeded maximum to-do reminder delivery attempts.",
                    DeliveryKey = deadKey
                });
            }

            // Clear due reminder schedule / mark terminal for this reminder occurrence while keeping user's Todo Open!
            todo.ReminderNotifiedAtUtc = utcNow;
            todo.LeaseOwner = null;
            todo.LeaseUntilUtc = null;
            todo.UpdatedAtUtc = utcNow;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private async Task<int> DeliverDueRemindersAsync(
        string workerId,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var leaseUntil = utcNow.AddSeconds(60);
        var claimed = await ClaimIdsAsync(
                """
                UPDATE consumer.personal_reminders
                SET lease_owner = @worker,
                    lease_until_utc = @leaseUntil,
                    delivery_attempt_count = delivery_attempt_count + 1,
                    updated_at_utc = @utcNow
                WHERE id IN (
                    SELECT r.id FROM consumer.personal_reminders r
                    WHERE r.status = 'Scheduled'
                      AND r.next_delivery_at_utc IS NOT NULL
                      AND r.next_delivery_at_utc <= @utcNow
                      AND (r.lease_until_utc IS NULL OR r.lease_until_utc <= @utcNow)
                      AND (
                          r.delivery_attempt_count - (
                              SELECT COUNT(*) FROM consumer.personal_notification_deliveries d
                              WHERE d.reminder_id = r.id
                                AND d.channel = 'InApp'
                                AND d.status IN ('Delivered', 'Skipped')
                          )
                      ) < 8
                    ORDER BY r.next_delivery_at_utc, r.id
                    FOR UPDATE SKIP LOCKED
                    LIMIT @take
                )
                RETURNING id
                """,
                workerId,
                leaseUntil,
                utcNow,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        var delivered = 0;
        foreach (var id in claimed)
        {
            var reminder = await db.PersonalReminders
                .SingleOrDefaultAsync(x => x.Id == id && x.LeaseOwner == workerId, cancellationToken)
                .ConfigureAwait(false);
            if (reminder is null)
            {
                continue;
            }

            var relationship = await db.PersonalDebtRelationships.AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == reminder.DebtRelationshipId, cancellationToken)
                .ConfigureAwait(false);
            if (relationship is null || !string.Equals(relationship.Status, "Active", StringComparison.OrdinalIgnoreCase))
            {
                reminder.Status = "Cancelled";
                reminder.NextDeliveryAtUtc = null;
                reminder.LeaseOwner = null;
                reminder.LeaseUntilUtc = null;
                reminder.UpdatedAtUtc = utcNow;
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                continue;
            }

            var sent = await ExecuteSingleReminderDeliveryAsync(
                    reminder,
                    relationship,
                    utcNow,
                    isManual: false,
                    cancellationToken)
                .ConfigureAwait(false);
            if (sent)
            {
                delivered++;
            }

            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return delivered;
    }

    private async Task<bool> ExecuteSingleReminderDeliveryAsync(
        PersonalReminderRecord reminder,
        PersonalDebtRelationshipRecord relationship,
        DateTimeOffset utcNow,
        bool isManual,
        CancellationToken cancellationToken)
    {
        var recipientId = ResolveReminderRecipient(reminder, relationship);
        var preview = BuildMinimizedReminderPreview(reminder.Message);
        var occurrenceTicks = isManual
            ? utcNow.UtcTicks
            : (reminder.NextDeliveryAtUtc ?? reminder.ScheduledForUtc).UtcTicks;
        var inAppDeliveryKey = $"reminder:{reminder.Id:D}:{recipientId:D}:{occurrenceTicks}:inapp";
        var pushDeliveryKey = $"reminder:{reminder.Id:D}:{recipientId:D}:{occurrenceTicks}:push";

        // Already processed this exact occurrence (replay after crash)? Advance schedule idempotently!
        if (!isManual && await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == inAppDeliveryKey, cancellationToken).ConfigureAwait(false))
        {
            AdvanceReminderScheduleAfterOccurrence(reminder, utcNow);
            return false;
        }

        // Verify local profile AND live Platform recipient identity eligibility (H3: disabled identities never notified!)
        var hasProfile = await db.PersonalUserProfiles.AsNoTracking()
            .AnyAsync(x => x.UserIdentityId == recipientId, cancellationToken)
            .ConfigureAwait(false);
        var knownPublicId = await db.PersonalContacts.AsNoTracking()
            .Where(x => !x.IsDeleted && (x.LinkedUserIdentityId == recipientId || x.ResolvedUserIdentityId == recipientId) && x.ResolvedPublicUserId != null)
            .Select(x => x.ResolvedPublicUserId)
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        var eligibility = !hasProfile
            ? new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible)
            : identityClient is null
                ? new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Eligible)
                : await identityClient.CheckRecipientEligibilityAsync(recipientId, knownPublicId, cancellationToken).ConfigureAwait(false);
        if (!eligibility.IsEligible)
        {
            if (!isManual && eligibility.Status == RecipientEligibilityStatus.TransientlyThrottled)
            {
                // Transient S2S throttling (429): remain strictly fail-closed (0 notifications),
                // back off lease until retry window, and do NOT burn permanent DeadLetter attempts.
                reminder.DeliveryAttemptCount = Math.Max(0, reminder.DeliveryAttemptCount - 1);
                reminder.LeaseOwner = "throttled-backoff";
                reminder.LeaseUntilUtc = utcNow.Add(eligibility.RetryAfter ?? TimeSpan.FromSeconds(15));
                reminder.UpdatedAtUtc = utcNow;
                return false;
            }

            db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
            {
                Id = Guid.NewGuid(),
                ReminderId = reminder.Id,
                RecipientUserIdentityId = recipientId,
                Channel = "InApp",
                Status = "Failed",
                PreviewText = preview,
                AttemptedAtUtc = utcNow,
                FailureReason = "Recipient identity is inactive, disabled, or lacks an eligible Personal profile.",
                DeliveryKey = $"{inAppDeliveryKey}:attempt:{reminder.DeliveryAttemptCount}"
            });
            reminder.LeaseOwner = null;
            reminder.LeaseUntilUtc = null;
            reminder.UpdatedAtUtc = utcNow;
            return false;
        }

        var settings = await db.PersonalAccountSettings.AsNoTracking()
            .SingleOrDefaultAsync(x => x.UserIdentityId == recipientId, cancellationToken)
            .ConfigureAwait(false);
        var inAppEnabled = (settings?.InAppNotificationsEnabled ?? true) && (settings?.ReminderNotificationsEnabled ?? true);
        var pushEnabled = (settings?.PushNotificationsEnabled ?? true) && (settings?.ReminderNotificationsEnabled ?? true);

        Guid? notificationId = null;
        var deliveredInApp = false;
        if (inAppEnabled)
        {
            var notification = new PersonalInAppNotificationRecord
            {
                Id = Guid.NewGuid(),
                RecipientUserIdentityId = recipientId,
                Title = "Personal Utang reminder",
                Preview = preview,
                RelatedType = "PersonalReminder",
                RelatedId = reminder.Id.ToString("D"),
                CreatedAtUtc = utcNow
            };
            db.PersonalInAppNotifications.Add(notification);
            notificationId = notification.Id;

            db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
            {
                Id = Guid.NewGuid(),
                ReminderId = reminder.Id,
                NotificationId = notification.Id,
                RecipientUserIdentityId = recipientId,
                Channel = "InApp",
                Status = "Delivered",
                PreviewText = preview,
                AttemptedAtUtc = utcNow,
                DeliveredAtUtc = utcNow,
                DeliveryKey = inAppDeliveryKey
            });
            deliveredInApp = true;
        }
        else
        {
            db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
            {
                Id = Guid.NewGuid(),
                ReminderId = reminder.Id,
                RecipientUserIdentityId = recipientId,
                Channel = "InApp",
                Status = "Skipped",
                PreviewText = preview,
                AttemptedAtUtc = utcNow,
                FailureReason = "In-app or reminder notifications disabled by recipient preferences.",
                DeliveryKey = inAppDeliveryKey
            });
        }

        // External push channel: explicit provider boundary with durable idempotency key (never claims fake delivery)
        if (_externalSink.IsProviderConfigured
            && !await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == pushDeliveryKey, cancellationToken).ConfigureAwait(false))
        {
            if (!pushEnabled)
            {
                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    ReminderId = reminder.Id,
                    NotificationId = notificationId,
                    RecipientUserIdentityId = recipientId,
                    Channel = "Push",
                    Status = "Skipped",
                    PreviewText = preview,
                    AttemptedAtUtc = utcNow,
                    FailureReason = "Push or reminder notifications disabled by recipient preferences.",
                    DeliveryKey = pushDeliveryKey
                });
            }
            else
            {
                var pushOutcome = await _externalSink.SendAsync(
                    new ConsumerExternalNotificationDispatch(
                        recipientId,
                        "Push",
                        "Personal Utang reminder",
                        preview,
                        "PersonalReminder",
                        reminder.Id.ToString("D"),
                        pushDeliveryKey),
                    cancellationToken).ConfigureAwait(false);

                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    ReminderId = reminder.Id,
                    NotificationId = notificationId,
                    RecipientUserIdentityId = recipientId,
                    Channel = "Push",
                    Status = pushOutcome.Sent ? "Delivered" : pushOutcome.Skipped ? "Skipped" : "Failed",
                    PreviewText = preview,
                    AttemptedAtUtc = utcNow,
                    DeliveredAtUtc = pushOutcome.Sent ? utcNow : null,
                    FailureReason = pushOutcome.FailureReason,
                    DeliveryKey = pushOutcome.Sent || pushOutcome.Skipped
                        ? pushDeliveryKey
                        : $"{pushDeliveryKey}:attempt:{reminder.DeliveryAttemptCount}"
                });
            }
        }

        AdvanceReminderScheduleAfterOccurrence(reminder, utcNow);
        return deliveredInApp;
    }

    private static void AdvanceReminderScheduleAfterOccurrence(PersonalReminderRecord reminder, DateTimeOffset utcNow)
    {
        reminder.DeliveredAtUtc = utcNow;
        if (string.Equals(reminder.ScheduleType, "RecurringOverdue", StringComparison.OrdinalIgnoreCase))
        {
            reminder.Status = "Scheduled";
            reminder.NextDeliveryAtUtc = utcNow.AddDays(1);
        }
        else
        {
            // OneTime, BeforeDueDate, and OnDueDate all complete on delivery!
            reminder.Status = "Delivered";
            reminder.NextDeliveryAtUtc = null;
        }

        reminder.LeaseOwner = null;
        reminder.LeaseUntilUtc = null;
        reminder.UpdatedAtUtc = utcNow;
    }

    private async Task<int> DeliverDueTodosAsync(
        string workerId,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var leaseUntil = utcNow.AddSeconds(60);
        var claimed = await ClaimIdsAsync(
                """
                UPDATE consumer.personal_todos
                SET lease_owner = @worker,
                    lease_until_utc = @leaseUntil,
                    reminder_delivery_attempt_count = reminder_delivery_attempt_count + 1,
                    updated_at_utc = @utcNow
                WHERE id IN (
                    SELECT t.id FROM consumer.personal_todos t
                    WHERE t.status = 'Open'
                      AND t.reminder_at_utc IS NOT NULL
                      AND t.reminder_at_utc <= @utcNow
                      AND t.reminder_notified_at_utc IS NULL
                      AND t.reminder_delivery_attempt_count < 8
                      AND (t.lease_until_utc IS NULL OR t.lease_until_utc <= @utcNow)
                    ORDER BY t.reminder_at_utc, t.id
                    FOR UPDATE SKIP LOCKED
                    LIMIT @take
                )
                RETURNING id
                """,
                workerId,
                leaseUntil,
                utcNow,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        var delivered = 0;
        foreach (var id in claimed)
        {
            var todo = await db.PersonalTodos
                .SingleOrDefaultAsync(x => x.Id == id && x.LeaseOwner == workerId, cancellationToken)
                .ConfigureAwait(false);
            if (todo is null || todo.ReminderAtUtc is null)
            {
                continue;
            }

            var preview = Truncate(todo.Title, 120);
            var inAppKey = $"todo:{todo.Id:D}:{todo.ReminderAtUtc.Value.UtcTicks}:inapp";
            if (await db.PersonalNotificationDeliveries.AnyAsync(x => x.DeliveryKey == inAppKey, cancellationToken).ConfigureAwait(false))
            {
                todo.ReminderNotifiedAtUtc = utcNow;
                todo.LeaseOwner = null;
                todo.LeaseUntilUtc = null;
                todo.UpdatedAtUtc = utcNow;
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                continue;
            }

            var hasProfile = await db.PersonalUserProfiles.AsNoTracking()
                .AnyAsync(x => x.UserIdentityId == todo.OwnerUserIdentityId, cancellationToken)
                .ConfigureAwait(false);
            var eligibility = !hasProfile
                ? new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Ineligible)
                : identityClient is null
                    ? new RecipientEligibilityCheckResult(RecipientEligibilityStatus.Eligible)
                    : await identityClient.CheckRecipientEligibilityAsync(todo.OwnerUserIdentityId, null, cancellationToken).ConfigureAwait(false);
            if (!eligibility.IsEligible)
            {
                if (eligibility.Status == RecipientEligibilityStatus.TransientlyThrottled)
                {
                    // Transient S2S throttling (429): remain strictly fail-closed (0 notifications),
                    // back off lease until retry window, and do NOT burn permanent DeadLetter attempts.
                    todo.ReminderDeliveryAttemptCount = Math.Max(0, todo.ReminderDeliveryAttemptCount - 1);
                    todo.LeaseOwner = "throttled-backoff";
                    todo.LeaseUntilUtc = utcNow.Add(eligibility.RetryAfter ?? TimeSpan.FromSeconds(15));
                    todo.UpdatedAtUtc = utcNow;
                    await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                    continue;
                }

                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    RecipientUserIdentityId = todo.OwnerUserIdentityId,
                    Channel = "InApp",
                    Status = "Failed",
                    PreviewText = preview,
                    AttemptedAtUtc = utcNow,
                    FailureReason = "Recipient identity is inactive, disabled, or lacks an eligible Personal profile.",
                    DeliveryKey = $"{inAppKey}:attempt:{todo.ReminderDeliveryAttemptCount}"
                });
                todo.LeaseOwner = null;
                todo.LeaseUntilUtc = null;
                todo.UpdatedAtUtc = utcNow;
                await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                continue;
            }

            var settings = await db.PersonalAccountSettings.AsNoTracking()
                .SingleOrDefaultAsync(x => x.UserIdentityId == todo.OwnerUserIdentityId, cancellationToken)
                .ConfigureAwait(false);
            var inAppEnabled = (settings?.InAppNotificationsEnabled ?? true) && (settings?.ReminderNotificationsEnabled ?? true);

            if (inAppEnabled)
            {
                var notification = new PersonalInAppNotificationRecord
                {
                    Id = Guid.NewGuid(),
                    RecipientUserIdentityId = todo.OwnerUserIdentityId,
                    Title = "Personal to-do reminder",
                    Preview = preview,
                    RelatedType = "PersonalTodo",
                    RelatedId = todo.Id.ToString("D"),
                    CreatedAtUtc = utcNow
                };
                db.PersonalInAppNotifications.Add(notification);
                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    NotificationId = notification.Id,
                    RecipientUserIdentityId = todo.OwnerUserIdentityId,
                    Channel = "InApp",
                    Status = "Delivered",
                    PreviewText = preview,
                    AttemptedAtUtc = utcNow,
                    DeliveredAtUtc = utcNow,
                    DeliveryKey = inAppKey
                });
                delivered++;
            }
            else
            {
                db.PersonalNotificationDeliveries.Add(new PersonalNotificationDeliveryRecord
                {
                    Id = Guid.NewGuid(),
                    RecipientUserIdentityId = todo.OwnerUserIdentityId,
                    Channel = "InApp",
                    Status = "Skipped",
                    PreviewText = preview,
                    AttemptedAtUtc = utcNow,
                    FailureReason = "In-app or reminder notifications disabled by recipient preferences.",
                    DeliveryKey = inAppKey
                });
            }

            todo.ReminderNotifiedAtUtc = utcNow;
            todo.LeaseOwner = null;
            todo.LeaseUntilUtc = null;
            todo.UpdatedAtUtc = utcNow;
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }

        return delivered;
    }

    // =========================================================================
    // INTERNAL DOMAIN HELPERS
    // =========================================================================

    private async Task<ConsumerResult<(Guid? CreditorUser, Guid? CreditorContact, Guid? DebtorUser, Guid? DebtorContact, string ShareOutcome, Guid? SharedCounterparty)>>
        CanonicalizeRelationshipPartiesAsync(
            Guid userId,
            CreateConsumerRelationshipRequest request,
            DateTimeOffset utcNow,
            CancellationToken cancellationToken)
    {
        var hasCreditorContact = request.CreditorContactId is Guid cc && cc != Guid.Empty;
        var hasDebtorContact = request.DebtorContactId is Guid dc && dc != Guid.Empty;
        var hasCreditorUser = request.CreditorUserIdentityId is Guid cu && cu != Guid.Empty;
        var hasDebtorUser = request.DebtorUserIdentityId is Guid du && du != Guid.Empty;

        if (hasCreditorContact && hasDebtorContact)
        {
            return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                ConsumerErrorCodes.Validation,
                "Caller must be either the creditor or the debtor.",
                400);
        }

        // Case 1: Contact-backed creation (CreditorContactId or DebtorContactId supplied)
        if (hasCreditorContact || hasDebtorContact)
        {
            var contactId = hasDebtorContact ? request.DebtorContactId!.Value : request.CreditorContactId!.Value;
            var callerIsCreditor = hasDebtorContact;

            if (callerIsCreditor && hasCreditorUser && request.CreditorUserIdentityId != userId)
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.Forbidden,
                    "Caller cannot create a relationship on behalf of another user.",
                    403);
            }

            if (!callerIsCreditor && hasDebtorUser && request.DebtorUserIdentityId != userId)
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.Forbidden,
                    "Caller cannot create a relationship on behalf of another user.",
                    403);
            }

            var contact = await ActiveOwnedContactAsync(userId, contactId, cancellationToken).ConfigureAwait(false);
            if (contact is null)
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.NotFound,
                    "Contact was not found.",
                    404);
            }

            if (request.ShareWithCounterparty)
            {
                if (contact.LinkedUserIdentityId is not Guid linkedCounterparty || linkedCounterparty == Guid.Empty)
                {
                    return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                        ConsumerErrorCodes.Validation,
                        "Sharing requires an accepted ExItS connection with this person.",
                        400);
                }

                if (await IsEitherDirectionBlockedAsync(userId, linkedCounterparty, cancellationToken).ConfigureAwait(false))
                {
                    return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                        ConsumerErrorCodes.ConnectionBlocked,
                        "Cannot share Utang while blocked.",
                        409);
                }

                var receiveAllowed = await CounterpartyReceivesSharedUtangAsync(linkedCounterparty, userId, cancellationToken)
                    .ConfigureAwait(false);
                if (!receiveAllowed)
                {
                    // Counterparty opted out of receiving shared Utang: keep private on ContactId (strictly XOR!)
                    return callerIsCreditor
                        ? ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((userId, null, null, contact.Id, "PrivateNotReceiving", null))
                        : ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((null, contact.Id, userId, null, "PrivateNotReceiving", null));
                }

                // Shared ledger: canonicalize BOTH sides to UserIdentityId (ContactId = null on both sides!)
                return callerIsCreditor
                    ? ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((userId, null, linkedCounterparty, null, "Shared", linkedCounterparty))
                    : ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((linkedCounterparty, null, userId, null, "Shared", linkedCounterparty));
            }

            // Private ledger: caller side uses UserIdentityId (ContactId = null), counterparty side uses ContactId (UserIdentityId = null)!
            return callerIsCreditor
                ? ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((userId, null, null, contact.Id, "Private", null))
                : ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((null, contact.Id, userId, null, "Private", null));
        }

        // Case 2: Two-identity creation (CreditorUserIdentityId AND DebtorUserIdentityId supplied without contact IDs)
        if (hasCreditorUser && hasDebtorUser)
        {
            var creditorUid = request.CreditorUserIdentityId!.Value;
            var debtorUid = request.DebtorUserIdentityId!.Value;
            if (creditorUid == debtorUid)
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.Validation,
                    "Creditor and debtor cannot be the same user.",
                    400);
            }

            if (creditorUid != userId && debtorUid != userId)
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.Forbidden,
                    "Caller must be either the creditor or the debtor.",
                    403);
            }

            var counterpartyUid = creditorUid == userId ? debtorUid : creditorUid;
            if (await IsEitherDirectionBlockedAsync(userId, counterpartyUid, cancellationToken).ConfigureAwait(false))
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.ConnectionBlocked,
                    "Cannot create shared Utang while blocked.",
                    409);
            }

            var counterpartyHasProfile = await db.PersonalUserProfiles.AsNoTracking()
                .AnyAsync(x => x.UserIdentityId == counterpartyUid, cancellationToken)
                .ConfigureAwait(false);
            if (!counterpartyHasProfile
                && !await IsConnectedPairAsync(userId, counterpartyUid, cancellationToken).ConfigureAwait(false))
            {
                return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
                    ConsumerErrorCodes.Validation,
                    "Counterparty Personal account was not found or connected.",
                    400);
            }

            if (!request.ShareWithCounterparty
                || !await CounterpartyReceivesSharedUtangAsync(counterpartyUid, userId, cancellationToken).ConfigureAwait(false))
            {
                var ownedContact = await db.PersonalContacts
                    .FirstOrDefaultAsync(
                        x => x.OwnerUserIdentityId == userId
                            && !x.IsDeleted
                            && (x.LinkedUserIdentityId == counterpartyUid || x.ResolvedUserIdentityId == counterpartyUid),
                        cancellationToken)
                    .ConfigureAwait(false);
                if (ownedContact is not null)
                {
                    var outcome = request.ShareWithCounterparty ? "PrivateNotReceiving" : "Private";
                    return creditorUid == userId
                        ? ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((userId, null, null, ownedContact.Id, outcome, null))
                        : ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success((null, ownedContact.Id, userId, null, outcome, null));
                }
            }

            _ = utcNow;
            return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Success(
                (creditorUid, null, debtorUid, null, "Shared", counterpartyUid));
        }

        return ConsumerResult<(Guid?, Guid?, Guid?, Guid?, string, Guid?)>.Failure(
            ConsumerErrorCodes.Validation,
            "Specify an owned contact or two connected Personal user identities.",
            400);
    }

    private async Task<ConsumerResult<ConsumerUtangEntryDto>> ResolveEntryAsync(
        Guid userId,
        Guid relationshipId,
        Guid entryId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        string targetStatus,
        string? reason,
        CancellationToken cancellationToken)
    {
        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        var entry = await db.PersonalUtangEntries
            .SingleOrDefaultAsync(x => x.Id == entryId && x.RelationshipId == relationshipId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || entry is null || !CanSee(relationship, userId))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.NotFound, "Utang entry was not found.", 404);
        }

        if (expectedVersion is int expected && expected != relationship.AggregateVersion)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Conflict, "Relationship was updated by another request.", 409);
        }

        // Idempotent if already in target status
        if (string.Equals(entry.Status, targetStatus, StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(entry, relationship, userId));
        }

        var lockedError = await EnsureRelationshipMutableAsync(relationship, cancellationToken).ConfigureAwait(false);
        if (lockedError is not null)
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(lockedError.Value.Code, lockedError.Value.Message, 409);
        }

        if (!string.Equals(entry.Status, "Pending", StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(ConsumerErrorCodes.Conflict, "Only pending entries can be resolved.", 409);
        }

        if (targetStatus is "Confirmed" or "Disputed")
        {
            if (!IsSharedLinked(relationship)
                || (relationship.CreditorUserIdentityId != userId && relationship.DebtorUserIdentityId != userId))
            {
                return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                    ConsumerErrorCodes.Forbidden,
                    "Only a linked counterparty on a shared ledger can confirm or dispute a pending proposal.",
                    403);
            }

            if (entry.CreatedByUserIdentityId == userId)
            {
                return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                    ConsumerErrorCodes.Forbidden,
                    targetStatus == "Confirmed"
                        ? "The proposer cannot confirm their own pending entry."
                        : "The proposer cannot dispute their own pending entry; cancel it instead.",
                    403);
            }
        }
        else if (targetStatus == "Cancelled")
        {
            if (entry.CreatedByUserIdentityId != userId)
            {
                return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                    ConsumerErrorCodes.Forbidden,
                    "Only the proposer can cancel a pending entry.",
                    403);
            }
        }

        if (targetStatus == "Confirmed")
        {
            if (string.Equals(entry.Intent, "Settlement", StringComparison.OrdinalIgnoreCase))
            {
                if (!entry.SettlementBalanceSnapshot.HasValue
                    || relationship.CurrentBalance != entry.SettlementBalanceSnapshot.Value)
                {
                    return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                        ConsumerErrorCodes.UtangSettlementStale,
                        "Confirmed balance changed after this settlement proposal; cancel and settle again.",
                        409);
                }
            }

            relationship.CurrentBalance += entry.SignedDelta;
            entry.BalanceAfter = relationship.CurrentBalance;
            entry.ConfirmationSource = "Manual";

            if (string.Equals(entry.Intent, "Settlement", StringComparison.OrdinalIgnoreCase)
                && relationship.CurrentBalance == 0m)
            {
                relationship.Status = "Closed";
                await CancelScheduledRemindersOnRelationshipAsync(relationshipId, utcNow, cancellationToken)
                    .ConfigureAwait(false);
            }
        }

        entry.Status = targetStatus;
        entry.ResolvedByUserIdentityId = userId;
        entry.ResolvedAtUtc = utcNow;
        entry.DisputeReason = targetStatus == "Disputed" ? TrimOrNull(reason) : null;

        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;

        try
        {
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (DbUpdateConcurrencyException)
        {
            db.ChangeTracker.Clear();
            return ConsumerResult<ConsumerUtangEntryDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Relationship was updated by another request.",
                409);
        }

        return ConsumerResult<ConsumerUtangEntryDto>.Success(ToEntry(entry, relationship, userId));
    }

    private async Task<ConsumerResult<ConsumerTodoDto>> MutateTodoAsync(
        Guid ownerId,
        Guid todoId,
        int? expectedVersion,
        DateTimeOffset utcNow,
        string targetStatus,
        CancellationToken cancellationToken)
    {
        var record = await OwnedTodoAsync(ownerId, todoId, cancellationToken).ConfigureAwait(false);
        if (record is null)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.NotFound, "Personal to-do was not found.", 404);
        }

        if (expectedVersion is int expected && expected != record.Version)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(ConsumerErrorCodes.Conflict, "Personal to-do was updated by another request.", 409);
        }

        if (string.Equals(record.Status, targetStatus, StringComparison.OrdinalIgnoreCase))
        {
            return ConsumerResult<ConsumerTodoDto>.Success(ToTodo(record));
        }

        var validTransition = targetStatus switch
        {
            "Completed" => string.Equals(record.Status, "Open", StringComparison.OrdinalIgnoreCase),
            "Open" => string.Equals(record.Status, "Completed", StringComparison.OrdinalIgnoreCase)
                || string.Equals(record.Status, "Cancelled", StringComparison.OrdinalIgnoreCase),
            "Cancelled" => string.Equals(record.Status, "Open", StringComparison.OrdinalIgnoreCase)
                || string.Equals(record.Status, "Completed", StringComparison.OrdinalIgnoreCase),
            _ => false
        };
        if (!validTransition)
        {
            return ConsumerResult<ConsumerTodoDto>.Failure(
                ConsumerErrorCodes.TodoInvalidTransition,
                $"Cannot transition to-do from {record.Status} to {targetStatus}.",
                409);
        }

        record.Status = targetStatus;
        record.CompletedAtUtc = targetStatus == "Completed" ? utcNow : null;
        if (targetStatus is "Completed" or "Cancelled")
        {
            record.LeaseOwner = null;
            record.LeaseUntilUtc = null;
        }

        record.UpdatedAtUtc = utcNow;
        record.Version += 1;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerTodoDto>.Success(ToTodo(record));
    }

    private async Task<ConsumerResult<ConsumerConnectionDto>> ResolveConnectionAsync(
        Guid userId,
        string? acceptorDisplayName,
        string? acceptorPublicUserId,
        Guid requestId,
        DateTimeOffset utcNow,
        string status,
        CancellationToken cancellationToken)
    {
        var request = await db.PersonalConnectionRequests
            .SingleOrDefaultAsync(x => x.Id == requestId, cancellationToken)
            .ConfigureAwait(false);
        if (request is null
            || (request.RequesterUserIdentityId != userId && request.TargetUserIdentityId != userId))
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.NotFound, "Connection request was not found.", 404);
        }

        if (status is "Accepted" or "Declined" && request.TargetUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the recipient can accept or decline.", 403);
        }

        if (status == "Revoked" && request.RequesterUserIdentityId != userId)
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Forbidden, "Only the requester can revoke.", 403);
        }

        if (request.Status == "Pending" && request.ExpiresAtUtc <= utcNow)
        {
            request.Status = "Expired";
            request.UpdatedAtUtc = utcNow;
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ConsumerResult<ConsumerConnectionDto>.Failure(
                ConsumerErrorCodes.ConnectionConflict,
                "Connection request has expired.",
                409);
        }

        if (request.Status != "Pending")
        {
            return ConsumerResult<ConsumerConnectionDto>.Failure(ConsumerErrorCodes.Conflict, "Connection request is not pending.", 409);
        }

        if (status == "Accepted")
        {
            if (await IsEitherDirectionBlockedAsync(request.RequesterUserIdentityId, request.TargetUserIdentityId, cancellationToken).ConfigureAwait(false))
            {
                return ConsumerResult<ConsumerConnectionDto>.Failure(
                    ConsumerErrorCodes.ConnectionBlocked,
                    "Connection cannot be accepted while blocked.",
                    409);
            }

            request.Status = "Accepted";
            request.AcceptedAtUtc = utcNow;
            request.UpdatedAtUtc = utcNow;
            request.RespondedByUserIdentityId = userId;

            var requesterContact = await db.PersonalContacts
                .SingleOrDefaultAsync(x => x.Id == request.RequesterContactId, cancellationToken)
                .ConfigureAwait(false);
            if (requesterContact is not null && !requesterContact.IsDeleted)
            {
                requesterContact.LinkedUserIdentityId = request.TargetUserIdentityId;
                requesterContact.ResolvedUserIdentityId = request.TargetUserIdentityId;
                requesterContact.ResolvedPublicUserId = acceptorPublicUserId ?? requesterContact.ResolvedPublicUserId;
                requesterContact.ConnectedAtUtc = utcNow;
                requesterContact.Status = "Connected";
                requesterContact.UpdatedAtUtc = utcNow;
            }

            // Ensure reciprocal contact on the accepting user's side (matching Platform AcceptPersonalConnectionRequest!)
            var reciprocal = await db.PersonalContacts
                .FirstOrDefaultAsync(
                    x => x.OwnerUserIdentityId == userId
                        && !x.IsDeleted
                        && (x.LinkedUserIdentityId == request.RequesterUserIdentityId
                            || x.ResolvedUserIdentityId == request.RequesterUserIdentityId),
                    cancellationToken)
                .ConfigureAwait(false);
            if (reciprocal is null)
            {
                reciprocal = new PersonalContactRecord
                {
                    Id = Guid.NewGuid(),
                    OwnerUserIdentityId = userId,
                    DisplayName = $"ExItS User {request.RequesterUserIdentityId.ToString("N")[..6]}",
                    ResolvedUserIdentityId = request.RequesterUserIdentityId,
                    LinkedUserIdentityId = request.RequesterUserIdentityId,
                    ConnectedAtUtc = utcNow,
                    Status = "Connected",
                    CreatedAtUtc = utcNow,
                    UpdatedAtUtc = utcNow
                };
                db.PersonalContacts.Add(reciprocal);
            }
            else
            {
                reciprocal.ResolvedUserIdentityId = request.RequesterUserIdentityId;
                reciprocal.LinkedUserIdentityId = request.RequesterUserIdentityId;
                reciprocal.ConnectedAtUtc = utcNow;
                reciprocal.Status = "Connected";
                reciprocal.UpdatedAtUtc = utcNow;
            }

            db.PersonalInAppNotifications.Add(new PersonalInAppNotificationRecord
            {
                Id = Guid.NewGuid(),
                RecipientUserIdentityId = request.RequesterUserIdentityId,
                Title = "Connection accepted",
                Preview = $"{(string.IsNullOrWhiteSpace(acceptorDisplayName) ? "Your contact" : acceptorDisplayName)} accepted your connection request.",
                RelatedType = "PersonalConnectionRequest",
                RelatedId = request.Id.ToString("D"),
                CreatedAtUtc = utcNow
            });
        }
        else if (status == "Declined")
        {
            request.Status = "Declined";
            request.DeclinedAtUtc = utcNow;
            request.UpdatedAtUtc = utcNow;
            request.RespondedByUserIdentityId = userId;
        }
        else
        {
            request.Status = "Revoked";
            request.RevokedAtUtc = utcNow;
            request.UpdatedAtUtc = utcNow;
            request.RespondedByUserIdentityId = userId;
        }

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        var contact = await db.PersonalContacts.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == request.RequesterContactId, cancellationToken)
            .ConfigureAwait(false);
        return ConsumerResult<ConsumerConnectionDto>.Success(ToConnection(request, userId, contact));
    }

    private async Task<ConsumerResult<ConsumerUtangInvitationAcceptResultDto>> AcceptInvitationCoreAsync(
        PersonalUtangInvitationRecord inv,
        Guid userId,
        string? callerDisplayName,
        string? callerEmail,
        bool byToken,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (inv.InvitedByUserIdentityId == userId)
        {
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(
                ConsumerErrorCodes.Forbidden,
                "You cannot accept your own Utang invitation.",
                403);
        }

        var relationship = await db.PersonalDebtRelationships
            .SingleOrDefaultAsync(x => x.Id == inv.DebtRelationshipId, cancellationToken)
            .ConfigureAwait(false);
        var contact = await db.PersonalContacts
            .SingleOrDefaultAsync(x => x.Id == inv.InviteeContactId, cancellationToken)
            .ConfigureAwait(false);
        if (relationship is null || contact is null)
        {
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(
                ConsumerErrorCodes.NotFound,
                "Relationship or invitee contact was not found.",
                404);
        }

        if (!byToken && !CanActAsInvitee(inv, contact, userId, callerEmail))
        {
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(
                ConsumerErrorCodes.Forbidden,
                "This Utang invitation belongs to another recipient.",
                403);
        }

        if (inv.Status == "Accepted" && inv.AcceptedByUserIdentityId == userId)
        {
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Success(
                new ConsumerUtangInvitationAcceptResultDto(
                    inv.Id,
                    inv.DebtRelationshipId,
                    inv.InviteeContactId,
                    userId,
                    CreatedOrganizationMembership: false,
                    GrantedProductRole: false));
        }

        if (inv.Status == "Pending" && inv.ExpiresAtUtc <= utcNow)
        {
            inv.Status = "Expired";
            inv.UpdatedAtUtc = utcNow;
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Utang invitation has expired.",
                409);
        }

        if (inv.Status != "Pending")
        {
            return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Utang invitation is no longer pending.",
                409);
        }

        // Link contact & canonicalize counterparty party on relationship (XOR: UserIdentityId set, ContactId cleared!)
        contact.ResolvedUserIdentityId = userId;
        contact.LinkedUserIdentityId = userId;
        contact.ConnectedAtUtc ??= utcNow;
        contact.Status = "Connected";
        contact.UpdatedAtUtc = utcNow;

        if (relationship.CreditorContactId == contact.Id)
        {
            relationship.CreditorUserIdentityId = userId;
            relationship.CreditorContactId = null;
        }
        else if (relationship.DebtorContactId == contact.Id)
        {
            relationship.DebtorUserIdentityId = userId;
            relationship.DebtorContactId = null;
        }

        relationship.UpdatedAtUtc = utcNow;
        relationship.AggregateVersion += 1;

        // Ensure reciprocal contact for invitee
        var reciprocal = await db.PersonalContacts
            .FirstOrDefaultAsync(
                x => x.OwnerUserIdentityId == userId
                    && !x.IsDeleted
                    && (x.LinkedUserIdentityId == inv.InvitedByUserIdentityId || x.ResolvedUserIdentityId == inv.InvitedByUserIdentityId),
                cancellationToken)
            .ConfigureAwait(false);
        if (reciprocal is null)
        {
            db.PersonalContacts.Add(new PersonalContactRecord
            {
                Id = Guid.NewGuid(),
                OwnerUserIdentityId = userId,
                DisplayName = $"ExItS User {inv.InvitedByUserIdentityId.ToString("N")[..6]}",
                ResolvedUserIdentityId = inv.InvitedByUserIdentityId,
                LinkedUserIdentityId = inv.InvitedByUserIdentityId,
                ConnectedAtUtc = utcNow,
                Status = "Connected",
                CreatedAtUtc = utcNow,
                UpdatedAtUtc = utcNow
            });
        }
        else
        {
            reciprocal.LinkedUserIdentityId = inv.InvitedByUserIdentityId;
            reciprocal.ResolvedUserIdentityId = inv.InvitedByUserIdentityId;
            reciprocal.ConnectedAtUtc ??= utcNow;
            reciprocal.Status = "Connected";
            reciprocal.UpdatedAtUtc = utcNow;
        }

        inv.Status = "Accepted";
        inv.AcceptedAtUtc = utcNow;
        inv.AcceptedByUserIdentityId = userId;
        inv.UpdatedAtUtc = utcNow;

        db.PersonalInAppNotifications.Add(new PersonalInAppNotificationRecord
        {
            Id = Guid.NewGuid(),
            RecipientUserIdentityId = inv.InvitedByUserIdentityId,
            Title = "Shared Utang accepted",
            Preview = $"{(string.IsNullOrWhiteSpace(callerDisplayName) ? "Your contact" : callerDisplayName)} accepted your shared Utang invitation.",
            RelatedType = "PersonalUtangInvitation",
            RelatedId = inv.Id.ToString("D"),
            CreatedAtUtc = utcNow
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangInvitationAcceptResultDto>.Success(
            new ConsumerUtangInvitationAcceptResultDto(
                inv.Id,
                inv.DebtRelationshipId,
                inv.InviteeContactId,
                userId,
                CreatedOrganizationMembership: false,
                GrantedProductRole: false));
    }

    private async Task<ConsumerResult<ConsumerUtangInvitationDto>> DeclineInvitationCoreAsync(
        PersonalUtangInvitationRecord inv,
        Guid userId,
        string? callerEmail,
        bool byToken,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var contact = await db.PersonalContacts.AsNoTracking()
            .SingleOrDefaultAsync(x => x.Id == inv.InviteeContactId, cancellationToken)
            .ConfigureAwait(false);
        if (!byToken && !CanActAsInvitee(inv, contact, userId, callerEmail))
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.Forbidden,
                "This Utang invitation belongs to another recipient.",
                403);
        }

        if (inv.Status == "Declined")
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Success(ToInvitation(inv, null));
        }

        if (inv.Status != "Pending")
        {
            return ConsumerResult<ConsumerUtangInvitationDto>.Failure(
                ConsumerErrorCodes.Conflict,
                "Only pending invitations can be declined.",
                409);
        }

        inv.Status = "Declined";
        inv.DeclinedAtUtc = utcNow;
        inv.UpdatedAtUtc = utcNow;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return ConsumerResult<ConsumerUtangInvitationDto>.Success(ToInvitation(inv, null));
    }

    private static bool CanActAsInvitee(
        PersonalUtangInvitationRecord inv,
        PersonalContactRecord? contact,
        Guid userId,
        string? callerEmail)
    {
        if (contact is not null && (contact.LinkedUserIdentityId == userId || contact.ResolvedUserIdentityId == userId))
        {
            return true;
        }

        var normCaller = NormalizeEmailOrNull(callerEmail);
        return normCaller is not null
            && string.Equals(inv.InviteTargetNormalizedEmail, normCaller, StringComparison.OrdinalIgnoreCase);
    }

    private async Task<ConsumerContactDeleteEligibilityDto> ComputeContactDeleteEligibilityAsync(
        Guid ownerId,
        PersonalContactRecord contact,
        CancellationToken cancellationToken)
    {
        var reasons = new List<string>();
        if (contact.LinkedUserIdentityId is not null || contact.ConnectedAtUtc is not null)
        {
            reasons.Add("Contact has an active ExItS connection; unlink first.");
        }

        var pendingRequests = await db.PersonalConnectionRequests.AsNoTracking()
            .AnyAsync(x => x.RequesterContactId == contact.Id && x.Status == "Pending", cancellationToken)
            .ConfigureAwait(false);
        if (pendingRequests)
        {
            reasons.Add("Contact has a pending connection request.");
        }

        var relationships = await db.PersonalDebtRelationships.AsNoTracking()
            .Where(x => x.LedgerOwnerUserIdentityId == ownerId
                && (x.CreditorContactId == contact.Id || x.DebtorContactId == contact.Id))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var relIds = relationships.Select(x => x.Id).ToList();
        var activeCount = relationships.Count(x => x.Status == "Active");
        var settledCount = relationships.Count(x => x.Status == "Closed");
        var openBalance = relationships.Sum(x => Math.Abs(x.CurrentBalance));
        var receivableBalance = relationships
            .Where(x => x.DebtorContactId == contact.Id && x.CurrentBalance > 0m)
            .Sum(x => x.CurrentBalance);
        var payableBalance = relationships
            .Where(x => x.CreditorContactId == contact.Id && x.CurrentBalance > 0m)
            .Sum(x => x.CurrentBalance);

        var pendingEntries = relIds.Count == 0
            ? 0
            : await db.PersonalUtangEntries.AsNoTracking()
                .CountAsync(x => relIds.Contains(x.RelationshipId) && x.Status == "Pending", cancellationToken)
                .ConfigureAwait(false);
        var disputedEntries = relIds.Count == 0
            ? 0
            : await db.PersonalUtangEntries.AsNoTracking()
                .CountAsync(x => relIds.Contains(x.RelationshipId) && x.Status == "Disputed", cancellationToken)
                .ConfigureAwait(false);
        var activeReminders = relIds.Count == 0
            ? 0
            : await db.PersonalReminders.AsNoTracking()
                .CountAsync(x => relIds.Contains(x.DebtRelationshipId) && x.Status == "Scheduled", cancellationToken)
                .ConfigureAwait(false);

        if (activeCount > 0 || openBalance != 0m)
        {
            reasons.Add("Contact has active or unsettled Utang relationships.");
        }

        if (pendingEntries > 0 || disputedEntries > 0)
        {
            reasons.Add("Contact has pending or disputed Utang entries.");
        }

        if (activeReminders > 0)
        {
            reasons.Add("Contact has scheduled Utang reminders.");
        }

        return new ConsumerContactDeleteEligibilityDto(
            contact.Id,
            CanDelete: reasons.Count == 0,
            reasons,
            relationships.Count,
            activeCount,
            settledCount,
            openBalance,
            pendingEntries,
            disputedEntries,
            activeReminders,
            receivableBalance,
            payableBalance);
    }

    private async Task<(string Code, string Message)?> EnsureRelationshipMutableAsync(
        PersonalDebtRelationshipRecord relationship,
        CancellationToken cancellationToken)
    {
        if (await IsRelationshipReservedOrMigratedAsync(relationship, cancellationToken).ConfigureAwait(false))
        {
            return (ConsumerErrorCodes.UtangAlreadyMigrated, "Migrated or reserved debt relationships cannot be modified in Personal mode.");
        }

        if (!string.Equals(relationship.Status, "Active", StringComparison.OrdinalIgnoreCase))
        {
            return (ConsumerErrorCodes.Conflict, $"Relationship in status '{relationship.Status}' cannot be modified.");
        }

        return null;
    }

    private async Task<bool> IsRelationshipReservedOrMigratedAsync(
        PersonalDebtRelationshipRecord relationship,
        CancellationToken cancellationToken)
    {
        if (relationship.MigrationBatchId is not null
            || relationship.Status is "Archived" or "Transferred" or "ReservedForMigration")
        {
            return true;
        }

        return await db.PersonalUtangMigrationItems.AsNoTracking()
            .AnyAsync(
                x => x.SourceRecordId == relationship.Id
                    && (x.Status == "Reserved" || x.Status == "Applied" || x.Status == "InProgress"),
                cancellationToken)
            .ConfigureAwait(false);
    }

    private async Task CancelScheduledRemindersOnRelationshipAsync(
        Guid relationshipId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var reminders = await db.PersonalReminders
            .Where(x => x.DebtRelationshipId == relationshipId && x.Status == "Scheduled")
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var reminder in reminders)
        {
            reminder.Status = "Cancelled";
            reminder.NextDeliveryAtUtc = null;
            reminder.LeaseOwner = null;
            reminder.LeaseUntilUtc = null;
            reminder.UpdatedAtUtc = utcNow;
        }
    }

    private async Task<bool> CounterpartyReceivesSharedUtangAsync(
        Guid counterpartyUserId,
        Guid creatorUserId,
        CancellationToken cancellationToken)
    {
        var pref = await db.PersonalSharedUtangPreferences.AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.OwnerUserIdentityId == counterpartyUserId && x.CounterpartyUserIdentityId == creatorUserId,
                cancellationToken)
            .ConfigureAwait(false);
        return pref?.ReceiveSharedUtang ?? true;
    }

    private async Task MaybeNotifySharedCounterpartyAsync(
        Guid actorUserId,
        Guid counterpartyUserId,
        Guid relationshipId,
        string title,
        string preview,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var pref = await db.PersonalSharedUtangPreferences.AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.OwnerUserIdentityId == counterpartyUserId && x.CounterpartyUserIdentityId == actorUserId,
                cancellationToken)
            .ConfigureAwait(false);
        if (pref is not null && !pref.SharedUtangNotifications)
        {
            return;
        }

        var settings = await db.PersonalAccountSettings.AsNoTracking()
            .SingleOrDefaultAsync(x => x.UserIdentityId == counterpartyUserId, cancellationToken)
            .ConfigureAwait(false);
        if (settings is not null && !settings.InAppNotificationsEnabled)
        {
            return;
        }

        db.PersonalInAppNotifications.Add(new PersonalInAppNotificationRecord
        {
            Id = Guid.NewGuid(),
            RecipientUserIdentityId = counterpartyUserId,
            Title = title,
            Preview = preview,
            RelatedType = "PersonalDebtRelationship",
            RelatedId = relationshipId.ToString("D"),
            CreatedAtUtc = utcNow
        });
    }

    private async Task<bool> IsConnectedPairAsync(Guid userA, Guid userB, CancellationToken cancellationToken)
    {
        var direct = await db.PersonalContacts.AsNoTracking()
            .AnyAsync(
                x => x.OwnerUserIdentityId == userA
                    && !x.IsDeleted
                    && x.BlockedAtUtc == null
                    && x.LinkedUserIdentityId == userB,
                cancellationToken)
            .ConfigureAwait(false);
        if (direct)
        {
            return true;
        }

        var reverse = await db.PersonalContacts.AsNoTracking()
            .AnyAsync(
                x => x.OwnerUserIdentityId == userB
                    && !x.IsDeleted
                    && x.BlockedAtUtc == null
                    && x.LinkedUserIdentityId == userA,
                cancellationToken)
            .ConfigureAwait(false);
        return reverse;
    }

    private async Task<bool> IsEitherDirectionBlockedAsync(Guid userA, Guid userB, CancellationToken cancellationToken) =>
        await db.PersonalContacts.AsNoTracking()
            .AnyAsync(
                x => !x.IsDeleted
                    && x.BlockedAtUtc != null
                    && ((x.OwnerUserIdentityId == userA && (x.LinkedUserIdentityId == userB || x.ResolvedUserIdentityId == userB))
                        || (x.OwnerUserIdentityId == userB && (x.LinkedUserIdentityId == userA || x.ResolvedUserIdentityId == userA))),
                cancellationToken)
            .ConfigureAwait(false);

    private async Task UnlinkSymmetricInternalAsync(
        PersonalContactRecord contact,
        Guid ownerId,
        Guid peerId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        contact.LinkedUserIdentityId = null;
        contact.ConnectedAtUtc = null;
        contact.Status = ComputeContactStatus(contact);
        contact.UpdatedAtUtc = utcNow;

        var peerContacts = await db.PersonalContacts
            .Where(x => x.OwnerUserIdentityId == peerId
                && !x.IsDeleted
                && (x.LinkedUserIdentityId == ownerId || x.ResolvedUserIdentityId == ownerId))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var peerContact in peerContacts)
        {
            peerContact.LinkedUserIdentityId = null;
            peerContact.ConnectedAtUtc = null;
            peerContact.Status = ComputeContactStatus(peerContact);
            peerContact.UpdatedAtUtc = utcNow;
        }
    }

    private async Task RevokePendingRequestsBetweenAsync(
        Guid userA,
        Guid userB,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        var pending = await db.PersonalConnectionRequests
            .Where(x => x.Status == "Pending"
                && ((x.RequesterUserIdentityId == userA && x.TargetUserIdentityId == userB)
                    || (x.RequesterUserIdentityId == userB && x.TargetUserIdentityId == userA)))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var req in pending)
        {
            req.Status = "Revoked";
            req.RevokedAtUtc = utcNow;
            req.UpdatedAtUtc = utcNow;
        }
    }

    private async Task<List<Guid>> ClaimIdsAsync(
        string sql,
        string workerId,
        DateTimeOffset leaseUntil,
        DateTimeOffset utcNow,
        int take,
        CancellationToken cancellationToken)
    {
        var connection = db.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await db.Database.OpenConnectionAsync(cancellationToken).ConfigureAwait(false);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.Add(new NpgsqlParameter("worker", workerId));
        command.Parameters.Add(new NpgsqlParameter("leaseUntil", leaseUntil));
        command.Parameters.Add(new NpgsqlParameter("utcNow", utcNow));
        command.Parameters.Add(new NpgsqlParameter("take", take));
        var ids = new List<Guid>();
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            ids.Add(reader.GetGuid(0));
        }

        return ids;
    }

    private Task<ConsumerProfileDto> GetCallerProfileInternalAsync(
        ConsumerCallerContext caller,
        CancellationToken cancellationToken) =>
        GetProfileAsync(
            caller.UserId,
            caller.AccountProfileId,
            caller.Username,
            caller.DisplayName,
            caller.Email,
            cancellationToken,
            caller.PublicUserId,
            caller.QrPayload,
            caller.Phone,
            caller.FirstName,
            caller.LastName);

    private IQueryable<PersonalDebtRelationshipRecord> VisibleRelationships(Guid userId) =>
        db.PersonalDebtRelationships.Where(x =>
            x.LedgerOwnerUserIdentityId == userId
            || x.CreditorUserIdentityId == userId
            || x.DebtorUserIdentityId == userId);

    private Task<PersonalContactRecord?> OwnedContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken) =>
        db.PersonalContacts.SingleOrDefaultAsync(x => x.Id == contactId && x.OwnerUserIdentityId == ownerId, cancellationToken);

    private Task<PersonalContactRecord?> ActiveOwnedContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken) =>
        db.PersonalContacts.SingleOrDefaultAsync(
            x => x.Id == contactId && x.OwnerUserIdentityId == ownerId && !x.IsDeleted,
            cancellationToken);

    private Task<PersonalTodoRecord?> OwnedTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken) =>
        db.PersonalTodos.SingleOrDefaultAsync(x => x.Id == todoId && x.OwnerUserIdentityId == ownerId, cancellationToken);

    private async Task ClearPrimaryAsync(Guid userId, CancellationToken cancellationToken)
    {
        var primaries = await db.PersonalAddresses
            .Where(x => x.UserIdentityId == userId && x.IsPrimary)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);
        foreach (var address in primaries)
        {
            address.IsPrimary = false;
        }
    }

    // =========================================================================
    // PURE MAPPING & VALIDATION HELPERS
    // =========================================================================

    private static (int Skip, int Take) NormalizePaging(int? page, int? pageSize)
    {
        var take = Math.Clamp(pageSize ?? DefaultPageSize, 1, MaxPageSize);
        var effectivePage = Math.Max(page ?? 1, 1);
        return ((effectivePage - 1) * take, take);
    }

    private static bool CanSee(PersonalDebtRelationshipRecord relationship, Guid userId) =>
        relationship.LedgerOwnerUserIdentityId == userId
        || relationship.CreditorUserIdentityId == userId
        || relationship.DebtorUserIdentityId == userId;

    private static bool IsSharedLinked(PersonalDebtRelationshipRecord relationship) =>
        relationship.CreditorUserIdentityId is not null && relationship.DebtorUserIdentityId is not null;

    private static bool MatchesPerspective(ConsumerRelationshipDto dto, string perspective) =>
        perspective.Equals("lent", StringComparison.OrdinalIgnoreCase)
            ? dto.Perspective.Equals("lent", StringComparison.OrdinalIgnoreCase)
            : perspective.Equals("borrowed", StringComparison.OrdinalIgnoreCase)
                ? dto.Perspective.Equals("borrowed", StringComparison.OrdinalIgnoreCase)
                : true;

    private static Guid ResolveReminderRecipient(
        PersonalReminderRecord reminder,
        PersonalDebtRelationshipRecord relationship)
    {
        var isShared = IsSharedLinked(relationship);
        var counterparty = relationship.CreditorUserIdentityId == reminder.CreatedByUserIdentityId
            ? relationship.DebtorUserIdentityId
            : relationship.DebtorUserIdentityId == reminder.CreatedByUserIdentityId
                ? relationship.CreditorUserIdentityId
                : null;

        if (string.Equals(reminder.Audience, "Self", StringComparison.OrdinalIgnoreCase)
            || string.Equals(reminder.Audience, "Owner", StringComparison.OrdinalIgnoreCase))
        {
            return reminder.CreatedByUserIdentityId;
        }

        if (string.Equals(reminder.Audience, "Counterparty", StringComparison.OrdinalIgnoreCase)
            && isShared
            && counterparty is Guid cp
            && cp != Guid.Empty)
        {
            return cp;
        }

        if (reminder.Audience is null && isShared && counterparty is Guid defaultCp && defaultCp != Guid.Empty)
        {
            return defaultCp;
        }

        return reminder.CreatedByUserIdentityId;
    }

    private static string BuildMinimizedReminderPreview(string? message)
    {
        if (string.IsNullOrWhiteSpace(message))
        {
            return "You have a Personal Utang reminder.";
        }

        var scrubbed = CurrencyDigitsRegex.Replace(message, string.Empty);
        scrubbed = CollapseSpacesRegex.Replace(scrubbed, " ").Trim(' ', '-', ':', ',', '.');
        if (string.IsNullOrWhiteSpace(scrubbed))
        {
            return "You have a Personal Utang reminder.";
        }

        return Truncate(scrubbed, 120);
    }

    private static bool TryNormalizeScheduleType(string? raw, out string scheduleType)
    {
        scheduleType = "OneTime";
        if (string.IsNullOrWhiteSpace(raw))
        {
            return false;
        }

        var trimmed = raw.Trim();
        if (trimmed.Equals("OneTime", StringComparison.OrdinalIgnoreCase))
        {
            scheduleType = "OneTime";
            return true;
        }

        if (trimmed.Equals("BeforeDueDate", StringComparison.OrdinalIgnoreCase))
        {
            scheduleType = "BeforeDueDate";
            return true;
        }

        if (trimmed.Equals("OnDueDate", StringComparison.OrdinalIgnoreCase))
        {
            scheduleType = "OnDueDate";
            return true;
        }

        if (trimmed.Equals("RecurringOverdue", StringComparison.OrdinalIgnoreCase))
        {
            scheduleType = "RecurringOverdue";
            return true;
        }

        return false;
    }

    private static bool TryNormalizeAudience(
        string? raw,
        bool isSharedLedger,
        out string? normalizedAudience,
        out string? error)
    {
        normalizedAudience = null;
        error = null;
        if (string.IsNullOrWhiteSpace(raw))
        {
            normalizedAudience = isSharedLedger ? "Counterparty" : "Self";
            return true;
        }

        var trimmed = raw.Trim();
        if (trimmed.Equals("Self", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Owner", StringComparison.OrdinalIgnoreCase))
        {
            normalizedAudience = "Self";
            return true;
        }

        if (trimmed.Equals("Counterparty", StringComparison.OrdinalIgnoreCase))
        {
            if (!isSharedLedger)
            {
                error = "Counterparty reminder audience requires a shared ExItS ledger.";
                return false;
            }

            normalizedAudience = "Counterparty";
            return true;
        }

        error = "Reminder audience must be Self or Counterparty.";
        return false;
    }

    private static bool TrySignedDelta(
        RecordConsumerUtangEntryRequest request,
        out string canonicalType,
        out decimal signedDelta,
        out (string Code, string Message)? error)
    {
        canonicalType = string.Empty;
        signedDelta = 0m;
        error = null;

        var rawType = (request.EntryType ?? string.Empty).Trim();
        if (rawType.Equals("Loan", StringComparison.OrdinalIgnoreCase))
        {
            canonicalType = "Loan";
            if (request.Amount <= 0m)
            {
                error = (ConsumerErrorCodes.Validation, "Loan amount must be greater than zero.");
                return false;
            }

            if (string.IsNullOrWhiteSpace(request.Notes))
            {
                error = (ConsumerErrorCodes.NotesRequired, "A purpose / note is required for this Utang entry.");
                return false;
            }

            signedDelta = request.Amount;
            return true;
        }

        if (rawType.Equals("Payment", StringComparison.OrdinalIgnoreCase))
        {
            canonicalType = "Payment";
            if (request.Amount <= 0m)
            {
                error = (ConsumerErrorCodes.Validation, "Payment amount must be greater than zero.");
                return false;
            }

            signedDelta = -request.Amount;
            return true;
        }

        if (rawType.Equals("Adjustment", StringComparison.OrdinalIgnoreCase))
        {
            canonicalType = "Adjustment";
            if (string.IsNullOrWhiteSpace(request.Notes))
            {
                error = (ConsumerErrorCodes.NotesRequired, "A purpose / note is required for an adjustment entry.");
                return false;
            }

            var delta = request.AdjustmentDelta ?? 0m;
            if (delta == 0m)
            {
                error = (ConsumerErrorCodes.Validation, "AdjustmentDelta must be non-zero.");
                return false;
            }

            if (request.Amount <= 0m)
            {
                error = (ConsumerErrorCodes.Validation, "Amount must be greater than zero.");
                return false;
            }

            signedDelta = delta;
            return true;
        }

        error = (ConsumerErrorCodes.Validation, "Entry type must be Loan, Payment, or Adjustment.");
        return false;
    }

    private static bool TryNormalizeTodoFilter(string? raw, out string? status)
    {
        status = null;
        if (string.IsNullOrWhiteSpace(raw) || raw.Trim().Equals("all", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        var trimmed = raw.Trim();
        if (trimmed.Equals("active", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("open", StringComparison.OrdinalIgnoreCase))
        {
            status = "Open";
            return true;
        }

        if (trimmed.Equals("completed", StringComparison.OrdinalIgnoreCase))
        {
            status = "Completed";
            return true;
        }

        if (trimmed.Equals("cancelled", StringComparison.OrdinalIgnoreCase))
        {
            status = "Cancelled";
            return true;
        }

        return false;
    }

    private static bool TryValidateTodoPayload(
        string? title,
        string? notes,
        string? priorityRaw,
        string? relatedTypeRaw,
        Guid? relatedEntityId,
        out string canonicalPriority,
        out string? canonicalRelatedType,
        out string? error)
    {
        canonicalPriority = "None";
        canonicalRelatedType = null;
        error = null;

        if (string.IsNullOrWhiteSpace(title) || title.Trim().Length > 200)
        {
            error = "Title is required and must be at most 200 characters.";
            return false;
        }

        if (notes is { Length: > 2000 })
        {
            error = "Notes must be at most 2000 characters.";
            return false;
        }

        if (!string.IsNullOrWhiteSpace(priorityRaw))
        {
            var p = priorityRaw.Trim();
            canonicalPriority = p.ToLowerInvariant() switch
            {
                "none" => "None",
                "low" => "Low",
                "normal" => "Normal",
                "high" => "High",
                _ => string.Empty
            };
            if (canonicalPriority.Length == 0)
            {
                error = "Priority must be None, Low, Normal, or High.";
                return false;
            }
        }

        if (!string.IsNullOrWhiteSpace(relatedTypeRaw) && !relatedTypeRaw.Trim().Equals("None", StringComparison.OrdinalIgnoreCase))
        {
            var rt = relatedTypeRaw.Trim();
            canonicalRelatedType = rt.ToLowerInvariant() switch
            {
                "personalutangrelationship" => "PersonalUtangRelationship",
                "utangrelationship" => "PersonalUtangRelationship",
                "debtrelationship" => "PersonalUtangRelationship",
                "personalcontact" => "PersonalContact",
                "contact" => "PersonalContact",
                "customerorder" => "CustomerOrder",
                "organization" => "Organization",
                "business" => "Organization",
                _ => string.Empty
            };
            if (canonicalRelatedType.Length == 0)
            {
                error = "Related entity type is invalid.";
                return false;
            }

            if (relatedEntityId is null || relatedEntityId == Guid.Empty)
            {
                error = "Related entity id is required when a related entity type is set.";
                return false;
            }
        }

        return true;
    }

    private static bool TryNormalizeNotificationScope(string? raw, out string normalized)
    {
        normalized = "recent";
        if (string.IsNullOrWhiteSpace(raw) || raw.Trim().Equals("recent", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if (raw.Trim().Equals("archived", StringComparison.OrdinalIgnoreCase))
        {
            normalized = "archived";
            return true;
        }

        return false;
    }

    private static bool TryNormalizeAddressRequest(
        UpsertConsumerAddressRequest request,
        out (string AddressType, string Country, string AddressLine1, string? AddressLine2, string? Barangay, string CityMunicipality, string ProvinceState, string? PostalCode) normalized,
        out string? error)
    {
        normalized = default;
        error = null;

        var rawType = TrimOrNull(request.AddressType) ?? TrimOrNull(request.Label) ?? "Home";
        var addressType = rawType.ToLowerInvariant() switch
        {
            "home" => "Home",
            "work" => "Work",
            "delivery" => "Delivery",
            "other" => "Other",
            _ => "Home"
        };

        var country = TrimOrNull(request.Country) ?? TrimOrNull(request.CountryCode) ?? "PH";
        var line1 = TrimOrNull(request.AddressLine1);
        var city = TrimOrNull(request.CityMunicipality);
        var prov = TrimOrNull(request.ProvinceState);

        if (string.IsNullOrWhiteSpace(line1) || string.IsNullOrWhiteSpace(city) || string.IsNullOrWhiteSpace(prov))
        {
            error = "AddressLine1, CityMunicipality, and ProvinceState are required.";
            return false;
        }

        normalized = (
            addressType,
            country,
            line1,
            TrimOrNull(request.AddressLine2),
            TrimOrNull(request.Barangay),
            city,
            prov,
            TrimOrNull(request.PostalCode));
        return true;
    }

    private static bool TryNormalizeVisibility(string? input, string fallback, out string result)
    {
        if (string.IsNullOrWhiteSpace(input))
        {
            result = fallback;
            return true;
        }

        var t = input.Trim();
        if (t.Equals("Private", StringComparison.OrdinalIgnoreCase))
        {
            result = "Private";
            return true;
        }

        if (t.Equals("Connections", StringComparison.OrdinalIgnoreCase))
        {
            result = "Connections";
            return true;
        }

        if (t.Equals("Public", StringComparison.OrdinalIgnoreCase))
        {
            result = "Public";
            return true;
        }

        result = fallback;
        return false;
    }

    private static bool VisibilityAllows(string visibility, string audience) =>
        audience == "Self"
        || string.Equals(visibility, "Public", StringComparison.OrdinalIgnoreCase)
        || (audience == "Connections" && string.Equals(visibility, "Connections", StringComparison.OrdinalIgnoreCase));

    private static bool IncludesInlineAddress(UpdateConsumerProfileRequest request) =>
        request.Country is not null
        || request.AddressLine1 is not null
        || request.AddressLine2 is not null
        || request.Barangay is not null
        || request.CityMunicipality is not null
        || request.Province is not null
        || request.ProvinceState is not null
        || request.PostalCode is not null;

    private Task<PersonalUserProfileRecord?> LoadProfileMetadataAsync(Guid userId, CancellationToken cancellationToken) =>
        db.PersonalUserProfiles.AsNoTracking()
            .Where(x => x.UserIdentityId == userId)
            .Select(x => new PersonalUserProfileRecord
            {
                UserIdentityId = x.UserIdentityId,
                MiddleName = x.MiddleName,
                DateOfBirth = x.DateOfBirth,
                Gender = x.Gender,
                Nationality = x.Nationality,
                ProfilePhotoUrl = x.ProfilePhotoUrl,
                ProfilePhotoContentType = x.ProfilePhotoContentType,
                ProfilePhotoSizeBytes = x.ProfilePhotoSizeBytes,
                ProfilePhotoSha256 = x.ProfilePhotoSha256,
                ProfilePhotoUpdatedAtUtc = x.ProfilePhotoUpdatedAtUtc,
                AlternativeMobile = x.AlternativeMobile,
                ShowProfilePhoto = x.ShowProfilePhoto,
                ShowDisplayName = x.ShowDisplayName,
                ShowCity = x.ShowCity,
                ShowMobile = x.ShowMobile,
                ShowEmail = x.ShowEmail,
                CreatedAtUtc = x.CreatedAtUtc,
                UpdatedAtUtc = x.UpdatedAtUtc
            })
            .SingleOrDefaultAsync(cancellationToken);

    private static bool IsUniqueViolation(DbUpdateException ex, out string? constraintName)
    {
        if (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } pgEx)
        {
            constraintName = pgEx.ConstraintName;
            return true;
        }

        constraintName = null;
        return false;
    }

    private static bool IsDeclaredPhotoMimeCompatible(string? declaredContentType, string detectedContentType)
    {
        if (string.IsNullOrWhiteSpace(declaredContentType))
        {
            return true;
        }

        var mediaType = declaredContentType.Split(';')[0].Trim().ToLowerInvariant();
        if (mediaType is "" or "application/octet-stream")
        {
            return true;
        }

        if (mediaType == "image/jpg")
        {
            mediaType = "image/jpeg";
        }

        return string.Equals(mediaType, detectedContentType, StringComparison.OrdinalIgnoreCase);
    }

    private static bool TryDetectPhotoContentType(ReadOnlySpan<byte> content, out string contentType)
    {
        contentType = string.Empty;
        if (content.Length is 0 or > MaxProfilePhotoBytes)
        {
            return false;
        }

        if (content.Length >= 3 && content[0] == 0xFF && content[1] == 0xD8 && content[2] == 0xFF)
        {
            contentType = "image/jpeg";
            return true;
        }

        if (content.Length >= 16
            && content[0] == 0x89 && content[1] == 0x50 && content[2] == 0x4E && content[3] == 0x47
            && content[4] == 0x0D && content[5] == 0x0A && content[6] == 0x1A && content[7] == 0x0A
            && content[12] == (byte)'I' && content[13] == (byte)'H' && content[14] == (byte)'D' && content[15] == (byte)'R')
        {
            contentType = "image/png";
            return true;
        }

        if (content.Length >= 16
            && content[0] == (byte)'R' && content[1] == (byte)'I' && content[2] == (byte)'F' && content[3] == (byte)'F'
            && content[8] == (byte)'W' && content[9] == (byte)'E' && content[10] == (byte)'B' && content[11] == (byte)'P'
            && content[12] == (byte)'V' && content[13] == (byte)'P' && content[14] == (byte)'8')
        {
            contentType = "image/webp";
            return true;
        }

        return false;
    }

    private static string? NormalizeCurrencyCode(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return "PHP";
        }

        var trimmed = raw.Trim().ToUpperInvariant();
        return trimmed.Length == 3 && trimmed.All(char.IsAsciiLetter) ? trimmed : null;
    }

    private static string NormalizeFeatureCode(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return string.Empty;
        }

        var cleaned = raw.Trim().ToLowerInvariant();
        return cleaned switch
        {
            "personal.ad_free" => ConsumerCleanInitialization.AdFree,
            "personal.digital_records_extended" => ConsumerCleanInitialization.DigitalRecordsExtended,
            _ => cleaned
        };
    }

    private static string? NormalizeEmailOrNull(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
        {
            return null;
        }

        var trimmed = raw.Trim().ToLowerInvariant();
        var at = trimmed.IndexOf('@');
        return at > 0 && at < trimmed.Length - 1 && !trimmed.Contains(' ') ? trimmed : null;
    }

    private static string ComputeContactStatus(PersonalContactRecord record)
    {
        if (record.IsDeleted)
        {
            return "Deleted";
        }

        if (record.BlockedAtUtc is not null)
        {
            return "Blocked";
        }

        if (record.LinkedUserIdentityId is not null && record.ConnectedAtUtc is not null)
        {
            return "Connected";
        }

        if (record.ResolvedUserIdentityId is not null)
        {
            return "Identified";
        }

        return "Local";
    }

    private static PersonalUtangEntryRecord CreateEntry(
        Guid? entryId,
        PersonalDebtRelationshipRecord relationship,
        string entryType,
        decimal amount,
        decimal signedDelta,
        decimal balanceAfter,
        Guid userId,
        DateTimeOffset utcNow,
        string status,
        string? notes,
        DateTimeOffset? dueDateUtc,
        DateOnly? transactionDate,
        string intent,
        decimal? settlementSnapshot,
        string confirmationSource) =>
        new()
        {
            Id = entryId is Guid id && id != Guid.Empty ? id : Guid.NewGuid(),
            RelationshipId = relationship.Id,
            EntryType = entryType,
            Amount = amount,
            SignedDelta = signedDelta,
            BalanceAfter = balanceAfter,
            Notes = TrimOrNull(notes),
            DueDateUtc = dueDateUtc,
            TransactionDate = transactionDate,
            CreatedByUserIdentityId = userId,
            CreatedAtUtc = utcNow,
            Status = status,
            Intent = intent,
            SettlementBalanceSnapshot = settlementSnapshot,
            ConfirmationSource = confirmationSource
        };

    private static ConsumerProfileDto ToProfile(
        PersonalUserProfileRecord profile,
        Guid accountProfileId,
        string? username,
        string? displayName,
        string? email,
        IReadOnlyList<PersonalAddressRecord> addresses,
        string? publicUserId,
        string? qrPayload,
        string? phone,
        string? firstName,
        string? lastName)
    {
        var primary = addresses.FirstOrDefault(x => x.IsPrimary) ?? addresses.FirstOrDefault();
        var missingBase = new List<string>();
        if (string.IsNullOrWhiteSpace(displayName))
        {
            missingBase.Add("displayName");
        }

        if (string.IsNullOrWhiteSpace(email))
        {
            missingBase.Add("email");
        }

        var missingCustomer = new List<string>(missingBase);
        if (string.IsNullOrWhiteSpace(phone))
        {
            missingCustomer.Add("phone");
        }

        if (primary is null || string.IsNullOrWhiteSpace(primary.CityMunicipality) || string.IsNullOrWhiteSpace(primary.ProvinceState))
        {
            missingCustomer.Add("cityMunicipality");
        }

        var missingStaff = new List<string>(missingCustomer);
        if (string.IsNullOrWhiteSpace(firstName))
        {
            missingStaff.Add("firstName");
        }

        if (string.IsNullOrWhiteSpace(lastName))
        {
            missingStaff.Add("lastName");
        }

        if (primary is null || string.IsNullOrWhiteSpace(primary.AddressLine1))
        {
            missingStaff.Add("addressLine1");
        }

        var completedChecks = 4 - Math.Min(4, missingCustomer.Count);
        var completionPercent = completedChecks * 25;

        return new ConsumerProfileDto(
            profile.UserIdentityId,
            accountProfileId,
            username ?? string.Empty,
            displayName ?? string.Empty,
            email ?? string.Empty,
            "Personal",
            "Active",
            publicUserId,
            qrPayload ?? (string.IsNullOrWhiteSpace(publicUserId) ? null : $"exits://u/{publicUserId}"),
            phone,
            firstName,
            profile.MiddleName,
            lastName,
            profile.DateOfBirth?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            profile.Gender,
            profile.Nationality,
            profile.ProfilePhotoUrl,
            profile.AlternativeMobile,
            primary?.Country,
            primary?.AddressLine1,
            primary?.AddressLine2,
            primary?.Barangay,
            primary?.CityMunicipality,
            primary?.ProvinceState,
            primary?.PostalCode,
            primary?.IsPrimary ?? false,
            profile.ShowProfilePhoto,
            profile.ShowDisplayName,
            profile.ShowCity,
            profile.ShowMobile,
            profile.ShowEmail,
            completionPercent,
            missingBase,
            missingStaff,
            missingCustomer,
            addresses.Select(ToAddress).ToList());
    }

    private static ConsumerAddressDto ToAddress(PersonalAddressRecord record) =>
        new(
            record.Id,
            record.AddressType,
            record.Country,
            record.AddressLine1,
            record.AddressLine2,
            record.Barangay,
            record.CityMunicipality,
            record.ProvinceState,
            record.PostalCode,
            record.IsPrimary,
            record.Country.Length == 2 ? record.Country.ToUpperInvariant() : (record.Country.Equals("Philippines", StringComparison.OrdinalIgnoreCase) ? "PH" : null));

    private static ConsumerAccountSettingsDto ToSettings(PersonalAccountSettingsRecord settings) =>
        new(
            settings.UserIdentityId,
            settings.EmailNotificationsEnabled,
            settings.PushNotificationsEnabled,
            settings.InAppNotificationsEnabled,
            settings.ReminderNotificationsEnabled,
            settings.Version,
            settings.UpdatedAtUtc);

    private static ConsumerContactDto ToContact(PersonalContactRecord record) =>
        new(
            record.Id,
            record.DisplayName,
            record.Phone,
            record.Email,
            record.LinkedUserIdentityId,
            record.ResolvedUserIdentityId,
            record.ResolvedPublicUserId,
            record.ConnectedAtUtc,
            record.BlockedAtUtc,
            ComputeContactStatus(record),
            record.CreatedAtUtc,
            record.IsDeleted,
            record.DeletedAtUtc,
            MaskEmail(record.Email),
            MaskPhone(record.Phone));

    private static ConsumerRelationshipDto ToRelationship(
        PersonalDebtRelationshipRecord row,
        Guid userId,
        decimal? balanceOverride = null,
        string? shareOutcome = null)
    {
        var owner = row.LedgerOwnerUserIdentityId == userId;
        var lent = row.CreditorUserIdentityId == userId || (owner && row.DebtorContactId is not null);
        var isShared = IsSharedLinked(row);
        return new ConsumerRelationshipDto(
            row.Id,
            lent ? "lent" : "borrowed",
            row.CreditorUserIdentityId,
            row.CreditorContactId,
            row.DebtorUserIdentityId,
            row.DebtorContactId,
            row.CurrencyCode,
            balanceOverride ?? row.CurrentBalance,
            row.DueDateUtc,
            row.Status,
            row.AggregateVersion,
            row.UpdatedAtUtc,
            IsSharedLedger: isShared,
            IsPrivate: !isShared,
            row.LedgerOwnerUserIdentityId,
            IsLedgerOwner: owner,
            row.TransactionDate,
            ShareOutcome: shareOutcome);
    }

    private static ConsumerUtangEntryDto ToEntry(
        PersonalUtangEntryRecord row,
        PersonalDebtRelationshipRecord relationship,
        Guid viewerId)
    {
        var isShared = IsSharedLinked(relationship);
        var isPending = string.Equals(row.Status, "Pending", StringComparison.OrdinalIgnoreCase);
        var isActiveRel = string.Equals(relationship.Status, "Active", StringComparison.OrdinalIgnoreCase);
        var isLinkedParticipant = isShared
            && (relationship.CreditorUserIdentityId == viewerId || relationship.DebtorUserIdentityId == viewerId);
        var canCounterpartyResolve = isPending && isActiveRel && isLinkedParticipant && row.CreatedByUserIdentityId != viewerId;
        var canCancel = isPending && isActiveRel && row.CreatedByUserIdentityId == viewerId;
        var isSettlement = string.Equals(row.Intent, "Settlement", StringComparison.OrdinalIgnoreCase);

        return new ConsumerUtangEntryDto(
            row.Id,
            row.RelationshipId,
            row.EntryType,
            row.Amount,
            row.SignedDelta,
            row.BalanceAfter,
            row.Notes,
            row.DueDateUtc,
            row.CreatedByUserIdentityId,
            row.CreatedAtUtc,
            row.Status,
            row.Intent,
            row.TransactionDate,
            row.ResolvedByUserIdentityId,
            row.ResolvedAtUtc,
            row.DisputeReason,
            CanConfirm: canCounterpartyResolve,
            CanDispute: canCounterpartyResolve,
            CanCancel: canCancel,
            AffectsBalance: string.Equals(row.Status, "Confirmed", StringComparison.OrdinalIgnoreCase),
            IsSharedLedger: isShared,
            SettlementBalanceSnapshot: row.SettlementBalanceSnapshot,
            IsSettlement: isSettlement,
            ConfirmationSource: row.ConfirmationSource,
            WasAutoSynced: string.Equals(row.ConfirmationSource, "AutoPreference", StringComparison.OrdinalIgnoreCase));
    }

    private static ConsumerSharedUtangPreferenceDto ToSharedPreference(PersonalSharedUtangPreferenceRecord row) =>
        new(
            row.Id,
            row.OwnerUserIdentityId,
            row.CounterpartyUserIdentityId,
            row.ReceiveSharedUtang,
            row.AutoAcceptSharedUtang,
            row.SharedUtangNotifications,
            row.Version,
            row.UpdatedAtUtc);

    private static ConsumerUtangInvitationDto ToInvitation(PersonalUtangInvitationRecord row, string? acceptToken) =>
        new(
            row.Id,
            row.DebtRelationshipId,
            row.InviteeContactId,
            row.InvitedByUserIdentityId,
            MaskEmail(row.InviteTargetNormalizedEmail),
            row.Status,
            row.CreatedAtUtc,
            row.UpdatedAtUtc,
            row.ExpiresAtUtc,
            row.AcceptedAtUtc,
            row.DeclinedAtUtc,
            row.RevokedAtUtc,
            row.AcceptedByUserIdentityId,
            acceptToken);

    private static ConsumerTodoDto ToTodo(PersonalTodoRecord row) =>
        new(
            row.Id,
            row.OwnerUserIdentityId,
            row.Title,
            row.Notes,
            row.DueAtUtc,
            row.ReminderAtUtc,
            row.ReminderNotifiedAtUtc,
            row.Priority,
            row.Status,
            row.RelatedEntityType,
            row.RelatedEntityId,
            row.CreatedAtUtc,
            row.UpdatedAtUtc,
            row.CompletedAtUtc,
            row.Version);

    private static ConsumerReminderDto ToReminder(PersonalReminderRecord row) =>
        new(
            row.Id,
            row.DebtRelationshipId,
            row.CreatedByUserIdentityId,
            row.Audience,
            row.ScheduleType,
            row.Message,
            row.ScheduledForUtc,
            row.NextDeliveryAtUtc,
            row.Status,
            row.CreatedAtUtc,
            row.DeliveredAtUtc,
            row.DeliveryAttemptCount);

    private static ConsumerNotificationDto ToNotification(PersonalInAppNotificationRecord row) =>
        new(row.Id, row.RecipientUserIdentityId, row.Title, row.Preview, row.RelatedType, row.RelatedId, row.IsRead, row.CreatedAtUtc, row.ReadAtUtc);

    private static ConsumerBlockedBusinessDto ToBlock(PersonalOrganizationConnectionBlockRecord row, string displayName) =>
        new(row.Id, row.OrganizationId, displayName, row.Status, row.BlockedAtUtc, row.UnblockedAtUtc);

    private static ConsumerFeatureEntitlementDto ToFeatureEntitlement(PersonalFeatureEntitlementRecord row, DateTimeOffset asOfUtc) =>
        new(
            row.Id,
            row.PersonalUserId,
            row.FeatureCode,
            row.StartsAtUtc,
            row.EndsAtUtc,
            row.Status,
            row.GrantSource,
            row.CreatedAtUtc,
            IsActiveAtQueryTime: row.Status == "Active" && row.StartsAtUtc <= asOfUtc && (row.EndsAtUtc == null || row.EndsAtUtc > asOfUtc));

    private static ConsumerConnectionDto ToConnection(
        PersonalConnectionRequestRecord row,
        Guid viewerId,
        PersonalContactRecord? contact) =>
        new(
            row.Id,
            row.RequesterUserIdentityId,
            row.TargetUserIdentityId,
            row.RequesterContactId,
            contact?.DisplayName ?? "Someone",
            contact?.ResolvedPublicUserId,
            null,
            row.Status,
            row.CreatedAtUtc,
            row.UpdatedAtUtc,
            row.ExpiresAtUtc,
            row.AcceptedAtUtc,
            row.DeclinedAtUtc,
            row.RevokedAtUtc,
            row.RequesterUserIdentityId == viewerId ? "Sent" : "Received");

    private static string HashToken(string raw) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(raw))).ToLowerInvariant();

    private static string? MaskEmail(string? email)
    {
        if (string.IsNullOrWhiteSpace(email))
        {
            return null;
        }

        var at = email.IndexOf('@');
        if (at <= 1)
        {
            return "***";
        }

        return $"{email[0]}***{email[at..]}";
    }

    private static string? MaskPhone(string? phone)
    {
        if (string.IsNullOrWhiteSpace(phone) || phone.Length < 4)
        {
            return null;
        }

        return $"***{phone[^4..]}";
    }

    private static string Truncate(string value, int maxLength) =>
        value.Length <= maxLength ? value : value[..(maxLength - 3)] + "...";

    private static string? TrimOrNull(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

namespace ExItS.Platform.Domain.Personal;

public enum PersonalContactStatus
{
    Active,
    Archived
}

public enum PersonalConnectionRequestStatus
{
    Pending,
    Accepted,
    Declined,
    Revoked,
    Expired
}

public enum PersonalDebtRelationshipStatus
{
    Active,
    Closed,
    Archived,
    Transferred
}

public enum PersonalUtangSourceDisposition
{
    Retain,
    Archive,
    MarkTransferred
}

public enum PersonalUtangMigrationBatchStatus
{
    Previewed,
    Executed,
    Failed,
    ExecuteAccepted,
    DestinationCommitted,
    SourceDispositionApplied,
    DestinationUnknown,
    DestinationFailed,
    SourceDispositionFailed,
    Compensating,
    Compensated,
    NeedsManualReconcile
}

public enum PersonalUtangMigrationSourceType
{
    PersonalContact,
    PersonalDebtRelationship,
    PersonalUtangEntry
}

public enum PersonalUtangMigrationDestinationType
{
    BusinessCustomer,
    CreditCustomer,
    BusinessCreditOpeningBalance
}

public enum PersonalUtangMigrationItemStatus
{
    Previewed,
    Migrated,
    Skipped,
    Blocked,
    DestinationCommitted
}

public enum PersonalUtangEntryType
{
    Loan,
    Payment,
    Adjustment
}

/// <summary>
/// Distinguishes ordinary ledger payments from explicit full-balance settlement intent.
/// Settlement uses the existing Payment entry type — never a second ledger.
/// </summary>
public enum PersonalUtangEntryIntent
{
    Regular = 0,
    Settlement = 1
}

/// <summary>
/// Lifecycle of a personal utang ledger entry.
/// Only <see cref="Confirmed"/> entries affect relationship balance and dashboard totals.
/// </summary>
public enum PersonalUtangEntryStatus
{
    Pending,
    Confirmed,
    Disputed,
    Cancelled
}

/// <summary>
/// How a shared ledger entry became Confirmed.
/// Private entries use <see cref="None"/> (confirmed at record time without counterparty resolution).
/// </summary>
public enum PersonalUtangConfirmationSource
{
    None = 0,
    Manual = 1,
    RecipientAutoAccept = 2
}

public enum PersonalUtangInvitationStatus
{
    Pending,
    Accepted,
    Declined,
    Revoked,
    Expired
}

public enum PersonalReminderScheduleType
{
    OneTime,
    OnDueDate,
    BeforeDueDate,
    RecurringOverdue
}

/// <summary>
/// Who receives a scheduled Utang reminder. Null means a reminder created before this choice existed.
/// </summary>
public enum PersonalReminderAudience
{
    Self,
    Counterparty
}

public enum PersonalReminderStatus
{
    Scheduled,
    Delivered,
    Cancelled,
    Failed
}

public enum PersonalNotificationChannel
{
    InApp,
    Push,
    Email
}

public enum PersonalNotificationDeliveryStatus
{
    Queued,
    Delivered,
    Skipped,
    Failed
}

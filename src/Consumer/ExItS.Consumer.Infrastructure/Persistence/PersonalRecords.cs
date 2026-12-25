namespace ExItS.Consumer.Infrastructure.Persistence;

internal sealed class PersonalUserProfileRecord
{
    public Guid UserIdentityId { get; set; }
    public string? MiddleName { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public string? Gender { get; set; }
    public string? Nationality { get; set; }
    public string? ProfilePhotoUrl { get; set; }
    public byte[]? ProfilePhotoContent { get; set; }
    public string? ProfilePhotoContentType { get; set; }
    public int? ProfilePhotoSizeBytes { get; set; }
    public string? ProfilePhotoSha256 { get; set; }
    public DateTimeOffset? ProfilePhotoUpdatedAtUtc { get; set; }
    public string? AlternativeMobile { get; set; }
    public string ShowProfilePhoto { get; set; } = "Private";
    public string ShowDisplayName { get; set; } = "Connections";
    public string ShowCity { get; set; } = "Private";
    public string ShowMobile { get; set; } = "Private";
    public string ShowEmail { get; set; } = "Private";
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

internal sealed class PersonalAddressRecord
{
    public Guid Id { get; set; }
    public Guid UserIdentityId { get; set; }
    public string AddressType { get; set; } = "Home";
    public string Country { get; set; } = string.Empty;
    public string AddressLine1 { get; set; } = string.Empty;
    public string? AddressLine2 { get; set; }
    public string? Barangay { get; set; }
    public string CityMunicipality { get; set; } = string.Empty;
    public string ProvinceState { get; set; } = string.Empty;
    public string? PostalCode { get; set; }
    public bool IsPrimary { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

internal sealed class PersonalAccountSettingsRecord
{
    public Guid UserIdentityId { get; set; }
    public bool EmailNotificationsEnabled { get; set; }
    public bool PushNotificationsEnabled { get; set; }
    public bool InAppNotificationsEnabled { get; set; }
    public bool ReminderNotificationsEnabled { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public int Version { get; set; }
    public uint Xmin { get; set; }
}

internal sealed class PersonalContactRecord
{
    public Guid Id { get; set; }
    public Guid OwnerUserIdentityId { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Email { get; set; }
    public string? NormalizedEmail { get; private set; }
    public Guid? LinkedUserIdentityId { get; set; }
    public Guid? ResolvedUserIdentityId { get; set; }
    public string? ResolvedPublicUserId { get; set; }
    public DateTimeOffset? ConnectedAtUtc { get; set; }
    public DateTimeOffset? BlockedAtUtc { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsDeleted { get; set; }
    public DateTimeOffset? DeletedAtUtc { get; set; }
    public Guid? DeletedByUserId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public uint Xmin { get; set; }
}

internal sealed class PersonalConnectionRequestRecord
{
    public Guid Id { get; set; }
    public Guid RequesterUserIdentityId { get; set; }
    public Guid TargetUserIdentityId { get; set; }
    public Guid RequesterContactId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public DateTimeOffset ExpiresAtUtc { get; set; }
    public DateTimeOffset? AcceptedAtUtc { get; set; }
    public DateTimeOffset? DeclinedAtUtc { get; set; }
    public DateTimeOffset? RevokedAtUtc { get; set; }
    public Guid? RespondedByUserIdentityId { get; set; }
}

internal sealed class PersonalDebtRelationshipRecord
{
    public Guid Id { get; set; }
    public Guid LedgerOwnerUserIdentityId { get; set; }
    public Guid? CreditorUserIdentityId { get; set; }
    public Guid? CreditorContactId { get; set; }
    public Guid? DebtorUserIdentityId { get; set; }
    public Guid? DebtorContactId { get; set; }
    public string CurrencyCode { get; set; } = "PHP";
    public decimal CurrentBalance { get; set; }
    public DateTimeOffset? DueDateUtc { get; set; }
    public DateOnly? TransactionDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? DestinationOrganizationId { get; set; }
    public Guid? DestinationCreditCustomerId { get; set; }
    public Guid? MigrationBatchId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public int AggregateVersion { get; set; }
    public uint Xmin { get; set; }
}

internal sealed class PersonalUtangMigrationBatchRecord
{
    public Guid Id { get; set; }
    public Guid OwnerUserIdentityId { get; set; }
    public Guid DestinationOrganizationId { get; set; }
    public string DestinationProductCode { get; set; } = string.Empty;
    public string? IdempotencyKey { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTimeOffset EffectiveMigrationDateUtc { get; set; }
    public bool IncludeContact { get; set; }
    public bool IncludeOpeningBalance { get; set; }
    public bool IncludeSelectedHistory { get; set; }
    public bool IncludeDueDatesAndNotes { get; set; }
    public string SourceDisposition { get; set; } = string.Empty;
    public bool LinkedParticipantConsentAcknowledged { get; set; }
    public Guid ConfirmationToken { get; set; }
    public DateTimeOffset PreviewedAtUtc { get; set; }
    public DateTimeOffset? ExecutedAtUtc { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
}

internal sealed class PersonalUtangMigrationItemRecord
{
    public Guid Id { get; set; }
    public Guid BatchId { get; set; }
    public string SourceType { get; set; } = string.Empty;
    public Guid SourceRecordId { get; set; }
    public string? DestinationType { get; set; }
    public Guid? DestinationRecordId { get; set; }
    public decimal? OpeningBalanceAmount { get; set; }
    public string? CurrencyCode { get; set; }
    public string? NotesSnapshot { get; set; }
    public DateTimeOffset? DueDateUtc { get; set; }
    public string? HistoryEntryIdsCsv { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? BlockedReason { get; set; }
}

internal sealed class PersonalUtangEntryRecord
{
    public Guid Id { get; set; }
    public Guid RelationshipId { get; set; }
    public string EntryType { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal SignedDelta { get; set; }
    public decimal BalanceAfter { get; set; }
    public string? Notes { get; set; }
    public DateTimeOffset? DueDateUtc { get; set; }
    public DateOnly? TransactionDate { get; set; }
    public Guid CreatedByUserIdentityId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? ResolvedByUserIdentityId { get; set; }
    public DateTimeOffset? ResolvedAtUtc { get; set; }
    public string? DisputeReason { get; set; }
    public string Intent { get; set; } = "Regular";
    public decimal? SettlementBalanceSnapshot { get; set; }
    public string ConfirmationSource { get; set; } = "None";
}

internal sealed class PersonalSharedUtangPreferenceRecord
{
    public Guid Id { get; set; }
    public Guid OwnerUserIdentityId { get; set; }
    public Guid CounterpartyUserIdentityId { get; set; }
    public bool ReceiveSharedUtang { get; set; } = true;
    public bool AutoAcceptSharedUtang { get; set; }
    public bool SharedUtangNotifications { get; set; } = true;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public int Version { get; set; }
    public uint Xmin { get; set; }
}

internal sealed class PersonalUtangInvitationRecord
{
    public Guid Id { get; set; }
    public Guid DebtRelationshipId { get; set; }
    public Guid InviteeContactId { get; set; }
    public Guid InvitedByUserIdentityId { get; set; }
    public string? InviteTargetNormalizedEmail { get; set; }
    public string? InviteTargetPhone { get; set; }
    public string Status { get; set; } = string.Empty;
    public string TokenHash { get; set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public DateTimeOffset ExpiresAtUtc { get; set; }
    public DateTimeOffset? AcceptedAtUtc { get; set; }
    public DateTimeOffset? DeclinedAtUtc { get; set; }
    public DateTimeOffset? RevokedAtUtc { get; set; }
    public Guid? AcceptedByUserIdentityId { get; set; }
}

internal sealed class PersonalReminderRecord
{
    public Guid Id { get; set; }
    public Guid DebtRelationshipId { get; set; }
    public Guid CreatedByUserIdentityId { get; set; }
    public string? Audience { get; set; }
    public string ScheduleType { get; set; } = string.Empty;
    public string? Message { get; set; }
    public DateTimeOffset ScheduledForUtc { get; set; }
    public DateTimeOffset? NextDeliveryAtUtc { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public DateTimeOffset? DeliveredAtUtc { get; set; }
    public int DeliveryAttemptCount { get; set; }
    public string? LeaseOwner { get; set; }
    public DateTimeOffset? LeaseUntilUtc { get; set; }
}

internal sealed class PersonalInAppNotificationRecord
{
    public Guid Id { get; set; }
    public Guid RecipientUserIdentityId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Preview { get; set; } = string.Empty;
    public string RelatedType { get; set; } = string.Empty;
    public string? RelatedId { get; set; }
    public bool IsRead { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset? ReadAtUtc { get; set; }
}

internal sealed class PersonalNotificationDeliveryRecord
{
    public Guid Id { get; set; }
    public Guid? ReminderId { get; set; }
    public Guid? NotificationId { get; set; }
    public Guid RecipientUserIdentityId { get; set; }
    public string Channel { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string PreviewText { get; set; } = string.Empty;
    public DateTimeOffset AttemptedAtUtc { get; set; }
    public DateTimeOffset? DeliveredAtUtc { get; set; }
    public string? FailureReason { get; set; }
    public string? DeliveryKey { get; set; }
}

internal sealed class PersonalFeatureDefinitionRecord
{
    public string FeatureCode { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int? RewardPointsPrice { get; set; }
    public int? DefaultEntitlementDurationDays { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
}

internal sealed class PersonalFeatureEntitlementRecord
{
    public Guid Id { get; set; }
    public Guid PersonalUserId { get; set; }
    public string FeatureCode { get; set; } = string.Empty;
    public DateTimeOffset StartsAtUtc { get; set; }
    public DateTimeOffset? EndsAtUtc { get; set; }
    public string Status { get; set; } = string.Empty;
    public string GrantSource { get; set; } = string.Empty;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset? RevokedAtUtc { get; set; }
    public string? RevocationReason { get; set; }
}

internal sealed class PersonalRewardBalanceRecord
{
    public Guid PersonalUserId { get; set; }
    public int AvailablePoints { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public int Version { get; set; }
    public uint Xmin { get; set; }
}

internal sealed class PersonalRewardTransactionRecord
{
    public Guid Id { get; set; }
    public Guid PersonalUserId { get; set; }
    public string TransactionType { get; set; } = string.Empty;
    public int Points { get; set; }
    public int SignedDelta { get; set; }
    public int BalanceAfter { get; set; }
    public string Source { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public string? ReferenceId { get; set; }
    public string? IdempotencyKey { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
}

internal sealed class PersonalRewardClaimRecord
{
    public Guid Id { get; set; }
    public Guid PersonalUserId { get; set; }
    public string ClaimType { get; set; } = string.Empty;
    public string ClaimKey { get; set; } = string.Empty;
    public int PointsAwarded { get; set; }
    public Guid RewardTransactionId { get; set; }
    public DateTimeOffset ClaimedAtUtc { get; set; }
}

internal sealed class PersonalTodoRecord
{
    public Guid Id { get; set; }
    public Guid OwnerUserIdentityId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTimeOffset? DueAtUtc { get; set; }
    public DateTimeOffset? ReminderAtUtc { get; set; }
    public DateTimeOffset? ReminderNotifiedAtUtc { get; set; }
    public string Priority { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? RelatedEntityType { get; set; }
    public Guid? RelatedEntityId { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public DateTimeOffset? CompletedAtUtc { get; set; }
    public int Version { get; set; }
    public uint Xmin { get; set; }
    public string? LeaseOwner { get; set; }
    public DateTimeOffset? LeaseUntilUtc { get; set; }
    public int ReminderDeliveryAttemptCount { get; set; }
}

internal sealed class PersonalOrganizationConnectionBlockRecord
{
    public Guid Id { get; set; }
    public Guid PersonalUserIdentityId { get; set; }
    public Guid OrganizationId { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTimeOffset BlockedAtUtc { get; set; }
    public DateTimeOffset UpdatedAtUtc { get; set; }
    public DateTimeOffset? UnblockedAtUtc { get; set; }
    public Guid? SourceCustomerLinkRequestId { get; set; }
    public uint Xmin { get; set; }
}

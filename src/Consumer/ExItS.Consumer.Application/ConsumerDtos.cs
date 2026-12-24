namespace ExItS.Consumer.Application;

public sealed record ConsumerDashboardDto(
    Guid UserIdentityId,
    Guid AccountProfileId,
    string AccountClass,
    bool UtangAvailable,
    int ContactCount,
    int ActiveRelationshipCount,
    decimal TotalLentBalance,
    decimal TotalBorrowedBalance,
    int PendingConfirmationCount,
    decimal SharedWithMeLentBalance = 0m,
    decimal SharedWithMeBorrowedBalance = 0m,
    int SharedWithMeActiveCount = 0,
    bool IdentityAvailable = true,
    bool OrdersAvailable = false);

public sealed record ConsumerProfileDto(
    Guid UserIdentityId,
    Guid AccountProfileId,
    string? Username,
    string? DisplayName,
    string? Email,
    string AccountClass,
    string Status,
    string? MiddleName,
    string? DateOfBirth,
    string? Gender,
    string? Nationality,
    string? ProfilePhotoUrl,
    string? AlternativeMobile,
    string ShowProfilePhoto,
    string ShowDisplayName,
    string ShowCity,
    string ShowMobile,
    string ShowEmail,
    IReadOnlyList<ConsumerAddressDto> Addresses);

public sealed record ConsumerAddressDto(
    Guid Id,
    string AddressType,
    string Country,
    string AddressLine1,
    string? AddressLine2,
    string? Barangay,
    string CityMunicipality,
    string ProvinceState,
    string? PostalCode,
    bool IsPrimary);

public sealed record UpsertConsumerAddressRequest(
    string AddressType,
    string Country,
    string AddressLine1,
    string? AddressLine2,
    string? Barangay,
    string CityMunicipality,
    string ProvinceState,
    string? PostalCode,
    bool IsPrimary);

public sealed record UpdateConsumerProfileRequest(
    string? MiddleName,
    string? DateOfBirth,
    string? Gender,
    string? Nationality,
    string? AlternativeMobile,
    string? ShowProfilePhoto,
    string? ShowDisplayName,
    string? ShowCity,
    string? ShowMobile,
    string? ShowEmail);

public sealed record ConsumerAccountSettingsDto(
    Guid UserIdentityId,
    bool EmailNotificationsEnabled,
    bool PushNotificationsEnabled,
    bool InAppNotificationsEnabled,
    bool ReminderNotificationsEnabled,
    int Version);

public sealed record UpdateConsumerAccountSettingsRequest(
    bool EmailNotificationsEnabled,
    bool PushNotificationsEnabled,
    bool InAppNotificationsEnabled,
    bool ReminderNotificationsEnabled,
    int? ExpectedVersion);

public sealed record ConsumerContactDto(
    Guid Id,
    string DisplayName,
    string? Phone,
    string? Email,
    Guid? LinkedUserIdentityId,
    Guid? ResolvedUserIdentityId,
    string? ResolvedPublicUserId,
    DateTimeOffset? ConnectedAtUtc,
    DateTimeOffset? BlockedAtUtc,
    string Status,
    DateTimeOffset CreatedAtUtc,
    bool IsDeleted,
    DateTimeOffset? DeletedAtUtc);

public sealed record CreateConsumerContactRequest(
    string DisplayName,
    string? Phone,
    string? Email,
    Guid? ContactId = null);

public sealed record UpdateConsumerContactRequest(string DisplayName, string? Phone, string? Email);

public sealed record ConsumerRelationshipDto(
    Guid Id,
    string Perspective,
    Guid? CreditorUserIdentityId,
    Guid? CreditorContactId,
    Guid? DebtorUserIdentityId,
    Guid? DebtorContactId,
    string CurrencyCode,
    decimal CurrentBalance,
    DateTimeOffset? DueDateUtc,
    string Status,
    int Version,
    DateTimeOffset UpdatedAtUtc,
    bool IsSharedLedger,
    bool IsPrivate,
    Guid LedgerOwnerUserIdentityId,
    bool IsLedgerOwner,
    DateOnly? TransactionDate);

public sealed record CreateConsumerRelationshipRequest(
    Guid? CreditorUserIdentityId,
    Guid? CreditorContactId,
    Guid? DebtorUserIdentityId,
    Guid? DebtorContactId,
    string? CurrencyCode,
    DateTimeOffset? DueDateUtc,
    decimal? InitialLoanAmount,
    string? InitialLoanNotes,
    DateOnly? TransactionDate = null,
    Guid? RelationshipId = null,
    Guid? InitialLoanEntryId = null,
    bool ShareWithCounterparty = false);

public sealed record ConsumerUtangEntryDto(
    Guid Id,
    Guid RelationshipId,
    string EntryType,
    decimal Amount,
    decimal SignedDelta,
    decimal BalanceAfter,
    string? Notes,
    DateTimeOffset? DueDateUtc,
    Guid CreatedByUserIdentityId,
    DateTimeOffset CreatedAtUtc,
    string Status,
    string Intent,
    DateOnly? TransactionDate);

public sealed record RecordConsumerUtangEntryRequest(
    string EntryType,
    decimal Amount,
    decimal? AdjustmentDelta,
    int? ExpectedVersion,
    string? Notes,
    DateTimeOffset? DueDateUtc,
    DateOnly? TransactionDate = null,
    Guid? EntryId = null);

public sealed record ConsumerTodoDto(
    Guid Id,
    Guid OwnerUserIdentityId,
    string Title,
    string? Notes,
    DateTimeOffset? DueAtUtc,
    DateTimeOffset? ReminderAtUtc,
    DateTimeOffset? ReminderNotifiedAtUtc,
    string Priority,
    string Status,
    string? RelatedEntityType,
    Guid? RelatedEntityId,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc,
    DateTimeOffset? CompletedAtUtc,
    int Version);

public sealed record CreateConsumerTodoRequest(
    string Title,
    string? Notes,
    DateTimeOffset? DueAtUtc,
    DateTimeOffset? ReminderAtUtc,
    string? Priority,
    string? RelatedEntityType,
    Guid? RelatedEntityId);

public sealed record UpdateConsumerTodoRequest(
    string Title,
    string? Notes,
    DateTimeOffset? DueAtUtc,
    DateTimeOffset? ReminderAtUtc,
    string? Priority,
    string? RelatedEntityType,
    Guid? RelatedEntityId,
    int? ExpectedVersion);

public sealed record ConsumerTodoVersionRequest(int? ExpectedVersion);

public sealed record ConsumerReminderDto(
    Guid Id,
    Guid DebtRelationshipId,
    Guid CreatedByUserIdentityId,
    string? Audience,
    string ScheduleType,
    string? Message,
    DateTimeOffset ScheduledForUtc,
    DateTimeOffset? NextDeliveryAtUtc,
    string Status,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset? DeliveredAtUtc,
    int DeliveryAttemptCount);

public sealed record CreateConsumerReminderRequest(
    string ScheduleType,
    DateTimeOffset ScheduledForUtc,
    string? Message,
    string? Audience);

public sealed record ConsumerNotificationDto(
    Guid Id,
    Guid RecipientUserIdentityId,
    string Title,
    string Preview,
    string RelatedType,
    string? RelatedId,
    bool IsRead,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset? ReadAtUtc);

public sealed record ConsumerBlockedBusinessDto(
    Guid Id,
    Guid OrganizationId,
    string Status,
    DateTimeOffset BlockedAtUtc,
    DateTimeOffset? UnblockedAtUtc);

public sealed record ConsumerFeatureActiveDto(string FeatureCode, bool Active, DateTimeOffset? EndsAtUtc);

public sealed record ConsumerRewardBalanceDto(Guid PersonalUserId, int AvailablePoints, int Version);

public sealed record ConsumerLifecycleDto(
    Guid UserIdentityId,
    string LoginAuthority,
    string ConsumerRetention,
    bool CascadeDelete,
    bool MutationAllowed,
    string Status);

public sealed record ConsumerConnectionDto(
    Guid Id,
    Guid RequesterUserIdentityId,
    Guid TargetUserIdentityId,
    Guid RequesterContactId,
    string RequesterDisplayName,
    string? RequesterPublicUserId,
    string? TargetPublicUserId,
    string Status,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc,
    DateTimeOffset ExpiresAtUtc,
    DateTimeOffset? AcceptedAtUtc,
    DateTimeOffset? DeclinedAtUtc,
    DateTimeOffset? RevokedAtUtc,
    string Direction);

public sealed record ConsumerDeliveryAuditDto(
    Guid Id,
    Guid? ReminderId,
    Guid? NotificationId,
    Guid RecipientUserIdentityId,
    string Channel,
    string Status,
    string PreviewText,
    DateTimeOffset AttemptedAtUtc,
    DateTimeOffset? DeliveredAtUtc,
    string? FailureReason);

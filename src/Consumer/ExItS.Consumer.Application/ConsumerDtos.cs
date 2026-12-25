namespace ExItS.Consumer.Application;

public sealed record ConsumerCurrencySummaryDto(
    string CurrencyCode,
    decimal TotalLentBalance,
    decimal TotalBorrowedBalance,
    decimal SharedWithMeLentBalance,
    decimal SharedWithMeBorrowedBalance,
    int ActiveRelationshipCount,
    int SharedWithMeActiveCount);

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
    bool OrdersAvailable = false,
    string PrimaryCurrencyCode = "PHP",
    IReadOnlyList<ConsumerCurrencySummaryDto>? CurrencySummaries = null);

public sealed record ConsumerProfileDto(
    Guid UserIdentityId,
    Guid AccountProfileId,
    string Username,
    string DisplayName,
    string Email,
    string AccountClass,
    string Status,
    string? PublicUserId,
    string? QrPayload,
    string? Phone,
    string? FirstName,
    string? MiddleName,
    string? LastName,
    string? DateOfBirth,
    string? Gender,
    string? Nationality,
    string? ProfilePhotoUrl,
    string? AlternativeMobile,
    string? Country,
    string? AddressLine1,
    string? AddressLine2,
    string? Barangay,
    string? CityMunicipality,
    string? ProvinceState,
    string? PostalCode,
    bool IsPrimary,
    string ShowProfilePhoto,
    string ShowDisplayName,
    string ShowCity,
    string ShowMobile,
    string ShowEmail,
    int CompletionPercent,
    IReadOnlyList<string> MissingForBase,
    IReadOnlyList<string> MissingForStaff,
    IReadOnlyList<string> MissingForCustomer,
    IReadOnlyList<ConsumerAddressDto> Addresses)
{
    public string? Province => ProvinceState;
}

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
    bool IsPrimary,
    string? CountryCode = null);

public sealed record UpsertConsumerAddressRequest(
    string? AddressType = "Home",
    string? Country = null,
    string? AddressLine1 = null,
    string? AddressLine2 = null,
    string? Barangay = null,
    string? CityMunicipality = null,
    string? ProvinceState = null,
    string? PostalCode = null,
    bool IsPrimary = false,
    string? Label = null,
    string? CountryCode = null);

public sealed record UpdateConsumerProfileRequest(
    string? DisplayName = null,
    string? FirstName = null,
    string? MiddleName = null,
    string? LastName = null,
    string? Phone = null,
    string? AlternativeMobile = null,
    string? DateOfBirth = null,
    string? Gender = null,
    string? Nationality = null,
    string? ProfilePhotoUrl = null,
    string? Country = null,
    string? AddressLine1 = null,
    string? AddressLine2 = null,
    string? Barangay = null,
    string? CityMunicipality = null,
    string? Province = null,
    string? ProvinceState = null,
    string? PostalCode = null,
    string? ShowProfilePhoto = null,
    string? ShowDisplayName = null,
    string? ShowCity = null,
    string? ShowMobile = null,
    string? ShowEmail = null,
    bool ClearDateOfBirth = false);

public sealed record ConsumerConnectionProfileDto(
    Guid UserIdentityId,
    string? PublicUserId,
    string? Username,
    string? DisplayName,
    string? ProfilePhotoUrl,
    string? CityMunicipality,
    string? MobileNumber,
    string? Email);

public sealed record ConsumerAccountSettingsDto(
    Guid UserIdentityId,
    bool EmailNotificationsEnabled,
    bool PushNotificationsEnabled,
    bool InAppNotificationsEnabled,
    bool ReminderNotificationsEnabled,
    int Version,
    DateTimeOffset UpdatedAtUtc);

public sealed record UpdateConsumerAccountSettingsRequest(
    bool EmailNotificationsEnabled,
    bool PushNotificationsEnabled,
    bool InAppNotificationsEnabled,
    bool ReminderNotificationsEnabled,
    int? ExpectedVersion = null);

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
    DateTimeOffset? DeletedAtUtc,
    string? LinkedMaskedEmail = null,
    string? LinkedMaskedPhone = null)
{
    public string? PublicUserId => ResolvedPublicUserId;
}

public sealed record CreateConsumerContactRequest(
    string DisplayName,
    string? Phone,
    string? Email,
    Guid? ContactId = null,
    Guid? LinkedUserIdentityId = null,
    string? PublicUserId = null,
    Guid? ResolvedUserIdentityId = null,
    string? ResolvedPublicUserId = null,
    string? QrPayload = null,
    string? PublicUserIdOrQrPayload = null);

public sealed record UpdateConsumerContactRequest(
    string DisplayName,
    string? Phone,
    string? Email,
    string? PublicUserId = null,
    Guid? ResolvedUserIdentityId = null,
    string? ResolvedPublicUserId = null,
    string? QrPayload = null,
    string? PublicUserIdOrQrPayload = null);

public sealed record LinkConsumerContactRequest(
    string? PublicUserId = null,
    Guid? LinkedUserIdentityId = null,
    string? QrPayload = null,
    string? PublicUserIdOrQrPayload = null);

public sealed record ConsumerContactDeleteEligibilityDto(
    Guid ContactId,
    bool CanDelete,
    IReadOnlyList<string> BlockingReasons,
    int RelationshipCount,
    int ActiveRelationshipCount,
    int SettledRelationshipCount,
    decimal TotalOpenBalance,
    int PendingConfirmationCount,
    int DisputedEntryCount,
    int ActiveReminderCount,
    decimal ReceivableBalance = 0m,
    decimal PayableBalance = 0m)
{
    public bool Allowed => CanDelete;
    public string? BlockReason => BlockingReasons.FirstOrDefault();
    public int OpenRecordCount => ActiveRelationshipCount;
}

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
    bool IsSharedLedger = false,
    bool IsPrivate = true,
    Guid LedgerOwnerUserIdentityId = default,
    bool IsLedgerOwner = true,
    DateOnly? TransactionDate = null,
    string? ShareOutcome = null);

public sealed record ConsumerUtangBalanceDto(
    Guid RelationshipId,
    decimal CurrentBalance,
    string CurrencyCode,
    int Version,
    DateTimeOffset UpdatedAtUtc)
{
    public Guid Id => RelationshipId;
}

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
    string Intent = "Regular",
    DateOnly? TransactionDate = null,
    Guid? ResolvedByUserIdentityId = null,
    DateTimeOffset? ResolvedAtUtc = null,
    string? DisputeReason = null,
    bool CanConfirm = false,
    bool CanDispute = false,
    bool CanCancel = false,
    bool AffectsBalance = true,
    bool IsSharedLedger = false,
    decimal? SettlementBalanceSnapshot = null,
    bool IsSettlement = false,
    string ConfirmationSource = "None",
    bool WasAutoSynced = false);

public sealed record RecordConsumerUtangEntryRequest(
    string EntryType,
    decimal Amount,
    decimal? AdjustmentDelta = null,
    int? ExpectedVersion = null,
    string? Notes = null,
    DateTimeOffset? DueDateUtc = null,
    DateOnly? TransactionDate = null,
    Guid? EntryId = null);

public sealed record SettleConsumerRelationshipRequest(
    int? ExpectedVersion = null,
    Guid? SettlementEntryId = null,
    string? Notes = null,
    Guid? EntryId = null);

public sealed record SettleConsumerRelationshipResultDto(
    string Outcome,
    ConsumerRelationshipDto Relationship,
    ConsumerUtangEntryDto? SettlementEntry)
{
    public Guid Id => Relationship.Id;
    public decimal CurrentBalance => Relationship.CurrentBalance;
    public string Status => Relationship.Status;
    public int Version => Relationship.Version;
}

public sealed record CloseConsumerRelationshipResultDto(
    string Outcome,
    ConsumerRelationshipDto Relationship)
{
    public Guid Id => Relationship.Id;
    public decimal CurrentBalance => Relationship.CurrentBalance;
    public string Status => Relationship.Status;
    public int Version => Relationship.Version;
}

public sealed record ConsumerSharedUtangPreferenceDto(
    Guid Id,
    Guid OwnerUserIdentityId,
    Guid CounterpartyUserIdentityId,
    bool ReceiveSharedUtang,
    bool AutoAcceptSharedUtang,
    bool SharedUtangNotifications,
    int Version,
    DateTimeOffset UpdatedAtUtc);

public sealed record UpdateConsumerSharedUtangPreferenceRequest(
    bool ReceiveSharedUtang,
    bool AutoAcceptSharedUtang,
    bool SharedUtangNotifications,
    int? ExpectedVersion = null);

public sealed record ConsumerUtangInvitationDto(
    Guid Id,
    Guid DebtRelationshipId,
    Guid InviteeContactId,
    Guid InvitedByUserIdentityId,
    string? InviteTargetEmailMasked,
    string Status,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc,
    DateTimeOffset ExpiresAtUtc,
    DateTimeOffset? AcceptedAtUtc,
    DateTimeOffset? DeclinedAtUtc,
    DateTimeOffset? RevokedAtUtc,
    Guid? AcceptedByUserIdentityId,
    string? AcceptToken);

public sealed record CreateConsumerUtangInvitationRequest(Guid InviteeContactId);

public sealed record ConsumerUtangInvitationTokenRequest(string Token);

public sealed record ConsumerUtangInvitationIdRequest(Guid InvitationId);

public sealed record ConsumerUtangInvitationAcceptResultDto(
    Guid InvitationId,
    Guid DebtRelationshipId,
    Guid LinkedContactId,
    Guid LinkedUserIdentityId,
    bool CreatedOrganizationMembership,
    bool GrantedProductRole);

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
    string? Notes = null,
    DateTimeOffset? DueAtUtc = null,
    DateTimeOffset? ReminderAtUtc = null,
    string? Priority = null,
    string? RelatedEntityType = null,
    Guid? RelatedEntityId = null);

public sealed record UpdateConsumerTodoRequest(
    string Title,
    string? Notes = null,
    DateTimeOffset? DueAtUtc = null,
    DateTimeOffset? ReminderAtUtc = null,
    string? Priority = null,
    string? RelatedEntityType = null,
    Guid? RelatedEntityId = null,
    int? ExpectedVersion = null);

public sealed record ConsumerTodoVersionRequest(int? ExpectedVersion = null);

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
    string? Message = null,
    string? Audience = null);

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

public sealed record ConsumerNotificationPageDto(
    IReadOnlyList<ConsumerNotificationDto> Items,
    int TotalCount,
    int Page,
    int PageSize);

public sealed record ConsumerNotificationUnreadCountDto(int UnreadCount)
{
    public int Count => UnreadCount;
}

public sealed record ConsumerBlockedBusinessDto(
    Guid Id,
    Guid OrganizationId,
    string OrganizationDisplayName,
    string Status,
    DateTimeOffset BlockedAtUtc,
    DateTimeOffset? UnblockedAtUtc);

public sealed record ConsumerFeatureActiveDto(
    Guid PersonalUserId,
    string FeatureCode,
    bool IsActive,
    DateTimeOffset? EndsAtUtc)
{
    public bool Active => IsActive;
}

public sealed record ConsumerFeatureEntitlementDto(
    Guid Id,
    Guid PersonalUserId,
    string FeatureCode,
    DateTimeOffset StartsAtUtc,
    DateTimeOffset? EndsAtUtc,
    string Status,
    string GrantSource,
    DateTimeOffset CreatedAtUtc,
    bool IsActiveAtQueryTime);

public sealed record RedeemConsumerFeatureResultDto(
    Guid PersonalUserId,
    string FeatureCode,
    bool AlreadyActive,
    int? PointsDebited,
    int AvailablePoints,
    ConsumerFeatureEntitlementDto? Entitlement);

public sealed record ConsumerRewardBalanceDto(Guid PersonalUserId, int AvailablePoints, int Version);

public sealed record ConsumerRewardTransactionDto(
    Guid Id,
    Guid PersonalUserId,
    string TransactionType,
    int Points,
    int SignedDelta,
    int BalanceAfter,
    string Source,
    string? Reason,
    string? ReferenceId,
    DateTimeOffset CreatedAtUtc);

public sealed record ConsumerRewardActivityPageDto(
    Guid PersonalUserId,
    IReadOnlyList<ConsumerRewardTransactionDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    bool HasMore);

public sealed record ConsumerAdEligibilityDto(
    Guid PersonalUserId,
    bool Eligible,
    bool AdFreeActive,
    bool ProviderConfigured,
    string? ReasonCode,
    string? ReasonMessage)
{
    public bool AdFree => AdFreeActive;
}

public sealed record ClaimConsumerAdRewardRequest(string ClaimKey);

public sealed record ConsumerAdRewardClaimResultDto(
    Guid PersonalUserId,
    string ClaimType,
    string ClaimKey,
    bool AlreadyClaimed,
    int PointsAwarded,
    int AvailablePoints,
    Guid RewardTransactionId,
    DateTimeOffset ClaimedAtUtc);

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

public sealed record ConsumerProfilePhotoFile(string ContentType, byte[] Content);

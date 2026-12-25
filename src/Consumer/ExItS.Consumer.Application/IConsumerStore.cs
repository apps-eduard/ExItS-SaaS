using ExItS.Consumer.Application.Identity;

namespace ExItS.Consumer.Application;

public interface IConsumerStore
{
    Task EnsureProfileAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<ConsumerProfileDto> GetProfileAsync(
        Guid userId,
        Guid accountProfileId,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken,
        string? publicUserId = null,
        string? qrPayload = null,
        string? phone = null,
        string? firstName = null,
        string? lastName = null);

    Task<ConsumerResult<ConsumerProfileDto>> UpdateProfileAsync(
        Guid userId,
        Guid accountProfileId,
        UpdateConsumerProfileRequest request,
        DateTimeOffset utcNow,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken,
        string? publicUserId = null,
        string? qrPayload = null,
        string? phone = null,
        string? firstName = null,
        string? lastName = null);

    Task<ConsumerResult<ConsumerProfileDto>> UploadProfilePhotoAsync(
        Guid userId,
        Guid accountProfileId,
        byte[] content,
        DateTimeOffset utcNow,
        string? username,
        string? displayName,
        string? email,
        CancellationToken cancellationToken,
        string? publicUserId = null,
        string? qrPayload = null,
        string? phone = null,
        string? firstName = null,
        string? lastName = null,
        string? declaredContentType = null);

    Task<ConsumerProfilePhotoFile?> ReadProfilePhotoAsync(Guid userId, CancellationToken cancellationToken);

    Task<ConsumerResult<ConsumerProfileDto>> AddAddressAsync(
        ConsumerCallerContext caller,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken);

    Task<ConsumerResult<ConsumerProfileDto>> UpdateAddressAsync(
        ConsumerCallerContext caller,
        Guid addressId,
        UpsertConsumerAddressRequest request,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken);

    Task<ConsumerResult<ConsumerProfileDto>> DeleteAddressAsync(
        ConsumerCallerContext caller,
        Guid addressId,
        CancellationToken cancellationToken);

    Task<ConsumerResult<ConsumerProfileDto>> SetPrimaryAddressAsync(
        ConsumerCallerContext caller,
        Guid addressId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken);

    Task<ConsumerResult<ConsumerConnectionProfileDto>> GetConnectionProfileAsync(
        Guid viewerUserId,
        Guid subjectUserId,
        ConsumerCallerContext? selfContext,
        CancellationToken cancellationToken);

    Task<ConsumerAccountSettingsDto> GetSettingsAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerAccountSettingsDto>> UpdateSettingsAsync(Guid userId, UpdateConsumerAccountSettingsRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerContactDto>> ListContactsAsync(Guid ownerId, bool deleted, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<ConsumerContactDto?> GetContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> CreateContactAsync(Guid ownerId, CreateConsumerContactRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken, ConsumerResolvedPublicUser? resolvedTarget = null);
    Task<ConsumerResult<ConsumerContactDto>> UpdateContactAsync(Guid ownerId, Guid contactId, UpdateConsumerContactRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken, ConsumerResolvedPublicUser? resolvedTarget = null);
    Task<ConsumerResult<ConsumerContactDto>> LinkContactAsync(Guid ownerId, Guid contactId, LinkConsumerContactRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken, ConsumerResolvedPublicUser? resolvedTarget = null);
    Task<ConsumerResult<ConsumerContactDeleteEligibilityDto>> AssessContactDeleteEligibilityAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> SoftDeleteContactAsync(Guid ownerId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> RestoreContactAsync(Guid ownerId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> SetContactBlockedAsync(Guid ownerId, Guid contactId, bool blocked, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerRelationshipDto>> ListRelationshipsAsync(Guid userId, string perspective, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<ConsumerRelationshipDto?> GetRelationshipAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken);
    Task<ConsumerUtangBalanceDto?> GetRelationshipBalanceAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerRelationshipDto>> CreateRelationshipAsync(Guid userId, CreateConsumerRelationshipRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<IReadOnlyList<ConsumerUtangEntryDto>>> ListHistoryAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<ConsumerUtangEntryDto?> GetEntryAsync(Guid userId, Guid entryId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> RecordEntryAsync(Guid userId, Guid relationshipId, RecordConsumerUtangEntryRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> ConfirmEntryAsync(Guid userId, Guid relationshipId, Guid entryId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> DisputeEntryAsync(Guid userId, Guid relationshipId, Guid entryId, string? reason, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> CancelEntryAsync(Guid userId, Guid relationshipId, Guid entryId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<SettleConsumerRelationshipResultDto>> SettleAsync(Guid userId, Guid relationshipId, SettleConsumerRelationshipRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<CloseConsumerRelationshipResultDto>> CloseAsync(Guid userId, Guid relationshipId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerDashboardDto> GetDashboardAsync(Guid userId, Guid accountProfileId, CancellationToken cancellationToken, bool ordersAvailable = false);

    Task<ConsumerResult<ConsumerSharedUtangPreferenceDto>> GetSharedUtangPreferenceAsync(Guid ownerId, Guid counterpartyUserId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerSharedUtangPreferenceDto>> UpdateSharedUtangPreferenceAsync(Guid ownerId, Guid counterpartyUserId, UpdateConsumerSharedUtangPreferenceRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerUtangInvitationDto>> ListInvitationsAsync(Guid userId, string? callerEmail, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationDto>> CreateInvitationAsync(Guid userId, Guid relationshipId, CreateConsumerUtangInvitationRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationAcceptResultDto>> AcceptInvitationByTokenAsync(Guid userId, string? callerDisplayName, string? callerEmail, string token, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationAcceptResultDto>> AcceptInvitationByIdAsync(Guid userId, string? callerDisplayName, string? callerEmail, Guid invitationId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationDto>> DeclineInvitationByTokenAsync(Guid userId, string? callerEmail, string token, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationDto>> DeclineInvitationByIdAsync(Guid userId, string? callerEmail, Guid invitationId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationDto>> ResendInvitationAsync(Guid userId, Guid invitationId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangInvitationDto>> RevokeInvitationAsync(Guid userId, Guid invitationId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<ConsumerResult<IReadOnlyList<ConsumerTodoDto>>> ListTodosAsync(Guid ownerId, string? status, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<ConsumerTodoDto?> GetTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> CreateTodoAsync(Guid ownerId, CreateConsumerTodoRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> UpdateTodoAsync(Guid ownerId, Guid todoId, UpdateConsumerTodoRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> CompleteTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> ReopenTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> CancelTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult> DeleteTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, CancellationToken cancellationToken);

    Task<ConsumerResult<IReadOnlyList<ConsumerReminderDto>>> ListRemindersAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<ConsumerResult<ConsumerReminderDto>> CreateReminderAsync(Guid userId, Guid relationshipId, CreateConsumerReminderRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerReminderDto>> DeliverReminderManuallyAsync(Guid userId, Guid reminderId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerReminderDto>> CancelReminderAsync(Guid userId, Guid reminderId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<ConsumerResult<ConsumerNotificationPageDto>> ListNotificationsPagedAsync(Guid userId, string? scope, bool unreadOnly, int? page, int? pageSize, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<IReadOnlyList<ConsumerNotificationDto>> ListRecentNotificationsAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<int> CountUnreadNotificationsAsync(Guid userId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerNotificationDto>> MarkNotificationReadAsync(Guid userId, Guid notificationId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerBlockedBusinessDto>> ListBlocksAsync(Guid userId, IReadOnlyDictionary<Guid, string>? resolvedNames, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerBlockedBusinessDto>> BlockOrganizationAsync(Guid userId, Guid organizationId, string organizationDisplayName, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerBlockedBusinessDto>> UnblockOrganizationAsync(Guid userId, Guid organizationId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<bool> IsOrganizationBlockedAsync(Guid userId, Guid organizationId, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerConnectionDto>> ListConnectionsAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<ConsumerResult<ConsumerConnectionDto>> RequestConnectionAsync(Guid userId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> AcceptConnectionAsync(Guid userId, string? acceptorDisplayName, string? acceptorPublicUserId, Guid requestId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> DeclineConnectionAsync(Guid userId, Guid requestId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> RevokeConnectionAsync(Guid userId, Guid requestId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> UnlinkContactAsync(Guid userId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerReminderDto>> ListDueRemindersAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken, int? page = null, int? pageSize = null);
    Task<IReadOnlyList<ConsumerDeliveryAuditDto>> ListDeliveryAuditAsync(Guid userId, Guid? reminderId, CancellationToken cancellationToken, int? page = null, int? pageSize = null);

    Task<ConsumerFeatureActiveDto> GetFeatureActiveAsync(Guid userId, string featureCode, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<RedeemConsumerFeatureResultDto>> RedeemFeatureAsync(Guid userId, string featureCode, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerRewardBalanceDto> GetRewardBalanceAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerRewardActivityPageDto> ListRewardActivityAsync(Guid userId, int? page, int? pageSize, CancellationToken cancellationToken);
    Task<ConsumerAdEligibilityDto> GetAdEligibilityAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerAdRewardClaimResultDto>> ClaimAdRewardAsync(Guid userId, ClaimConsumerAdRewardRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<bool> HasActiveEntitlementAsync(Guid userId, string featureCode, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<int> DeliverDueWorkAsync(string workerId, DateTimeOffset utcNow, int take, CancellationToken cancellationToken);
}

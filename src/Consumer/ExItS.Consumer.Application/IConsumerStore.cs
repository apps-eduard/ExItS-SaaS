namespace ExItS.Consumer.Application;

public interface IConsumerStore
{
    Task EnsureProfileAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerProfileDto> GetProfileAsync(Guid userId, Guid accountProfileId, string? username, string? displayName, string? email, CancellationToken cancellationToken);
    Task<ConsumerProfileDto> UpdateProfileAsync(Guid userId, Guid accountProfileId, UpdateConsumerProfileRequest request, DateTimeOffset utcNow, string? username, string? displayName, string? email, CancellationToken cancellationToken);
    Task<ConsumerAddressDto> AddAddressAsync(Guid userId, UpsertConsumerAddressRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerAddressDto?> UpdateAddressAsync(Guid userId, Guid addressId, UpsertConsumerAddressRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<bool> DeleteAddressAsync(Guid userId, Guid addressId, CancellationToken cancellationToken);
    Task<ConsumerAddressDto?> SetPrimaryAddressAsync(Guid userId, Guid addressId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerAccountSettingsDto> GetSettingsAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerAccountSettingsDto>> UpdateSettingsAsync(Guid userId, UpdateConsumerAccountSettingsRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerContactDto>> ListContactsAsync(Guid ownerId, bool deleted, CancellationToken cancellationToken);
    Task<ConsumerContactDto?> GetContactAsync(Guid ownerId, Guid contactId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> CreateContactAsync(Guid ownerId, CreateConsumerContactRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> UpdateContactAsync(Guid ownerId, Guid contactId, UpdateConsumerContactRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> SoftDeleteContactAsync(Guid ownerId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> RestoreContactAsync(Guid ownerId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> SetContactBlockedAsync(Guid ownerId, Guid contactId, bool blocked, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerRelationshipDto>> ListRelationshipsAsync(Guid userId, string perspective, CancellationToken cancellationToken);
    Task<ConsumerRelationshipDto?> GetRelationshipAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerRelationshipDto>> CreateRelationshipAsync(Guid userId, CreateConsumerRelationshipRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<IReadOnlyList<ConsumerUtangEntryDto>> ListHistoryAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken);
    Task<ConsumerUtangEntryDto?> GetEntryAsync(Guid userId, Guid entryId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> RecordEntryAsync(Guid userId, Guid relationshipId, RecordConsumerUtangEntryRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> ConfirmEntryAsync(Guid userId, Guid relationshipId, Guid entryId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> DisputeEntryAsync(Guid userId, Guid relationshipId, Guid entryId, string? reason, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerUtangEntryDto>> CancelEntryAsync(Guid userId, Guid relationshipId, Guid entryId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerRelationshipDto>> SettleAsync(Guid userId, Guid relationshipId, int? expectedVersion, string? notes, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerRelationshipDto>> CloseAsync(Guid userId, Guid relationshipId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerDashboardDto> GetDashboardAsync(Guid userId, Guid accountProfileId, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerTodoDto>> ListTodosAsync(Guid ownerId, string? status, CancellationToken cancellationToken);
    Task<ConsumerTodoDto?> GetTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> CreateTodoAsync(Guid ownerId, CreateConsumerTodoRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> UpdateTodoAsync(Guid ownerId, Guid todoId, UpdateConsumerTodoRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> CompleteTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> ReopenTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerTodoDto>> CancelTodoAsync(Guid ownerId, Guid todoId, int? expectedVersion, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult> DeleteTodoAsync(Guid ownerId, Guid todoId, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerReminderDto>> ListRemindersAsync(Guid userId, Guid relationshipId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerReminderDto>> CreateReminderAsync(Guid userId, Guid relationshipId, CreateConsumerReminderRequest request, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerReminderDto>> CancelReminderAsync(Guid userId, Guid reminderId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerNotificationDto>> ListNotificationsAsync(Guid userId, bool unreadOnly, int page, int pageSize, CancellationToken cancellationToken);
    Task<int> CountUnreadNotificationsAsync(Guid userId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerNotificationDto>> MarkNotificationReadAsync(Guid userId, Guid notificationId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerBlockedBusinessDto>> ListBlocksAsync(Guid userId, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerBlockedBusinessDto>> BlockOrganizationAsync(Guid userId, Guid organizationId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerBlockedBusinessDto>> UnblockOrganizationAsync(Guid userId, Guid organizationId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<bool> IsOrganizationBlockedAsync(Guid userId, Guid organizationId, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerConnectionDto>> ListConnectionsAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> RequestConnectionAsync(Guid userId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> AcceptConnectionAsync(Guid userId, Guid requestId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> DeclineConnectionAsync(Guid userId, Guid requestId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerConnectionDto>> RevokeConnectionAsync(Guid userId, Guid requestId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerResult<ConsumerContactDto>> UnlinkContactAsync(Guid userId, Guid contactId, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<IReadOnlyList<ConsumerReminderDto>> ListDueRemindersAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<IReadOnlyList<ConsumerDeliveryAuditDto>> ListDeliveryAuditAsync(Guid userId, Guid? reminderId, CancellationToken cancellationToken);

    Task<ConsumerFeatureActiveDto> GetFeatureActiveAsync(Guid userId, string featureCode, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<ConsumerRewardBalanceDto> GetRewardBalanceAsync(Guid userId, DateTimeOffset utcNow, CancellationToken cancellationToken);
    Task<bool> HasActiveEntitlementAsync(Guid userId, string featureCode, DateTimeOffset utcNow, CancellationToken cancellationToken);

    Task<int> DeliverDueWorkAsync(string workerId, DateTimeOffset utcNow, int take, CancellationToken cancellationToken);
}

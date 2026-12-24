namespace ExItS.Consumer.Infrastructure.Persistence;

/// <summary>
/// Platform supporting indexes that previously backed removed cross-owner foreign keys.
/// Consumer keeps the indexes after converting those keys to opaque UUID columns.
/// </summary>
public static class ConsumerSupportingIndexCatalog
{
    public static readonly string[] RequiredIndexNames =
    [
        "IX_personal_connection_requests_target_user_identity_id",
        "IX_personal_contacts_linked_user_identity_id",
        "IX_personal_contacts_resolved_user_identity_id",
        "IX_personal_organization_connection_blocks_organization_id",
        "IX_personal_reminders_created_by_user_identity_id",
        "ix_personal_shared_utang_prefs_counterparty",
        "IX_personal_utang_entries_created_by_user_identity_id",
        "IX_personal_utang_entries_resolved_by_user_identity_id",
        "IX_personal_utang_invitations_accepted_by_user_identity_id"
    ];
}

namespace ExItS.Consumer.Infrastructure.Identity;

/// <summary>
/// B7.1 replacement catalog for the 29 Platform-era cross-owner foreign keys.
/// Consumer stores opaque UUIDs. Existence, class, and deletion are application contracts.
/// </summary>
public static class ConsumerCrossOwnerReferencePolicy
{
    public const int ExpectedCrossOwnerForeignKeyCount = 29;
    public const int IdentityForeignKeyCount = 27;
    public const int OrganizationForeignKeyCount = 2;

    public static IReadOnlyList<ConsumerCrossOwnerReference> All { get; } =
    [
        Identity("personal_user_profiles", "user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_addresses", "user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_account_settings", "user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_contacts", "owner_user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_contacts", "linked_user_identity_id", required: false, formerDelete: "SetNull"),
        Identity("personal_contacts", "resolved_user_identity_id", required: false, formerDelete: "SetNull"),
        Identity("personal_connection_requests", "requester_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_connection_requests", "target_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_debt_relationships", "ledger_owner_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_debt_relationships", "creditor_user_identity_id", required: false, formerDelete: "Restrict"),
        Identity("personal_debt_relationships", "debtor_user_identity_id", required: false, formerDelete: "Restrict"),
        Identity("personal_utang_entries", "created_by_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_utang_entries", "resolved_by_user_identity_id", required: false, formerDelete: "Restrict"),
        Identity("personal_shared_utang_preferences", "owner_user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_shared_utang_preferences", "counterparty_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_utang_invitations", "invited_by_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_utang_invitations", "accepted_by_user_identity_id", required: false, formerDelete: "SetNull"),
        Identity("personal_reminders", "created_by_user_identity_id", required: true, formerDelete: "Restrict"),
        Identity("personal_in_app_notifications", "recipient_user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_notification_deliveries", "recipient_user_identity_id", required: true, formerDelete: "Cascade"),
        Identity("personal_organization_connection_blocks", "personal_user_identity_id", required: true, formerDelete: "Cascade"),
        Organization("personal_organization_connection_blocks", "organization_id", required: true, formerDelete: "Cascade"),
        Identity("personal_utang_migration_batches", "owner_user_identity_id", required: true, formerDelete: "Restrict"),
        Organization("personal_utang_migration_batches", "destination_organization_id", required: true, formerDelete: "Restrict"),
        Identity("personal_feature_entitlements", "personal_user_id", required: true, formerDelete: "Cascade"),
        Identity("personal_reward_balances", "personal_user_id", required: true, formerDelete: "Cascade"),
        Identity("personal_reward_transactions", "personal_user_id", required: true, formerDelete: "Cascade"),
        Identity("personal_reward_claims", "personal_user_id", required: true, formerDelete: "Cascade"),
        Identity("personal_todos", "owner_user_identity_id", required: true, formerDelete: "Cascade")
    ];

    public static IReadOnlyList<string> OpaqueIdentityColumnsWithoutFormerForeignKey { get; } =
    [
        "personal_contacts.deleted_by_user_id",
        "personal_connection_requests.responded_by_user_identity_id"
    ];

    private static ConsumerCrossOwnerReference Identity(
        string table,
        string column,
        bool required,
        string formerDelete) =>
        new(table, column, "PlatformIdentity", required, formerDelete);

    private static ConsumerCrossOwnerReference Organization(
        string table,
        string column,
        bool required,
        string formerDelete) =>
        new(table, column, "PlatformOrganization", required, formerDelete);
}

public sealed record ConsumerCrossOwnerReference(
    string Table,
    string Column,
    string Owner,
    bool Required,
    string FormerOnDelete);

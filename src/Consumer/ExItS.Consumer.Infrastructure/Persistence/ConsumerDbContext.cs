using Microsoft.EntityFrameworkCore;

namespace ExItS.Consumer.Infrastructure.Persistence;

public sealed partial class ConsumerDbContext : DbContext
{
    public const string SchemaName = "consumer";
    public const string DatabaseLogicalName = "ExItS_Consumer";
    public const string LiveDatabaseName = "exits_consumer";

    public static readonly string[] PersonalTableNames =
    [
        "personal_user_profiles",
        "personal_addresses",
        "personal_account_settings",
        "personal_contacts",
        "personal_connection_requests",
        "personal_debt_relationships",
        "personal_utang_entries",
        "personal_shared_utang_preferences",
        "personal_utang_invitations",
        "personal_reminders",
        "personal_in_app_notifications",
        "personal_notification_deliveries",
        "personal_organization_connection_blocks",
        "personal_utang_migration_batches",
        "personal_utang_migration_items",
        "personal_feature_definitions",
        "personal_feature_entitlements",
        "personal_reward_balances",
        "personal_reward_transactions",
        "personal_reward_claims",
        "personal_todos"
    ];

    public ConsumerDbContext(DbContextOptions<ConsumerDbContext> options)
        : base(options)
    {
    }

    internal DbSet<PersonalUserProfileRecord> PersonalUserProfiles => Set<PersonalUserProfileRecord>();
    internal DbSet<PersonalAddressRecord> PersonalAddresses => Set<PersonalAddressRecord>();
    internal DbSet<PersonalAccountSettingsRecord> PersonalAccountSettings => Set<PersonalAccountSettingsRecord>();
    internal DbSet<PersonalContactRecord> PersonalContacts => Set<PersonalContactRecord>();
    internal DbSet<PersonalConnectionRequestRecord> PersonalConnectionRequests => Set<PersonalConnectionRequestRecord>();
    internal DbSet<PersonalDebtRelationshipRecord> PersonalDebtRelationships => Set<PersonalDebtRelationshipRecord>();
    internal DbSet<PersonalUtangEntryRecord> PersonalUtangEntries => Set<PersonalUtangEntryRecord>();
    internal DbSet<PersonalSharedUtangPreferenceRecord> PersonalSharedUtangPreferences => Set<PersonalSharedUtangPreferenceRecord>();
    internal DbSet<PersonalUtangInvitationRecord> PersonalUtangInvitations => Set<PersonalUtangInvitationRecord>();
    internal DbSet<PersonalReminderRecord> PersonalReminders => Set<PersonalReminderRecord>();
    internal DbSet<PersonalInAppNotificationRecord> PersonalInAppNotifications => Set<PersonalInAppNotificationRecord>();
    internal DbSet<PersonalNotificationDeliveryRecord> PersonalNotificationDeliveries => Set<PersonalNotificationDeliveryRecord>();
    internal DbSet<PersonalOrganizationConnectionBlockRecord> PersonalOrganizationConnectionBlocks => Set<PersonalOrganizationConnectionBlockRecord>();
    internal DbSet<PersonalUtangMigrationBatchRecord> PersonalUtangMigrationBatches => Set<PersonalUtangMigrationBatchRecord>();
    internal DbSet<PersonalUtangMigrationItemRecord> PersonalUtangMigrationItems => Set<PersonalUtangMigrationItemRecord>();
    internal DbSet<PersonalFeatureDefinitionRecord> PersonalFeatureDefinitions => Set<PersonalFeatureDefinitionRecord>();
    internal DbSet<PersonalFeatureEntitlementRecord> PersonalFeatureEntitlements => Set<PersonalFeatureEntitlementRecord>();
    internal DbSet<PersonalRewardBalanceRecord> PersonalRewardBalances => Set<PersonalRewardBalanceRecord>();
    internal DbSet<PersonalRewardTransactionRecord> PersonalRewardTransactions => Set<PersonalRewardTransactionRecord>();
    internal DbSet<PersonalRewardClaimRecord> PersonalRewardClaims => Set<PersonalRewardClaimRecord>();
    internal DbSet<PersonalTodoRecord> PersonalTodos => Set<PersonalTodoRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema(SchemaName);
        ConfigureProfiles(modelBuilder);
        ConfigureContactsAndConnections(modelBuilder);
        ConfigureUtang(modelBuilder);
        ConfigureNotificationsAndTodos(modelBuilder);
        ConfigureRewardsAndFeatures(modelBuilder);
        ConfigureOrganizationLinks(modelBuilder);
        ConfigureWorkflows(modelBuilder);
    }

    private static void ConfigureProfiles(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PersonalUserProfileRecord>(entity =>
        {
            entity.ToTable("personal_user_profiles", tb =>
            {
                tb.HasCheckConstraint(
                    "ck_personal_user_profiles_photo_size",
                    "profile_photo_size_bytes IS NULL OR (profile_photo_size_bytes > 0 AND profile_photo_size_bytes <= 2097152)");
            });
            entity.HasKey(e => e.UserIdentityId);
            entity.Property(e => e.UserIdentityId).HasColumnName("user_identity_id");
            entity.Property(e => e.MiddleName).HasColumnName("middle_name").HasMaxLength(100);
            entity.Property(e => e.DateOfBirth).HasColumnName("date_of_birth");
            entity.Property(e => e.Gender).HasColumnName("gender").HasMaxLength(32);
            entity.Property(e => e.Nationality).HasColumnName("nationality").HasMaxLength(100);
            entity.Property(e => e.ProfilePhotoUrl).HasColumnName("profile_photo_url").HasMaxLength(2048);
            entity.Property(e => e.ProfilePhotoContent).HasColumnName("profile_photo_content").HasColumnType("bytea");
            entity.Property(e => e.ProfilePhotoContentType).HasColumnName("profile_photo_content_type").HasMaxLength(64);
            entity.Property(e => e.ProfilePhotoSizeBytes).HasColumnName("profile_photo_size_bytes");
            entity.Property(e => e.ProfilePhotoSha256).HasColumnName("profile_photo_sha256").HasMaxLength(64);
            entity.Property(e => e.ProfilePhotoUpdatedAtUtc).HasColumnName("profile_photo_updated_at_utc");
            entity.Property(e => e.AlternativeMobile).HasColumnName("alternative_mobile").HasMaxLength(32);
            entity.Property(e => e.ShowProfilePhoto).HasColumnName("show_profile_photo").HasMaxLength(16).IsRequired();
            entity.Property(e => e.ShowDisplayName).HasColumnName("show_display_name").HasMaxLength(16).IsRequired();
            entity.Property(e => e.ShowCity).HasColumnName("show_city").HasMaxLength(16).IsRequired();
            entity.Property(e => e.ShowMobile).HasColumnName("show_mobile").HasMaxLength(16).IsRequired();
            entity.Property(e => e.ShowEmail).HasColumnName("show_email").HasMaxLength(16).IsRequired();
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
        });

        modelBuilder.Entity<PersonalAddressRecord>(entity =>
        {
            entity.ToTable("personal_addresses");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.UserIdentityId).HasColumnName("user_identity_id");
            entity.Property(e => e.AddressType).HasColumnName("address_type").HasMaxLength(16).IsRequired();
            entity.Property(e => e.Country).HasColumnName("country").HasMaxLength(100).IsRequired();
            entity.Property(e => e.AddressLine1).HasColumnName("address_line_1").HasMaxLength(200).IsRequired();
            entity.Property(e => e.AddressLine2).HasColumnName("address_line_2").HasMaxLength(200);
            entity.Property(e => e.Barangay).HasColumnName("barangay").HasMaxLength(100);
            entity.Property(e => e.CityMunicipality).HasColumnName("city_municipality").HasMaxLength(100).IsRequired();
            entity.Property(e => e.ProvinceState).HasColumnName("province_state").HasMaxLength(100).IsRequired();
            entity.Property(e => e.PostalCode).HasColumnName("postal_code").HasMaxLength(16);
            entity.Property(e => e.IsPrimary).HasColumnName("is_primary");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.HasIndex(e => e.UserIdentityId).HasDatabaseName("ix_personal_addresses_user_identity_id");
            entity.HasIndex(e => new { e.UserIdentityId, e.IsPrimary })
                .IsUnique()
                .HasFilter("is_primary = TRUE")
                .HasDatabaseName("ux_personal_addresses_one_primary");
        });

        modelBuilder.Entity<PersonalAccountSettingsRecord>(entity =>
        {
            entity.ToTable("personal_account_settings");
            entity.HasKey(e => e.UserIdentityId);
            entity.Property(e => e.UserIdentityId).HasColumnName("user_identity_id");
            entity.Property(e => e.EmailNotificationsEnabled).HasColumnName("email_notifications_enabled");
            entity.Property(e => e.PushNotificationsEnabled).HasColumnName("push_notifications_enabled");
            entity.Property(e => e.InAppNotificationsEnabled).HasColumnName("in_app_notifications_enabled");
            entity.Property(e => e.ReminderNotificationsEnabled).HasColumnName("reminder_notifications_enabled");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.Version).HasColumnName("version").IsConcurrencyToken();
            MapXmin(entity);
        });
    }

    private static void ConfigureContactsAndConnections(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PersonalContactRecord>(entity =>
        {
            entity.ToTable("personal_contacts");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.OwnerUserIdentityId).HasColumnName("owner_user_identity_id");
            entity.Property(e => e.DisplayName).HasColumnName("display_name").HasMaxLength(100).IsRequired();
            entity.Property(e => e.Phone).HasColumnName("phone").HasMaxLength(32);
            entity.Property(e => e.Email).HasColumnName("email").HasMaxLength(320);
            entity.Property(e => e.NormalizedEmail)
                .HasColumnName("normalized_email")
                .HasMaxLength(320)
                .HasComputedColumnSql("NULLIF(lower(btrim(email)), '')", stored: true);
            entity.Property(e => e.LinkedUserIdentityId).HasColumnName("linked_user_identity_id");
            entity.Property(e => e.ResolvedUserIdentityId).HasColumnName("resolved_user_identity_id");
            entity.Property(e => e.ResolvedPublicUserId).HasColumnName("resolved_public_user_id").HasMaxLength(32);
            entity.Property(e => e.ConnectedAtUtc).HasColumnName("connected_at_utc");
            entity.Property(e => e.BlockedAtUtc).HasColumnName("blocked_at_utc");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.IsDeleted).HasColumnName("is_deleted").HasDefaultValue(false);
            entity.Property(e => e.DeletedAtUtc).HasColumnName("deleted_at_utc");
            entity.Property(e => e.DeletedByUserId).HasColumnName("deleted_by_user_id");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.HasIndex(e => e.OwnerUserIdentityId);
            entity.HasIndex(e => e.LinkedUserIdentityId)
                .HasDatabaseName("IX_personal_contacts_linked_user_identity_id");
            entity.HasIndex(e => e.ResolvedUserIdentityId)
                .HasDatabaseName("IX_personal_contacts_resolved_user_identity_id");
            entity.HasIndex(e => new { e.OwnerUserIdentityId, e.NormalizedEmail })
                .IsUnique()
                .HasFilter("normalized_email IS NOT NULL AND is_deleted = FALSE AND status NOT IN ('Deleted', 'Archived')")
                .HasDatabaseName("ux_personal_contacts_owner_active_email");
            MapXmin(entity);
        });

        modelBuilder.Entity<PersonalConnectionRequestRecord>(entity =>
        {
            entity.ToTable("personal_connection_requests");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.RequesterUserIdentityId).HasColumnName("requester_user_identity_id");
            entity.Property(e => e.TargetUserIdentityId).HasColumnName("target_user_identity_id");
            entity.Property(e => e.RequesterContactId).HasColumnName("requester_contact_id");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.ExpiresAtUtc).HasColumnName("expires_at_utc");
            entity.Property(e => e.AcceptedAtUtc).HasColumnName("accepted_at_utc");
            entity.Property(e => e.DeclinedAtUtc).HasColumnName("declined_at_utc");
            entity.Property(e => e.RevokedAtUtc).HasColumnName("revoked_at_utc");
            entity.Property(e => e.RespondedByUserIdentityId).HasColumnName("responded_by_user_identity_id");
            entity.HasIndex(e => e.TargetUserIdentityId)
                .HasDatabaseName("IX_personal_connection_requests_target_user_identity_id");
            entity.HasIndex(e => new { e.RequesterUserIdentityId, e.TargetUserIdentityId, e.Status })
                .HasDatabaseName("ix_personal_connection_requests_requester_target_status");
            entity.HasIndex(e => e.RequesterContactId);
            entity.HasOne<PersonalContactRecord>()
                .WithMany()
                .HasForeignKey(e => e.RequesterContactId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureUtang(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PersonalDebtRelationshipRecord>(entity =>
        {
            entity.ToTable("personal_debt_relationships", tb =>
            {
                tb.HasCheckConstraint(
                    "ck_personal_debt_relationships_creditor_side",
                    "(creditor_user_identity_id IS NOT NULL AND creditor_contact_id IS NULL) OR (creditor_user_identity_id IS NULL AND creditor_contact_id IS NOT NULL)");
                tb.HasCheckConstraint(
                    "ck_personal_debt_relationships_debtor_side",
                    "(debtor_user_identity_id IS NOT NULL AND debtor_contact_id IS NULL) OR (debtor_user_identity_id IS NULL AND debtor_contact_id IS NOT NULL)");
            });
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.LedgerOwnerUserIdentityId).HasColumnName("ledger_owner_user_identity_id");
            entity.Property(e => e.CreditorUserIdentityId).HasColumnName("creditor_user_identity_id");
            entity.Property(e => e.CreditorContactId).HasColumnName("creditor_contact_id");
            entity.Property(e => e.DebtorUserIdentityId).HasColumnName("debtor_user_identity_id");
            entity.Property(e => e.DebtorContactId).HasColumnName("debtor_contact_id");
            entity.Property(e => e.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3).IsFixedLength().IsRequired();
            entity.Property(e => e.CurrentBalance).HasColumnName("current_balance").HasColumnType("decimal(18,4)");
            entity.Property(e => e.DueDateUtc).HasColumnName("due_date_utc");
            entity.Property(e => e.TransactionDate).HasColumnName("transaction_date");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.DestinationOrganizationId).HasColumnName("destination_organization_id");
            entity.Property(e => e.DestinationCreditCustomerId).HasColumnName("destination_credit_customer_id");
            entity.Property(e => e.MigrationBatchId).HasColumnName("migration_batch_id");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.AggregateVersion).HasColumnName("aggregate_version").IsConcurrencyToken();
            entity.HasIndex(e => e.LedgerOwnerUserIdentityId);
            entity.HasIndex(e => e.CreditorUserIdentityId);
            entity.HasIndex(e => e.DebtorUserIdentityId);
            entity.HasIndex(e => e.CreditorContactId);
            entity.HasIndex(e => e.DebtorContactId);
            MapXmin(entity);
            entity.HasOne<PersonalContactRecord>().WithMany().HasForeignKey(e => e.CreditorContactId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<PersonalContactRecord>().WithMany().HasForeignKey(e => e.DebtorContactId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<PersonalUtangEntryRecord>(entity =>
        {
            entity.ToTable("personal_utang_entries", tb =>
            {
                tb.HasCheckConstraint("ck_personal_utang_entries_positive_amount", "amount > 0");
            });
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.RelationshipId).HasColumnName("relationship_id");
            entity.Property(e => e.EntryType).HasColumnName("entry_type").HasMaxLength(32).IsRequired();
            entity.Property(e => e.Amount).HasColumnName("amount").HasColumnType("decimal(18,4)");
            entity.Property(e => e.SignedDelta).HasColumnName("signed_delta").HasColumnType("decimal(18,4)");
            entity.Property(e => e.BalanceAfter).HasColumnName("balance_after").HasColumnType("decimal(18,4)");
            entity.Property(e => e.Notes).HasColumnName("notes").HasMaxLength(512);
            entity.Property(e => e.DueDateUtc).HasColumnName("due_date_utc");
            entity.Property(e => e.TransactionDate).HasColumnName("transaction_date");
            entity.Property(e => e.CreatedByUserIdentityId).HasColumnName("created_by_user_identity_id");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.ResolvedByUserIdentityId).HasColumnName("resolved_by_user_identity_id");
            entity.Property(e => e.ResolvedAtUtc).HasColumnName("resolved_at_utc");
            entity.Property(e => e.DisputeReason).HasColumnName("dispute_reason").HasMaxLength(256);
            entity.Property(e => e.Intent).HasColumnName("intent").HasMaxLength(32).IsRequired().HasDefaultValue("Regular");
            entity.Property(e => e.SettlementBalanceSnapshot).HasColumnName("settlement_balance_snapshot").HasColumnType("decimal(18,4)");
            entity.Property(e => e.ConfirmationSource).HasColumnName("confirmation_source").HasMaxLength(32).IsRequired().HasDefaultValue("None");
            entity.HasIndex(e => e.CreatedByUserIdentityId)
                .HasDatabaseName("IX_personal_utang_entries_created_by_user_identity_id");
            entity.HasIndex(e => e.ResolvedByUserIdentityId)
                .HasDatabaseName("IX_personal_utang_entries_resolved_by_user_identity_id");
            entity.HasIndex(e => e.RelationshipId);
            entity.HasIndex(e => new { e.RelationshipId, e.Status });
            entity.HasOne<PersonalDebtRelationshipRecord>()
                .WithMany()
                .HasForeignKey(e => e.RelationshipId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PersonalSharedUtangPreferenceRecord>(entity =>
        {
            entity.ToTable("personal_shared_utang_preferences");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.OwnerUserIdentityId).HasColumnName("owner_user_identity_id");
            entity.Property(e => e.CounterpartyUserIdentityId).HasColumnName("counterparty_user_identity_id");
            entity.Property(e => e.ReceiveSharedUtang).HasColumnName("receive_shared_utang");
            entity.Property(e => e.AutoAcceptSharedUtang).HasColumnName("auto_accept_shared_utang");
            entity.Property(e => e.SharedUtangNotifications).HasColumnName("shared_utang_notifications");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.Version).HasColumnName("version").IsConcurrencyToken();
            MapXmin(entity);
            entity.HasIndex(e => e.CounterpartyUserIdentityId)
                .HasDatabaseName("ix_personal_shared_utang_prefs_counterparty");
            entity.HasIndex(e => new { e.OwnerUserIdentityId, e.CounterpartyUserIdentityId })
                .IsUnique()
                .HasDatabaseName("ix_personal_shared_utang_preferences_owner_counterparty");
        });

        modelBuilder.Entity<PersonalUtangInvitationRecord>(entity =>
        {
            entity.ToTable("personal_utang_invitations");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.DebtRelationshipId).HasColumnName("debt_relationship_id");
            entity.Property(e => e.InviteeContactId).HasColumnName("invitee_contact_id");
            entity.Property(e => e.InvitedByUserIdentityId).HasColumnName("invited_by_user_identity_id");
            entity.Property(e => e.InviteTargetNormalizedEmail).HasColumnName("invite_target_normalized_email").HasMaxLength(320);
            entity.Property(e => e.InviteTargetPhone).HasColumnName("invite_target_phone").HasMaxLength(32);
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.TokenHash).HasColumnName("token_hash").HasMaxLength(64).IsRequired();
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.ExpiresAtUtc).HasColumnName("expires_at_utc");
            entity.Property(e => e.AcceptedAtUtc).HasColumnName("accepted_at_utc");
            entity.Property(e => e.DeclinedAtUtc).HasColumnName("declined_at_utc");
            entity.Property(e => e.RevokedAtUtc).HasColumnName("revoked_at_utc");
            entity.Property(e => e.AcceptedByUserIdentityId).HasColumnName("accepted_by_user_identity_id");
            entity.HasIndex(e => e.TokenHash).IsUnique();
            entity.HasIndex(e => e.InvitedByUserIdentityId);
            entity.HasIndex(e => e.AcceptedByUserIdentityId)
                .HasDatabaseName("IX_personal_utang_invitations_accepted_by_user_identity_id");
            entity.HasIndex(e => e.InviteTargetNormalizedEmail);
            entity.HasIndex(e => new { e.DebtRelationshipId, e.InviteeContactId, e.Status })
                .HasDatabaseName("ix_personal_utang_invitations_relationship_contact_status");
            entity.HasOne<PersonalDebtRelationshipRecord>().WithMany().HasForeignKey(e => e.DebtRelationshipId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<PersonalContactRecord>().WithMany().HasForeignKey(e => e.InviteeContactId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<PersonalReminderRecord>(entity =>
        {
            entity.ToTable("personal_reminders");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.DebtRelationshipId).HasColumnName("debt_relationship_id");
            entity.Property(e => e.CreatedByUserIdentityId).HasColumnName("created_by_user_identity_id");
            entity.Property(e => e.Audience).HasColumnName("audience").HasMaxLength(32);
            entity.Property(e => e.ScheduleType).HasColumnName("schedule_type").HasMaxLength(32).IsRequired();
            entity.Property(e => e.Message).HasColumnName("message").HasMaxLength(280);
            entity.Property(e => e.ScheduledForUtc).HasColumnName("scheduled_for_utc");
            entity.Property(e => e.NextDeliveryAtUtc).HasColumnName("next_delivery_at_utc");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.DeliveredAtUtc).HasColumnName("delivered_at_utc");
            entity.Property(e => e.DeliveryAttemptCount).HasColumnName("delivery_attempt_count");
            entity.Property(e => e.LeaseOwner).HasColumnName("lease_owner").HasMaxLength(64);
            entity.Property(e => e.LeaseUntilUtc).HasColumnName("lease_until_utc");
            entity.HasIndex(e => e.CreatedByUserIdentityId)
                .HasDatabaseName("IX_personal_reminders_created_by_user_identity_id");
            entity.HasIndex(e => e.DebtRelationshipId);
            entity.HasIndex(e => e.NextDeliveryAtUtc);
            entity.HasOne<PersonalDebtRelationshipRecord>().WithMany().HasForeignKey(e => e.DebtRelationshipId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PersonalUtangMigrationBatchRecord>(entity =>
        {
            entity.ToTable("personal_utang_migration_batches");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.OwnerUserIdentityId).HasColumnName("owner_user_identity_id");
            entity.Property(e => e.DestinationOrganizationId).HasColumnName("destination_organization_id");
            entity.Property(e => e.DestinationProductCode).HasColumnName("destination_product_code").HasMaxLength(64).IsRequired();
            entity.Property(e => e.IdempotencyKey).HasColumnName("idempotency_key").HasMaxLength(128);
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.EffectiveMigrationDateUtc).HasColumnName("effective_migration_date_utc");
            entity.Property(e => e.IncludeContact).HasColumnName("include_contact");
            entity.Property(e => e.IncludeOpeningBalance).HasColumnName("include_opening_balance");
            entity.Property(e => e.IncludeSelectedHistory).HasColumnName("include_selected_history");
            entity.Property(e => e.IncludeDueDatesAndNotes).HasColumnName("include_due_dates_and_notes");
            entity.Property(e => e.SourceDisposition).HasColumnName("source_disposition").HasMaxLength(32).IsRequired();
            entity.Property(e => e.LinkedParticipantConsentAcknowledged).HasColumnName("linked_participant_consent_acknowledged");
            entity.Property(e => e.ConfirmationToken).HasColumnName("confirmation_token");
            entity.Property(e => e.PreviewedAtUtc).HasColumnName("previewed_at_utc");
            entity.Property(e => e.ExecutedAtUtc).HasColumnName("executed_at_utc");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.HasIndex(e => new { e.OwnerUserIdentityId, e.IdempotencyKey })
                .IsUnique()
                .HasFilter("idempotency_key IS NOT NULL")
                .HasDatabaseName("ux_personal_utang_migration_batches_owner_idempotency");
            entity.HasIndex(e => e.DestinationOrganizationId)
                .HasDatabaseName("ix_personal_utang_migration_batches_destination_org");
        });

        modelBuilder.Entity<PersonalUtangMigrationItemRecord>(entity =>
        {
            entity.ToTable("personal_utang_migration_items");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.BatchId).HasColumnName("batch_id");
            entity.Property(e => e.SourceType).HasColumnName("source_type").HasMaxLength(64).IsRequired();
            entity.Property(e => e.SourceRecordId).HasColumnName("source_record_id");
            entity.Property(e => e.DestinationType).HasColumnName("destination_type").HasMaxLength(64);
            entity.Property(e => e.DestinationRecordId).HasColumnName("destination_record_id");
            entity.Property(e => e.OpeningBalanceAmount).HasColumnName("opening_balance_amount").HasColumnType("decimal(18,4)");
            entity.Property(e => e.CurrencyCode).HasColumnName("currency_code").HasMaxLength(3);
            entity.Property(e => e.NotesSnapshot).HasColumnName("notes_snapshot").HasMaxLength(512);
            entity.Property(e => e.DueDateUtc).HasColumnName("due_date_utc");
            entity.Property(e => e.HistoryEntryIdsCsv).HasColumnName("history_entry_ids_csv").HasMaxLength(4000);
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.BlockedReason).HasColumnName("blocked_reason").HasMaxLength(512);
            entity.HasIndex(e => e.BatchId).HasDatabaseName("ix_personal_utang_migration_items_batch_id");
            entity.HasIndex(e => new { e.SourceType, e.SourceRecordId, e.Status })
                .HasDatabaseName("ix_personal_utang_migration_items_source_status");
            entity.HasOne<PersonalUtangMigrationBatchRecord>().WithMany().HasForeignKey(e => e.BatchId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureNotificationsAndTodos(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PersonalInAppNotificationRecord>(entity =>
        {
            entity.ToTable("personal_in_app_notifications");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.RecipientUserIdentityId).HasColumnName("recipient_user_identity_id");
            entity.Property(e => e.Title).HasColumnName("title").HasMaxLength(120).IsRequired();
            entity.Property(e => e.Preview).HasColumnName("preview").HasMaxLength(200).IsRequired();
            entity.Property(e => e.RelatedType).HasColumnName("related_type").HasMaxLength(64).IsRequired();
            entity.Property(e => e.RelatedId).HasColumnName("related_id").HasMaxLength(64);
            entity.Property(e => e.IsRead).HasColumnName("is_read");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.ReadAtUtc).HasColumnName("read_at_utc");
            entity.HasIndex(e => e.RecipientUserIdentityId);
        });

        modelBuilder.Entity<PersonalNotificationDeliveryRecord>(entity =>
        {
            entity.ToTable("personal_notification_deliveries");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.ReminderId).HasColumnName("reminder_id");
            entity.Property(e => e.NotificationId).HasColumnName("notification_id");
            entity.Property(e => e.RecipientUserIdentityId).HasColumnName("recipient_user_identity_id");
            entity.Property(e => e.Channel).HasColumnName("channel").HasMaxLength(32).IsRequired();
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.PreviewText).HasColumnName("preview_text").HasMaxLength(200).IsRequired();
            entity.Property(e => e.AttemptedAtUtc).HasColumnName("attempted_at_utc");
            entity.Property(e => e.DeliveredAtUtc).HasColumnName("delivered_at_utc");
            entity.Property(e => e.FailureReason).HasColumnName("failure_reason").HasMaxLength(256);
            entity.Property(e => e.DeliveryKey).HasColumnName("delivery_key").HasMaxLength(160);
            entity.HasIndex(e => e.ReminderId);
            entity.HasIndex(e => e.RecipientUserIdentityId);
            entity.HasIndex(e => e.DeliveryKey)
                .IsUnique()
                .HasFilter("delivery_key IS NOT NULL")
                .HasDatabaseName("ux_personal_notification_deliveries_delivery_key");
            entity.HasOne<PersonalReminderRecord>().WithMany().HasForeignKey(e => e.ReminderId).OnDelete(DeleteBehavior.SetNull);
            entity.HasOne<PersonalInAppNotificationRecord>().WithMany().HasForeignKey(e => e.NotificationId).OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<PersonalTodoRecord>(entity =>
        {
            entity.ToTable("personal_todos");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.OwnerUserIdentityId).HasColumnName("owner_user_identity_id");
            entity.Property(e => e.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(e => e.Notes).HasColumnName("notes").HasMaxLength(2000);
            entity.Property(e => e.DueAtUtc).HasColumnName("due_at_utc");
            entity.Property(e => e.ReminderAtUtc).HasColumnName("reminder_at_utc");
            entity.Property(e => e.ReminderNotifiedAtUtc).HasColumnName("reminder_notified_at_utc");
            entity.Property(e => e.Priority).HasColumnName("priority").HasMaxLength(16).IsRequired();
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(16).IsRequired();
            entity.Property(e => e.RelatedEntityType).HasColumnName("related_entity_type").HasMaxLength(64);
            entity.Property(e => e.RelatedEntityId).HasColumnName("related_entity_id");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.CompletedAtUtc).HasColumnName("completed_at_utc");
            entity.Property(e => e.Version).HasColumnName("version").IsConcurrencyToken();
            entity.Property(e => e.LeaseOwner).HasColumnName("lease_owner").HasMaxLength(64);
            entity.Property(e => e.LeaseUntilUtc).HasColumnName("lease_until_utc");
            entity.Property(e => e.ReminderDeliveryAttemptCount).HasColumnName("reminder_delivery_attempt_count");
            MapXmin(entity);
            entity.HasIndex(e => e.OwnerUserIdentityId).HasDatabaseName("ix_personal_todos_owner_user_identity_id");
            entity.HasIndex(e => new { e.OwnerUserIdentityId, e.Status }).HasDatabaseName("ix_personal_todos_owner_status");
            entity.HasIndex(e => new { e.OwnerUserIdentityId, e.DueAtUtc }).HasDatabaseName("ix_personal_todos_owner_due");
            entity.HasIndex(e => new { e.Status, e.ReminderAtUtc })
                .HasDatabaseName("ix_personal_todos_status_reminder")
                .HasFilter("reminder_at_utc IS NOT NULL AND reminder_notified_at_utc IS NULL");
        });
    }

    private static void ConfigureRewardsAndFeatures(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PersonalFeatureDefinitionRecord>(entity =>
        {
            entity.ToTable("personal_feature_definitions");
            entity.HasKey(e => e.FeatureCode);
            entity.Property(e => e.FeatureCode).HasColumnName("feature_code").HasMaxLength(64).IsRequired();
            entity.Property(e => e.DisplayName).HasColumnName("display_name").HasMaxLength(200).IsRequired();
            entity.Property(e => e.IsActive).HasColumnName("is_active");
            entity.Property(e => e.RewardPointsPrice).HasColumnName("reward_points_price");
            entity.Property(e => e.DefaultEntitlementDurationDays).HasColumnName("default_entitlement_duration_days");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.ToTable(t => t.HasCheckConstraint(
                "ck_personal_feature_definitions_duration_days",
                "default_entitlement_duration_days IS NULL OR (default_entitlement_duration_days >= 1 AND default_entitlement_duration_days <= 3650)"));
            entity.HasIndex(e => e.IsActive).HasDatabaseName("ix_personal_feature_definitions_is_active");
        });

        modelBuilder.Entity<PersonalFeatureEntitlementRecord>(entity =>
        {
            entity.ToTable("personal_feature_entitlements");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.PersonalUserId).HasColumnName("personal_user_id");
            entity.Property(e => e.FeatureCode).HasColumnName("feature_code").HasMaxLength(64).IsRequired();
            entity.Property(e => e.StartsAtUtc).HasColumnName("starts_at_utc");
            entity.Property(e => e.EndsAtUtc).HasColumnName("ends_at_utc");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.GrantSource).HasColumnName("grant_source").HasMaxLength(32).IsRequired();
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.RevokedAtUtc).HasColumnName("revoked_at_utc");
            entity.Property(e => e.RevocationReason).HasColumnName("revocation_reason").HasMaxLength(512);
            entity.HasIndex(e => new { e.PersonalUserId, e.FeatureCode, e.Status })
                .HasDatabaseName("ix_personal_feature_entitlements_user_feature_status");
            entity.HasIndex(e => new { e.PersonalUserId, e.FeatureCode, e.StartsAtUtc, e.EndsAtUtc })
                .HasDatabaseName("ix_personal_feature_entitlements_user_feature_window");
        });

        modelBuilder.Entity<PersonalRewardBalanceRecord>(entity =>
        {
            entity.ToTable("personal_reward_balances");
            entity.HasKey(e => e.PersonalUserId);
            entity.Property(e => e.PersonalUserId).HasColumnName("personal_user_id");
            entity.Property(e => e.AvailablePoints).HasColumnName("available_points");
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.Version).HasColumnName("version").IsConcurrencyToken();
            MapXmin(entity);
        });

        modelBuilder.Entity<PersonalRewardTransactionRecord>(entity =>
        {
            entity.ToTable("personal_reward_transactions");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.PersonalUserId).HasColumnName("personal_user_id");
            entity.Property(e => e.TransactionType).HasColumnName("transaction_type").HasMaxLength(16).IsRequired();
            entity.Property(e => e.Points).HasColumnName("points");
            entity.Property(e => e.SignedDelta).HasColumnName("signed_delta");
            entity.Property(e => e.BalanceAfter).HasColumnName("balance_after");
            entity.Property(e => e.Source).HasColumnName("source").HasMaxLength(64).IsRequired();
            entity.Property(e => e.Reason).HasColumnName("reason").HasMaxLength(512);
            entity.Property(e => e.ReferenceId).HasColumnName("reference_id").HasMaxLength(128);
            entity.Property(e => e.IdempotencyKey).HasColumnName("idempotency_key").HasMaxLength(128);
            entity.Property(e => e.CreatedAtUtc).HasColumnName("created_at_utc");
            entity.HasIndex(e => new { e.PersonalUserId, e.CreatedAtUtc, e.Id })
                .HasDatabaseName("ix_personal_reward_transactions_user_created");
            entity.HasIndex(e => new { e.PersonalUserId, e.IdempotencyKey })
                .IsUnique()
                .HasFilter("idempotency_key IS NOT NULL")
                .HasDatabaseName("ux_personal_reward_transactions_user_idempotency");
        });

        modelBuilder.Entity<PersonalRewardClaimRecord>(entity =>
        {
            entity.ToTable("personal_reward_claims");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.PersonalUserId).HasColumnName("personal_user_id");
            entity.Property(e => e.ClaimType).HasColumnName("claim_type").HasMaxLength(32).IsRequired();
            entity.Property(e => e.ClaimKey).HasColumnName("claim_key").HasMaxLength(128).IsRequired();
            entity.Property(e => e.PointsAwarded).HasColumnName("points_awarded");
            entity.Property(e => e.RewardTransactionId).HasColumnName("reward_transaction_id");
            entity.Property(e => e.ClaimedAtUtc).HasColumnName("claimed_at_utc");
            entity.HasIndex(e => new { e.PersonalUserId, e.ClaimType, e.ClaimKey })
                .IsUnique()
                .HasDatabaseName("ux_personal_reward_claims_user_type_key");
            entity.HasIndex(e => e.RewardTransactionId)
                .IsUnique()
                .HasDatabaseName("ux_personal_reward_claims_transaction");
            entity.HasOne<PersonalRewardTransactionRecord>()
                .WithMany()
                .HasForeignKey(e => e.RewardTransactionId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }

    private static void ConfigureOrganizationLinks(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PersonalOrganizationConnectionBlockRecord>(entity =>
        {
            entity.ToTable("personal_organization_connection_blocks");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Id).HasColumnName("id");
            entity.Property(e => e.PersonalUserIdentityId).HasColumnName("personal_user_identity_id");
            entity.Property(e => e.OrganizationId).HasColumnName("organization_id");
            entity.Property(e => e.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
            entity.Property(e => e.BlockedAtUtc).HasColumnName("blocked_at_utc");
            entity.Property(e => e.UpdatedAtUtc).HasColumnName("updated_at_utc");
            entity.Property(e => e.UnblockedAtUtc).HasColumnName("unblocked_at_utc");
            entity.Property(e => e.SourceCustomerLinkRequestId).HasColumnName("source_customer_link_request_id");
            MapXmin(entity);
            entity.HasIndex(e => new { e.PersonalUserIdentityId, e.OrganizationId })
                .IsUnique()
                .HasDatabaseName("ux_personal_org_connection_blocks_pair");
            entity.HasIndex(e => e.OrganizationId)
                .HasDatabaseName("IX_personal_organization_connection_blocks_organization_id");
            entity.HasIndex(e => e.PersonalUserIdentityId)
                .HasFilter("status = 'Active'")
                .HasDatabaseName("ix_personal_org_connection_blocks_personal_active");
        });
    }

    private static void MapXmin<TEntity>(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<TEntity> entity)
        where TEntity : class
    {
        entity.Property<uint>("Xmin")
            .HasColumnName("xmin")
            .HasColumnType("xid")
            .ValueGeneratedOnAddOrUpdate()
            .IsConcurrencyToken();
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.Consumer.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialConsumerBaseline : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "consumer");

            migrationBuilder.CreateTable(
                name: "personal_account_settings",
                schema: "consumer",
                columns: table => new
                {
                    user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    email_notifications_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    push_notifications_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    in_app_notifications_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    reminder_notifications_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_account_settings", x => x.user_identity_id);
                });

            migrationBuilder.CreateTable(
                name: "personal_addresses",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    address_type = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    country = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    address_line_1 = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    address_line_2 = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    barangay = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    city_municipality = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    province_state = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    postal_code = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: true),
                    is_primary = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_addresses", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_contacts",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    owner_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    display_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    phone = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: true),
                    linked_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    resolved_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    resolved_public_user_id = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    connected_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    blocked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    deleted_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    deleted_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_contacts", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_feature_definitions",
                schema: "consumer",
                columns: table => new
                {
                    feature_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    display_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    reward_points_price = table.Column<int>(type: "integer", nullable: true),
                    default_entitlement_duration_days = table.Column<int>(type: "integer", nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_feature_definitions", x => x.feature_code);
                    table.CheckConstraint("ck_personal_feature_definitions_duration_days", "default_entitlement_duration_days IS NULL OR (default_entitlement_duration_days >= 1 AND default_entitlement_duration_days <= 3650)");
                });

            migrationBuilder.CreateTable(
                name: "personal_feature_entitlements",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    personal_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    feature_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    starts_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ends_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    grant_source = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    revoked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    revocation_reason = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_feature_entitlements", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_in_app_notifications",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    recipient_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    title = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    preview = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    related_type = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    related_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    is_read = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    read_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_in_app_notifications", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_organization_connection_blocks",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    personal_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    organization_id = table.Column<Guid>(type: "uuid", nullable: false),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    blocked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    unblocked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    source_customer_link_request_id = table.Column<Guid>(type: "uuid", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_organization_connection_blocks", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_reward_balances",
                schema: "consumer",
                columns: table => new
                {
                    personal_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    available_points = table.Column<int>(type: "integer", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_reward_balances", x => x.personal_user_id);
                });

            migrationBuilder.CreateTable(
                name: "personal_reward_transactions",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    personal_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    transaction_type = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    points = table.Column<int>(type: "integer", nullable: false),
                    signed_delta = table.Column<int>(type: "integer", nullable: false),
                    balance_after = table.Column<int>(type: "integer", nullable: false),
                    source = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    reason = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true),
                    reference_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    idempotency_key = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_reward_transactions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_shared_utang_preferences",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    owner_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    counterparty_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    receive_shared_utang = table.Column<bool>(type: "boolean", nullable: false),
                    auto_accept_shared_utang = table.Column<bool>(type: "boolean", nullable: false),
                    shared_utang_notifications = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    version = table.Column<int>(type: "integer", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_shared_utang_preferences", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_todos",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    owner_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    notes = table.Column<string>(type: "character varying(2000)", maxLength: 2000, nullable: true),
                    due_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    reminder_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    reminder_notified_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    priority = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    status = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    related_entity_type = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    related_entity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    completed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    version = table.Column<int>(type: "integer", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_todos", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_user_profiles",
                schema: "consumer",
                columns: table => new
                {
                    user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    middle_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    date_of_birth = table.Column<DateOnly>(type: "date", nullable: true),
                    gender = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    nationality = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    profile_photo_url = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                    alternative_mobile = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    show_profile_photo = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    show_display_name = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    show_city = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    show_mobile = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    show_email = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_user_profiles", x => x.user_identity_id);
                });

            migrationBuilder.CreateTable(
                name: "personal_utang_migration_batches",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    owner_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    destination_organization_id = table.Column<Guid>(type: "uuid", nullable: false),
                    destination_product_code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    idempotency_key = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    effective_migration_date_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    include_contact = table.Column<bool>(type: "boolean", nullable: false),
                    include_opening_balance = table.Column<bool>(type: "boolean", nullable: false),
                    include_selected_history = table.Column<bool>(type: "boolean", nullable: false),
                    include_due_dates_and_notes = table.Column<bool>(type: "boolean", nullable: false),
                    source_disposition = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    linked_participant_consent_acknowledged = table.Column<bool>(type: "boolean", nullable: false),
                    confirmation_token = table.Column<Guid>(type: "uuid", nullable: false),
                    previewed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    executed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_utang_migration_batches", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "personal_connection_requests",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    requester_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    target_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    requester_contact_id = table.Column<Guid>(type: "uuid", nullable: false),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    expires_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    accepted_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    declined_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    revoked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    responded_by_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_connection_requests", x => x.id);
                    table.ForeignKey(
                        name: "FK_personal_connection_requests_personal_contacts_requester_co~",
                        column: x => x.requester_contact_id,
                        principalSchema: "consumer",
                        principalTable: "personal_contacts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "personal_debt_relationships",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    ledger_owner_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    creditor_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    creditor_contact_id = table.Column<Guid>(type: "uuid", nullable: true),
                    debtor_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    debtor_contact_id = table.Column<Guid>(type: "uuid", nullable: true),
                    currency_code = table.Column<string>(type: "character(3)", fixedLength: true, maxLength: 3, nullable: false),
                    current_balance = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    due_date_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    transaction_date = table.Column<DateOnly>(type: "date", nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    destination_organization_id = table.Column<Guid>(type: "uuid", nullable: true),
                    destination_credit_customer_id = table.Column<Guid>(type: "uuid", nullable: true),
                    migration_batch_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    aggregate_version = table.Column<int>(type: "integer", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_debt_relationships", x => x.id);
                    table.CheckConstraint("ck_personal_debt_relationships_creditor_side", "(creditor_user_identity_id IS NOT NULL AND creditor_contact_id IS NULL) OR (creditor_user_identity_id IS NULL AND creditor_contact_id IS NOT NULL)");
                    table.CheckConstraint("ck_personal_debt_relationships_debtor_side", "(debtor_user_identity_id IS NOT NULL AND debtor_contact_id IS NULL) OR (debtor_user_identity_id IS NULL AND debtor_contact_id IS NOT NULL)");
                    table.ForeignKey(
                        name: "FK_personal_debt_relationships_personal_contacts_creditor_cont~",
                        column: x => x.creditor_contact_id,
                        principalSchema: "consumer",
                        principalTable: "personal_contacts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_personal_debt_relationships_personal_contacts_debtor_contac~",
                        column: x => x.debtor_contact_id,
                        principalSchema: "consumer",
                        principalTable: "personal_contacts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "personal_reward_claims",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    personal_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    claim_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    claim_key = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    points_awarded = table.Column<int>(type: "integer", nullable: false),
                    reward_transaction_id = table.Column<Guid>(type: "uuid", nullable: false),
                    claimed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_reward_claims", x => x.id);
                    table.ForeignKey(
                        name: "FK_personal_reward_claims_personal_reward_transactions_reward_~",
                        column: x => x.reward_transaction_id,
                        principalSchema: "consumer",
                        principalTable: "personal_reward_transactions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "personal_utang_migration_items",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    batch_id = table.Column<Guid>(type: "uuid", nullable: false),
                    source_type = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    source_record_id = table.Column<Guid>(type: "uuid", nullable: false),
                    destination_type = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    destination_record_id = table.Column<Guid>(type: "uuid", nullable: true),
                    opening_balance_amount = table.Column<decimal>(type: "numeric(18,4)", nullable: true),
                    currency_code = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: true),
                    notes_snapshot = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true),
                    due_date_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    history_entry_ids_csv = table.Column<string>(type: "character varying(4000)", maxLength: 4000, nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    blocked_reason = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_utang_migration_items", x => x.id);
                    table.ForeignKey(
                        name: "FK_personal_utang_migration_items_personal_utang_migration_bat~",
                        column: x => x.batch_id,
                        principalSchema: "consumer",
                        principalTable: "personal_utang_migration_batches",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "personal_reminders",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    debt_relationship_id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_by_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    audience = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    schedule_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    message = table.Column<string>(type: "character varying(280)", maxLength: 280, nullable: true),
                    scheduled_for_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    next_delivery_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    delivered_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    delivery_attempt_count = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_reminders", x => x.id);
                    table.ForeignKey(
                        name: "FK_personal_reminders_personal_debt_relationships_debt_relatio~",
                        column: x => x.debt_relationship_id,
                        principalSchema: "consumer",
                        principalTable: "personal_debt_relationships",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "personal_utang_entries",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    relationship_id = table.Column<Guid>(type: "uuid", nullable: false),
                    entry_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    amount = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    signed_delta = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    balance_after = table.Column<decimal>(type: "numeric(18,4)", nullable: false),
                    notes = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true),
                    due_date_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    transaction_date = table.Column<DateOnly>(type: "date", nullable: true),
                    created_by_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    resolved_by_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    resolved_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    dispute_reason = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    intent = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false, defaultValue: "Regular"),
                    settlement_balance_snapshot = table.Column<decimal>(type: "numeric(18,4)", nullable: true),
                    confirmation_source = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false, defaultValue: "None")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_utang_entries", x => x.id);
                    table.CheckConstraint("ck_personal_utang_entries_positive_amount", "amount > 0");
                    table.ForeignKey(
                        name: "FK_personal_utang_entries_personal_debt_relationships_relation~",
                        column: x => x.relationship_id,
                        principalSchema: "consumer",
                        principalTable: "personal_debt_relationships",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "personal_utang_invitations",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    debt_relationship_id = table.Column<Guid>(type: "uuid", nullable: false),
                    invitee_contact_id = table.Column<Guid>(type: "uuid", nullable: false),
                    invited_by_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    invite_target_normalized_email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: true),
                    invite_target_phone = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    token_hash = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    expires_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    accepted_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    declined_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    revoked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    accepted_by_user_identity_id = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_utang_invitations", x => x.id);
                    table.ForeignKey(
                        name: "FK_personal_utang_invitations_personal_contacts_invitee_contac~",
                        column: x => x.invitee_contact_id,
                        principalSchema: "consumer",
                        principalTable: "personal_contacts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_personal_utang_invitations_personal_debt_relationships_debt~",
                        column: x => x.debt_relationship_id,
                        principalSchema: "consumer",
                        principalTable: "personal_debt_relationships",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "personal_notification_deliveries",
                schema: "consumer",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    reminder_id = table.Column<Guid>(type: "uuid", nullable: true),
                    notification_id = table.Column<Guid>(type: "uuid", nullable: true),
                    recipient_user_identity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    channel = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    preview_text = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    attempted_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    delivered_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    failure_reason = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_personal_notification_deliveries", x => x.id);
                    table.ForeignKey(
                        name: "FK_personal_notification_deliveries_personal_in_app_notificati~",
                        column: x => x.notification_id,
                        principalSchema: "consumer",
                        principalTable: "personal_in_app_notifications",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_personal_notification_deliveries_personal_reminders_reminde~",
                        column: x => x.reminder_id,
                        principalSchema: "consumer",
                        principalTable: "personal_reminders",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "ix_personal_addresses_user_identity_id",
                schema: "consumer",
                table: "personal_addresses",
                column: "user_identity_id");

            migrationBuilder.CreateIndex(
                name: "ux_personal_addresses_one_primary",
                schema: "consumer",
                table: "personal_addresses",
                columns: new[] { "user_identity_id", "is_primary" },
                unique: true,
                filter: "is_primary = TRUE");

            migrationBuilder.CreateIndex(
                name: "IX_personal_connection_requests_requester_contact_id",
                schema: "consumer",
                table: "personal_connection_requests",
                column: "requester_contact_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_connection_requests_requester_target_status",
                schema: "consumer",
                table: "personal_connection_requests",
                columns: new[] { "requester_user_identity_id", "target_user_identity_id", "status" });

            migrationBuilder.CreateIndex(
                name: "IX_personal_contacts_owner_user_identity_id",
                schema: "consumer",
                table: "personal_contacts",
                column: "owner_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "ux_personal_contacts_owner_active_email",
                schema: "consumer",
                table: "personal_contacts",
                columns: new[] { "owner_user_identity_id", "email" },
                unique: true,
                filter: "email IS NOT NULL AND status = 'Active' AND is_deleted = FALSE");

            migrationBuilder.CreateIndex(
                name: "IX_personal_debt_relationships_creditor_contact_id",
                schema: "consumer",
                table: "personal_debt_relationships",
                column: "creditor_contact_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_debt_relationships_creditor_user_identity_id",
                schema: "consumer",
                table: "personal_debt_relationships",
                column: "creditor_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_debt_relationships_debtor_contact_id",
                schema: "consumer",
                table: "personal_debt_relationships",
                column: "debtor_contact_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_debt_relationships_debtor_user_identity_id",
                schema: "consumer",
                table: "personal_debt_relationships",
                column: "debtor_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_debt_relationships_ledger_owner_user_identity_id",
                schema: "consumer",
                table: "personal_debt_relationships",
                column: "ledger_owner_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_feature_definitions_is_active",
                schema: "consumer",
                table: "personal_feature_definitions",
                column: "is_active");

            migrationBuilder.CreateIndex(
                name: "ix_personal_feature_entitlements_user_feature_status",
                schema: "consumer",
                table: "personal_feature_entitlements",
                columns: new[] { "personal_user_id", "feature_code", "status" });

            migrationBuilder.CreateIndex(
                name: "ix_personal_feature_entitlements_user_feature_window",
                schema: "consumer",
                table: "personal_feature_entitlements",
                columns: new[] { "personal_user_id", "feature_code", "starts_at_utc", "ends_at_utc" });

            migrationBuilder.CreateIndex(
                name: "IX_personal_in_app_notifications_recipient_user_identity_id",
                schema: "consumer",
                table: "personal_in_app_notifications",
                column: "recipient_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_notification_deliveries_notification_id",
                schema: "consumer",
                table: "personal_notification_deliveries",
                column: "notification_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_notification_deliveries_recipient_user_identity_id",
                schema: "consumer",
                table: "personal_notification_deliveries",
                column: "recipient_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_notification_deliveries_reminder_id",
                schema: "consumer",
                table: "personal_notification_deliveries",
                column: "reminder_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_org_connection_blocks_personal_active",
                schema: "consumer",
                table: "personal_organization_connection_blocks",
                column: "personal_user_identity_id",
                filter: "status = 'Active'");

            migrationBuilder.CreateIndex(
                name: "ux_personal_org_connection_blocks_pair",
                schema: "consumer",
                table: "personal_organization_connection_blocks",
                columns: new[] { "personal_user_identity_id", "organization_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_personal_reminders_debt_relationship_id",
                schema: "consumer",
                table: "personal_reminders",
                column: "debt_relationship_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_reminders_next_delivery_at_utc",
                schema: "consumer",
                table: "personal_reminders",
                column: "next_delivery_at_utc");

            migrationBuilder.CreateIndex(
                name: "ux_personal_reward_claims_transaction",
                schema: "consumer",
                table: "personal_reward_claims",
                column: "reward_transaction_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ux_personal_reward_claims_user_type_key",
                schema: "consumer",
                table: "personal_reward_claims",
                columns: new[] { "personal_user_id", "claim_type", "claim_key" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_personal_reward_transactions_user_created",
                schema: "consumer",
                table: "personal_reward_transactions",
                columns: new[] { "personal_user_id", "created_at_utc", "id" });

            migrationBuilder.CreateIndex(
                name: "ux_personal_reward_transactions_user_idempotency",
                schema: "consumer",
                table: "personal_reward_transactions",
                columns: new[] { "personal_user_id", "idempotency_key" },
                unique: true,
                filter: "idempotency_key IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "ix_personal_shared_utang_preferences_owner_counterparty",
                schema: "consumer",
                table: "personal_shared_utang_preferences",
                columns: new[] { "owner_user_identity_id", "counterparty_user_identity_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_personal_todos_owner_due",
                schema: "consumer",
                table: "personal_todos",
                columns: new[] { "owner_user_identity_id", "due_at_utc" });

            migrationBuilder.CreateIndex(
                name: "ix_personal_todos_owner_status",
                schema: "consumer",
                table: "personal_todos",
                columns: new[] { "owner_user_identity_id", "status" });

            migrationBuilder.CreateIndex(
                name: "ix_personal_todos_owner_user_identity_id",
                schema: "consumer",
                table: "personal_todos",
                column: "owner_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_todos_status_reminder",
                schema: "consumer",
                table: "personal_todos",
                columns: new[] { "status", "reminder_at_utc" },
                filter: "reminder_at_utc IS NOT NULL AND reminder_notified_at_utc IS NULL");

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_entries_relationship_id",
                schema: "consumer",
                table: "personal_utang_entries",
                column: "relationship_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_entries_relationship_id_status",
                schema: "consumer",
                table: "personal_utang_entries",
                columns: new[] { "relationship_id", "status" });

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_invitations_invite_target_normalized_email",
                schema: "consumer",
                table: "personal_utang_invitations",
                column: "invite_target_normalized_email");

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_invitations_invited_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_invitations",
                column: "invited_by_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_invitations_invitee_contact_id",
                schema: "consumer",
                table: "personal_utang_invitations",
                column: "invitee_contact_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_utang_invitations_relationship_contact_status",
                schema: "consumer",
                table: "personal_utang_invitations",
                columns: new[] { "debt_relationship_id", "invitee_contact_id", "status" });

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_invitations_token_hash",
                schema: "consumer",
                table: "personal_utang_invitations",
                column: "token_hash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_personal_utang_migration_batches_destination_org",
                schema: "consumer",
                table: "personal_utang_migration_batches",
                column: "destination_organization_id");

            migrationBuilder.CreateIndex(
                name: "ux_personal_utang_migration_batches_owner_idempotency",
                schema: "consumer",
                table: "personal_utang_migration_batches",
                columns: new[] { "owner_user_identity_id", "idempotency_key" },
                unique: true,
                filter: "idempotency_key IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "ix_personal_utang_migration_items_batch_id",
                schema: "consumer",
                table: "personal_utang_migration_items",
                column: "batch_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_utang_migration_items_source_status",
                schema: "consumer",
                table: "personal_utang_migration_items",
                columns: new[] { "source_type", "source_record_id", "status" });

            // SQL-managed: EF cannot model LEAST/GREATEST unordered pending pairs.
            migrationBuilder.Sql(
                """
                CREATE UNIQUE INDEX ux_personal_connection_requests_pending_user_pair
                ON consumer.personal_connection_requests (
                    LEAST(requester_user_identity_id, target_user_identity_id),
                    GREATEST(requester_user_identity_id, target_user_identity_id))
                WHERE status = 'Pending';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                DROP INDEX IF EXISTS consumer.ux_personal_connection_requests_pending_user_pair;
                """);

            migrationBuilder.DropTable(
                name: "personal_account_settings",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_addresses",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_connection_requests",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_feature_definitions",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_feature_entitlements",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_notification_deliveries",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_organization_connection_blocks",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_reward_balances",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_reward_claims",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_shared_utang_preferences",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_todos",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_user_profiles",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_utang_entries",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_utang_invitations",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_utang_migration_items",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_in_app_notifications",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_reminders",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_reward_transactions",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_utang_migration_batches",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_debt_relationships",
                schema: "consumer");

            migrationBuilder.DropTable(
                name: "personal_contacts",
                schema: "consumer");
        }
    }
}

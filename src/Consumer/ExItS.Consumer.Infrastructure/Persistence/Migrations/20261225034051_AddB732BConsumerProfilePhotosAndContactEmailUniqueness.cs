using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.Consumer.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddB732BConsumerProfilePhotosAndContactEmailUniqueness : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ux_personal_contacts_owner_active_email",
                schema: "consumer",
                table: "personal_contacts");

            migrationBuilder.AddColumn<byte[]>(
                name: "profile_photo_content",
                schema: "consumer",
                table: "personal_user_profiles",
                type: "bytea",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "profile_photo_content_type",
                schema: "consumer",
                table: "personal_user_profiles",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "profile_photo_sha256",
                schema: "consumer",
                table: "personal_user_profiles",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "profile_photo_size_bytes",
                schema: "consumer",
                table: "personal_user_profiles",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "profile_photo_updated_at_utc",
                schema: "consumer",
                table: "personal_user_profiles",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "normalized_email",
                schema: "consumer",
                table: "personal_contacts",
                type: "character varying(320)",
                maxLength: 320,
                nullable: true,
                computedColumnSql: "NULLIF(lower(btrim(email)), '')",
                stored: true);

            migrationBuilder.AddCheckConstraint(
                name: "ck_personal_user_profiles_photo_size",
                schema: "consumer",
                table: "personal_user_profiles",
                sql: "profile_photo_size_bytes IS NULL OR (profile_photo_size_bytes > 0 AND profile_photo_size_bytes <= 2097152)");

            // Safely reconcile any pre-existing active duplicate emails before creating the normalized unique index:
            // 1. Prioritize contacts holding financial, connection, invitation, migration, or linked-user references as active survivors (rn = 1).
            // 2. Refuse silent financial/contact data loss if multiple active duplicates in the same (owner, normalized_email) group hold protected references.
            // 3. Backfill missing phone onto the canonical survivor when available, then soft-archive unreferenced race duplicates without deleting rows.
            migrationBuilder.Sql(
                """
                DO $$
                DECLARE
                    v_conflict RECORD;
                BEGIN
                    WITH classified AS (
                        SELECT
                            c.id,
                            c.owner_user_identity_id,
                            c.normalized_email,
                            c.phone,
                            c.created_at_utc,
                            (
                                c.linked_user_identity_id IS NOT NULL
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_debt_relationships r
                                    WHERE r.creditor_contact_id = c.id OR r.debtor_contact_id = c.id
                                )
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_connection_requests cr
                                    WHERE cr.requester_contact_id = c.id
                                )
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_utang_invitations i
                                    WHERE i.invitee_contact_id = c.id
                                )
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_utang_migration_items m
                                    WHERE m.source_type = 'PersonalContact' AND m.source_record_id = c.id
                                )
                            ) AS has_protected_refs
                        FROM consumer.personal_contacts c
                        WHERE c.normalized_email IS NOT NULL
                          AND c.is_deleted = FALSE
                          AND c.status NOT IN ('Deleted', 'Archived')
                    ),
                    ranked AS (
                        SELECT
                            cl.*,
                            ROW_NUMBER() OVER (
                                PARTITION BY cl.owner_user_identity_id, cl.normalized_email
                                ORDER BY cl.has_protected_refs DESC, cl.created_at_utc ASC, cl.id ASC
                            ) AS rn
                        FROM classified cl
                    )
                    SELECT owner_user_identity_id, normalized_email
                    INTO v_conflict
                    FROM ranked
                    WHERE rn > 1 AND has_protected_refs = TRUE
                    LIMIT 1;

                    IF FOUND THEN
                        RAISE EXCEPTION
                            'Cannot auto-deduplicate consumer.personal_contacts for owner % and email %: multiple active duplicate contacts hold financial or connection records; manual reconciliation is required.',
                            v_conflict.owner_user_identity_id,
                            v_conflict.normalized_email
                            USING ERRCODE = '23505';
                    END IF;

                    WITH classified AS (
                        SELECT
                            c.id,
                            c.owner_user_identity_id,
                            c.normalized_email,
                            c.phone,
                            c.created_at_utc,
                            (
                                c.linked_user_identity_id IS NOT NULL
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_debt_relationships r
                                    WHERE r.creditor_contact_id = c.id OR r.debtor_contact_id = c.id
                                )
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_connection_requests cr
                                    WHERE cr.requester_contact_id = c.id
                                )
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_utang_invitations i
                                    WHERE i.invitee_contact_id = c.id
                                )
                                OR EXISTS (
                                    SELECT 1 FROM consumer.personal_utang_migration_items m
                                    WHERE m.source_type = 'PersonalContact' AND m.source_record_id = c.id
                                )
                            ) AS has_protected_refs
                        FROM consumer.personal_contacts c
                        WHERE c.normalized_email IS NOT NULL
                          AND c.is_deleted = FALSE
                          AND c.status NOT IN ('Deleted', 'Archived')
                    ),
                    ranked AS (
                        SELECT
                            cl.*,
                            ROW_NUMBER() OVER (
                                PARTITION BY cl.owner_user_identity_id, cl.normalized_email
                                ORDER BY cl.has_protected_refs DESC, cl.created_at_utc ASC, cl.id ASC
                            ) AS rn
                        FROM classified cl
                    ),
                    fallback_phones AS (
                        SELECT DISTINCT ON (owner_user_identity_id, normalized_email)
                            owner_user_identity_id,
                            normalized_email,
                            phone
                        FROM ranked
                        WHERE rn > 1 AND phone IS NOT NULL AND btrim(phone) <> ''
                        ORDER BY owner_user_identity_id, normalized_email, rn ASC
                    ),
                    enriched_winners AS (
                        UPDATE consumer.personal_contacts w
                        SET phone = COALESCE(w.phone, fp.phone),
                            email = r.normalized_email,
                            updated_at_utc = now()
                        FROM ranked r
                        LEFT JOIN fallback_phones fp
                          ON fp.owner_user_identity_id = r.owner_user_identity_id
                         AND fp.normalized_email = r.normalized_email
                        WHERE w.id = r.id
                          AND r.rn = 1
                          AND (w.email IS DISTINCT FROM r.normalized_email OR (w.phone IS NULL AND fp.phone IS NOT NULL))
                        RETURNING w.id
                    )
                    UPDATE consumer.personal_contacts dup
                    SET is_deleted = TRUE,
                        status = 'Deleted',
                        deleted_at_utc = COALESCE(dup.deleted_at_utc, now()),
                        updated_at_utc = now()
                    FROM ranked r
                    WHERE dup.id = r.id
                      AND r.rn > 1;
                END
                $$;
                """);

            migrationBuilder.CreateIndex(
                name: "ux_personal_contacts_owner_active_email",
                schema: "consumer",
                table: "personal_contacts",
                columns: new[] { "owner_user_identity_id", "normalized_email" },
                unique: true,
                filter: "normalized_email IS NOT NULL AND is_deleted = FALSE AND status NOT IN ('Deleted', 'Archived')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_personal_user_profiles_photo_size",
                schema: "consumer",
                table: "personal_user_profiles");

            migrationBuilder.DropIndex(
                name: "ux_personal_contacts_owner_active_email",
                schema: "consumer",
                table: "personal_contacts");

            migrationBuilder.DropColumn(
                name: "normalized_email",
                schema: "consumer",
                table: "personal_contacts");

            migrationBuilder.DropColumn(
                name: "profile_photo_content",
                schema: "consumer",
                table: "personal_user_profiles");

            migrationBuilder.DropColumn(
                name: "profile_photo_content_type",
                schema: "consumer",
                table: "personal_user_profiles");

            migrationBuilder.DropColumn(
                name: "profile_photo_sha256",
                schema: "consumer",
                table: "personal_user_profiles");

            migrationBuilder.DropColumn(
                name: "profile_photo_size_bytes",
                schema: "consumer",
                table: "personal_user_profiles");

            migrationBuilder.DropColumn(
                name: "profile_photo_updated_at_utc",
                schema: "consumer",
                table: "personal_user_profiles");

            migrationBuilder.CreateIndex(
                name: "ux_personal_contacts_owner_active_email",
                schema: "consumer",
                table: "personal_contacts",
                columns: new[] { "owner_user_identity_id", "email" },
                unique: true,
                filter: "email IS NOT NULL AND status = 'Active' AND is_deleted = FALSE");
        }
    }
}

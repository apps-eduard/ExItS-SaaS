using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.Consumer.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddConsumerSupportingIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_invitations_accepted_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_invitations",
                column: "accepted_by_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_entries_created_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_entries",
                column: "created_by_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_utang_entries_resolved_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_entries",
                column: "resolved_by_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "ix_personal_shared_utang_prefs_counterparty",
                schema: "consumer",
                table: "personal_shared_utang_preferences",
                column: "counterparty_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_reminders_created_by_user_identity_id",
                schema: "consumer",
                table: "personal_reminders",
                column: "created_by_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_organization_connection_blocks_organization_id",
                schema: "consumer",
                table: "personal_organization_connection_blocks",
                column: "organization_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_contacts_linked_user_identity_id",
                schema: "consumer",
                table: "personal_contacts",
                column: "linked_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_contacts_resolved_user_identity_id",
                schema: "consumer",
                table: "personal_contacts",
                column: "resolved_user_identity_id");

            migrationBuilder.CreateIndex(
                name: "IX_personal_connection_requests_target_user_identity_id",
                schema: "consumer",
                table: "personal_connection_requests",
                column: "target_user_identity_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_personal_utang_invitations_accepted_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_invitations");

            migrationBuilder.DropIndex(
                name: "IX_personal_utang_entries_created_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_entries");

            migrationBuilder.DropIndex(
                name: "IX_personal_utang_entries_resolved_by_user_identity_id",
                schema: "consumer",
                table: "personal_utang_entries");

            migrationBuilder.DropIndex(
                name: "ix_personal_shared_utang_prefs_counterparty",
                schema: "consumer",
                table: "personal_shared_utang_preferences");

            migrationBuilder.DropIndex(
                name: "IX_personal_reminders_created_by_user_identity_id",
                schema: "consumer",
                table: "personal_reminders");

            migrationBuilder.DropIndex(
                name: "IX_personal_organization_connection_blocks_organization_id",
                schema: "consumer",
                table: "personal_organization_connection_blocks");

            migrationBuilder.DropIndex(
                name: "IX_personal_contacts_linked_user_identity_id",
                schema: "consumer",
                table: "personal_contacts");

            migrationBuilder.DropIndex(
                name: "IX_personal_contacts_resolved_user_identity_id",
                schema: "consumer",
                table: "personal_contacts");

            migrationBuilder.DropIndex(
                name: "IX_personal_connection_requests_target_user_identity_id",
                schema: "consumer",
                table: "personal_connection_requests");
        }
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.Consumer.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddConsumerWorkerLeases : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "lease_owner",
                schema: "consumer",
                table: "personal_todos",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "lease_until_utc",
                schema: "consumer",
                table: "personal_todos",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "reminder_delivery_attempt_count",
                schema: "consumer",
                table: "personal_todos",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "lease_owner",
                schema: "consumer",
                table: "personal_reminders",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "lease_until_utc",
                schema: "consumer",
                table: "personal_reminders",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "delivery_key",
                schema: "consumer",
                table: "personal_notification_deliveries",
                type: "character varying(160)",
                maxLength: 160,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "ux_personal_notification_deliveries_delivery_key",
                schema: "consumer",
                table: "personal_notification_deliveries",
                column: "delivery_key",
                unique: true,
                filter: "delivery_key IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "ux_personal_notification_deliveries_delivery_key",
                schema: "consumer",
                table: "personal_notification_deliveries");

            migrationBuilder.DropColumn(
                name: "lease_owner",
                schema: "consumer",
                table: "personal_todos");

            migrationBuilder.DropColumn(
                name: "lease_until_utc",
                schema: "consumer",
                table: "personal_todos");

            migrationBuilder.DropColumn(
                name: "reminder_delivery_attempt_count",
                schema: "consumer",
                table: "personal_todos");

            migrationBuilder.DropColumn(
                name: "lease_owner",
                schema: "consumer",
                table: "personal_reminders");

            migrationBuilder.DropColumn(
                name: "lease_until_utc",
                schema: "consumer",
                table: "personal_reminders");

            migrationBuilder.DropColumn(
                name: "delivery_key",
                schema: "consumer",
                table: "personal_notification_deliveries");
        }
    }
}

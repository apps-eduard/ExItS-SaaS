using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.Platform.Infrastructure.Persistence.Migrations;

/// <summary>
/// Soft-delete columns for personal contacts. Does not remove financial rows.
/// Additive migration for shared Local Validation PostgreSQL (:15533).
/// </summary>
[DbContext(typeof(PlatformDbContext))]
[Migration("20261130140000_AddPersonalContactSoftDelete")]
public partial class AddPersonalContactSoftDelete : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<bool>(
            name: "is_deleted",
            schema: "platform",
            table: "personal_contacts",
            type: "boolean",
            nullable: false,
            defaultValue: false);

        migrationBuilder.AddColumn<DateTimeOffset>(
            name: "deleted_at_utc",
            schema: "platform",
            table: "personal_contacts",
            type: "timestamp with time zone",
            nullable: true);

        migrationBuilder.AddColumn<Guid>(
            name: "deleted_by_user_id",
            schema: "platform",
            table: "personal_contacts",
            type: "uuid",
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "deleted_by_user_id", schema: "platform", table: "personal_contacts");
        migrationBuilder.DropColumn(name: "deleted_at_utc", schema: "platform", table: "personal_contacts");
        migrationBuilder.DropColumn(name: "is_deleted", schema: "platform", table: "personal_contacts");
    }
}

using ExItS.Platform.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.Platform.Infrastructure.Persistence.Migrations;

/// <summary>
/// Nullable transaction_date on personal debt relationships and utang entries.
/// Historical rows stay null — no invented backfill.
/// </summary>
[DbContext(typeof(PlatformDbContext))]
[Migration("20261130120000_AddPersonalUtangTransactionDate")]
public partial class AddPersonalUtangTransactionDate : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateOnly>(
            name: "transaction_date",
            schema: "platform",
            table: "personal_debt_relationships",
            type: "date",
            nullable: true);

        migrationBuilder.AddColumn<DateOnly>(
            name: "transaction_date",
            schema: "platform",
            table: "personal_utang_entries",
            type: "date",
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "transaction_date",
            schema: "platform",
            table: "personal_utang_entries");

        migrationBuilder.DropColumn(
            name: "transaction_date",
            schema: "platform",
            table: "personal_debt_relationships");
    }
}
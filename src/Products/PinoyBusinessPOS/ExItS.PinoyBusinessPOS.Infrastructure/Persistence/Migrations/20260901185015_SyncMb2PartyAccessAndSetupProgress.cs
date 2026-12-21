using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class SyncMb2PartyAccessAndSetupProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "pk_supplier_branch_access",
                schema: "pos",
                table: "supplier_branch_access");

            migrationBuilder.DropPrimaryKey(
                name: "pk_customer_branch_access",
                schema: "pos",
                table: "customer_branch_access");

            migrationBuilder.AddPrimaryKey(
                name: "pk_supplier_branch_access",
                schema: "pos",
                table: "supplier_branch_access",
                columns: new[] { "organization_id", "branch_id", "supplier_id", "grant_source" });

            migrationBuilder.AddPrimaryKey(
                name: "pk_customer_branch_access",
                schema: "pos",
                table: "customer_branch_access",
                columns: new[] { "organization_id", "branch_id", "customer_id", "grant_source" });

            migrationBuilder.CreateTable(
                name: "branch_setup_progress",
                schema: "pos",
                columns: table => new
                {
                    organization_id = table.Column<Guid>(type: "uuid", nullable: false),
                    branch_id = table.Column<Guid>(type: "uuid", nullable: false),
                    last_visited_step = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    started_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    last_visited_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_branch_setup_progress", x => new { x.organization_id, x.branch_id });
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "branch_setup_progress",
                schema: "pos");

            // Pre-SyncMb2 uniqueness is one grant per party/branch. Collapse later grant_source rows
            // so Down can restore the 3-column primary key without 23505.
            migrationBuilder.Sql(
                """
                DELETE FROM pos.supplier_branch_access AS extra
                USING pos.supplier_branch_access AS keeper
                WHERE extra.organization_id = keeper.organization_id
                  AND extra.branch_id = keeper.branch_id
                  AND extra.supplier_id = keeper.supplier_id
                  AND (
                        extra.granted_at_utc > keeper.granted_at_utc
                     OR (extra.granted_at_utc = keeper.granted_at_utc AND extra.grant_source > keeper.grant_source)
                  );
                """);

            migrationBuilder.Sql(
                """
                DELETE FROM pos.customer_branch_access AS extra
                USING pos.customer_branch_access AS keeper
                WHERE extra.organization_id = keeper.organization_id
                  AND extra.branch_id = keeper.branch_id
                  AND extra.customer_id = keeper.customer_id
                  AND (
                        extra.granted_at_utc > keeper.granted_at_utc
                     OR (extra.granted_at_utc = keeper.granted_at_utc AND extra.grant_source > keeper.grant_source)
                  );
                """);

            migrationBuilder.DropPrimaryKey(
                name: "pk_supplier_branch_access",
                schema: "pos",
                table: "supplier_branch_access");

            migrationBuilder.DropPrimaryKey(
                name: "pk_customer_branch_access",
                schema: "pos",
                table: "customer_branch_access");

            migrationBuilder.AddPrimaryKey(
                name: "pk_supplier_branch_access",
                schema: "pos",
                table: "supplier_branch_access",
                columns: new[] { "organization_id", "branch_id", "supplier_id" });

            migrationBuilder.AddPrimaryKey(
                name: "pk_customer_branch_access",
                schema: "pos",
                table: "customer_branch_access",
                columns: new[] { "organization_id", "branch_id", "customer_id" });
        }
    }
}

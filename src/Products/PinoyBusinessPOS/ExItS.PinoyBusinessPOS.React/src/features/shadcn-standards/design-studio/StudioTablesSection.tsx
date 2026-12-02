import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EnterpriseDataTable,
  EnterpriseDataTableMobile,
  enterpriseStatusBadge,
} from "@/components/exits/enterprise-table";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { useResponsiveDataLayout } from "@/components/exits/useResponsiveDataLayout";
import { Button } from "@/components/shadcn/button";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import {
  createEnterpriseDemoColumns,
  createEnterpriseDemoExportColumns,
} from "@/features/shadcn-standards/design-studio/enterprise-table-columns";
import {
  RESPONSIVE_RECORDS_DEFAULT_STRATEGY,
  RESPONSIVE_RECORDS_GLOBAL_DEFAULT_COMMAND,
  RESPONSIVE_RECORDS_MOBILE_LIST_APPEARANCE,
  RESPONSIVE_RECORDS_TABLE_MIN_LG,
  RESPONSIVE_RECORDS_TABLE_MIN_MD,
} from "@/features/ui-standards/responsive-records-global-default";
import {
  generateEnterpriseFixtureRows,
  useEnterpriseTable,
  type EnterpriseFixtureRow,
} from "@/lib/enterprise-table";
import type { EnterpriseExportConfig } from "@/lib/enterprise-table/enterprise-export";

type StatusFilter = "all" | "open" | "paid" | "void";

/**
 * Main Design Studio Tables sample — renders the authoritative shared
 * EnterpriseDataTable (Footer V3/V4). Fixtures/controls stay Studio-only.
 * Production ExitsTable is unchanged.
 */
export function StudioTablesSection() {
  const controls = useDesignStudioControls();
  const controlSize = controls.size;
  const toolbarButtonSize = controls.size;
  const columns = useMemo(() => createEnterpriseDemoColumns(), []);
  const allRows = useMemo(() => generateEnterpriseFixtureRows(120), []);
  const { layout } = useResponsiveDataLayout({
    strategy: RESPONSIVE_RECORDS_DEFAULT_STRATEGY,
    tableMinWidthPx: RESPONSIVE_RECORDS_TABLE_MIN_MD,
  });
  const exportConfig = useMemo<EnterpriseExportConfig<EnterpriseFixtureRow>>(
    () => ({
      title: "ExItS Design Studio · DEV Fixture Table",
      filenameBase: "exits-studio-dev-fixture",
      columns: createEnterpriseDemoExportColumns(),
      mode: "client",
      enablePrint: true,
      enableExport: true,
      maxClientExportRows: 5_000,
    }),
    [],
  );

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [simulateLoading, setSimulateLoading] = useState(false);

  const data = useMemo(() => {
    if (simulateEmpty) return [] as EnterpriseFixtureRow[];
    if (statusFilter === "all") return allRows;
    return allRows.filter((row) => row.status === statusFilter);
  }, [allRows, simulateEmpty, statusFilter]);

  const ent = useEnterpriseTable({
    mode: "client",
    columns: columns as ColumnDef<EnterpriseFixtureRow, unknown>[],
    data,
    getRowId: (row) => row.id,
    initialPageSize: 10,
    tableId: "studio-main-tables",
  });

  const selectedCount = ent.table.getFilteredSelectedRowModel().rows.length;
  const status: typeof ent.status = simulateLoading
    ? "loading"
    : simulateEmpty
      ? "empty"
      : ent.status;

  const filters = (
    <>
      {(["all", "open", "paid", "void"] as const).map((value) => (
        <Button
          key={value}
          size={toolbarButtonSize}
          variant={statusFilter === value ? "default" : "outline"}
          onClick={() => setStatusFilter(value)}
        >
          {value === "all" ? "All" : value}
        </Button>
      ))}
    </>
  );

  const demoControls = (
    <>
      <Button
        size={toolbarButtonSize}
        variant={simulateLoading ? "secondary" : "outline"}
        onClick={() => setSimulateLoading((v) => !v)}
      >
        {simulateLoading ? "Show data" : "Loading"}
      </Button>
      <Button
        size={toolbarButtonSize}
        variant={simulateEmpty ? "secondary" : "outline"}
        onClick={() => setSimulateEmpty((v) => !v)}
      >
        {simulateEmpty ? "Restore" : "Empty"}
      </Button>
    </>
  );

  return (
    <div data-testid="studio-tables-section" className="studio-tables-section">
      <div className="exits-design-studio__section-head">
        <h1 className="exs-type-page">Tables</h1>
        <p className="exs-type-secondary">
          Live preview of the shared EnterpriseDataTable — Footer V4, fill-width
          columns, Print and Export. Appearance tokens apply immediately. Soft Glass
          ExitsTable remains unchanged in production.
        </p>
        <p
          className="exs-type-caption mt-2"
          data-testid="studio-responsive-records-standard"
        >
          {RESPONSIVE_RECORDS_GLOBAL_DEFAULT_COMMAND} · Auto · mobile{" "}
          {RESPONSIVE_RECORDS_MOBILE_LIST_APPEARANCE} list · tablet ≥
          {RESPONSIVE_RECORDS_TABLE_MIN_MD}px when content fits · desktop table ≥
          {RESPONSIVE_RECORDS_TABLE_MIN_LG}px · one dataset · Card List only on
          request · no page migration / no Clean↔Card preference yet
        </p>
      </div>

      <div
        className="studio-enterprise-table-host"
        data-testid="studio-main-table-card"
      >
        <p className="studio-enterprise-table-host__meta exs-type-caption">
          {selectedCount} selected · layout {layout} · density {controls.density} ·{" "}
          {allRows.length} DEV fixture rows · Print/Export · Footer V4
        </p>

        {/*
          studio-responsive-table: stable test hook for dark-contrast / live e2e.
          Do NOT wrap EnterpriseDataTable in .studio-shadcn-table card chrome —
          that double-nested shell collapsed usable mobile width.
        */}
        <div
          className="studio-enterprise-table-host__table"
          data-shell="shadcn"
          data-testid="studio-responsive-table"
          data-shared-table="enterprise-data-table"
        >
          <EnterpriseDataTable
            table={ent.table}
            status={status}
            error={ent.error}
            totalRowCount={ent.totalRowCount}
            totalKnown={ent.totalKnown}
            globalFilter={ent.globalFilter}
            onGlobalFilterChange={ent.setGlobalFilter}
            controlSize={controlSize}
            testId="studio-main-enterprise-table"
            onResetColumnLayout={ent.resetColumnLayout}
            toolbarFilters={filters}
            toolbarDemoControls={demoControls}
            exportConfig={exportConfig}
            showTableBody={layout !== "list"}
            emptyTitle="No fixture rows"
            emptyDetail="Design Studio sample data only — adjust filters or restore the fixture."
            afterToolbar={
              layout === "list" ? (
                <EnterpriseDataTableMobile
                  table={ent.table}
                  testId="studio-main-enterprise-mobile"
                  renderCard={(row) => (
                    <>
                      <p className="exits-ent-table__mobile-card-title">
                        {row.original.name}
                      </p>
                      <div className="exits-ent-table__mobile-card-meta">
                        <span className="exits-ent-table__mobile-card-sku">
                          {row.original.sku}
                        </span>
                        <span className="exits-ent-table__mobile-card-amount">
                          <MoneyDisplay amount={row.original.amount} variant="table" />
                        </span>
                        {enterpriseStatusBadge(row.original.status)}
                      </div>
                    </>
                  )}
                />
              ) : null
            }
          />
        </div>
      </div>
    </div>
  );
}

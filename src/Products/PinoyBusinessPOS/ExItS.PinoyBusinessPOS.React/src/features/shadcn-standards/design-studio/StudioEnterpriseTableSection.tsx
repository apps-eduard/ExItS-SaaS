import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  EnterpriseDataTable,
  EnterpriseDataTableMobile,
} from "@/components/exits/enterprise-table";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { useResponsiveDataLayout } from "@/components/exits/useResponsiveDataLayout";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { createEnterpriseDemoColumns } from "@/features/shadcn-standards/design-studio/enterprise-table-columns";
import {
  createEnterpriseFixtureServerAdapter,
  createEnterpriseLargeServerFixtureAdapter,
  generateEnterpriseFixtureRows,
  useEnterpriseTable,
  type EnterpriseFixtureRow,
} from "@/lib/enterprise-table";

function SectionHead() {
  return (
    <div className="exits-design-studio__section-head">
      <h1 className="exs-type-page">Enterprise Table</h1>
      <p className="exs-type-secondary">
        TanStack Table v8 + Virtual — shared toolbar/footer, column management, Inter numeric
        amounts. DEV fixtures only. Production ExitsTable migration deferred.
      </p>
    </div>
  );
}

function DemoShell({
  title,
  description,
  children,
  badge,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  badge?: string;
}) {
  return (
    <section className="studio-card md:col-span-2 xl:col-span-3" data-testid="enterprise-table-demo">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="exs-type-card m-0">{title}</h2>
        {badge ? <Badge variant="secondary">{badge}</Badge> : null}
      </div>
      <p className="studio-card__desc exs-type-caption">{description}</p>
      {children}
    </section>
  );
}

function ClientDemo({
  columns,
  controlSize,
}: {
  columns: ColumnDef<EnterpriseFixtureRow, unknown>[];
  controlSize: "sm" | "md" | "lg" | "default";
}) {
  const data = useMemo(() => generateEnterpriseFixtureRows(100), []);
  const { layout } = useResponsiveDataLayout({ tableMinWidthPx: 768 });
  const ent = useEnterpriseTable({
    mode: "client",
    columns,
    data,
    getRowId: (row) => row.id,
    initialPageSize: 10,
    tableId: "studio-ent-client-v2",
  });

  return (
    <DemoShell
      title="Client-side · 100 DEV rows"
      description="Shared V3 footer: selection + range · rows/page · numbered pagination (Primary Filled active). Columns menu: visibility, reorder, pin, reset."
      badge="CLIENT"
    >
      <EnterpriseDataTable
        table={ent.table}
        status={ent.status}
        error={ent.error}
        totalRowCount={ent.totalRowCount}
        totalKnown={ent.totalKnown}
        globalFilter={ent.globalFilter}
        onGlobalFilterChange={ent.setGlobalFilter}
        controlSize={controlSize}
        testId="ent-client-table"
        onResetColumnLayout={ent.resetColumnLayout}
        showTableBody={layout !== "list"}
        afterToolbar={
          layout === "list" ? (
            <EnterpriseDataTableMobile
              table={ent.table}
              testId="ent-client-mobile"
              renderCard={(row) => (
                <div>
                  <div className="exs-type-label">{row.original.name}</div>
                  <div className="exs-type-caption">
                    {row.original.sku} · <MoneyDisplay amount={row.original.amount} variant="table" />{" "}
                    · {row.original.status}
                  </div>
                </div>
              )}
            />
          ) : null
        }
      />
    </DemoShell>
  );
}

function ServerDemo({
  columns,
  controlSize,
}: {
  columns: ColumnDef<EnterpriseFixtureRow, unknown>[];
  controlSize: "sm" | "md" | "lg" | "default";
}) {
  const [forceError, setForceError] = useState(false);
  const adapter = useMemo(() => {
    const base = createEnterpriseFixtureServerAdapter({ datasetSize: 1_000, latencyMs: 220 });
    if (!forceError) return base;
    return {
      ...base,
      fetchPage: async () => {
        throw new Error("DEV simulated server failure");
      },
    };
  }, [forceError]);

  const ent = useEnterpriseTable({
    mode: "server",
    columns,
    getRowId: (row) => row.id,
    serverAdapter: adapter,
    initialPageSize: 25,
    tableId: "studio-ent-server-v2",
  });

  return (
    <DemoShell
      title="Server mode · fixture adapter (1,000)"
      description="Manual sorting/filtering/pagination via TanStack Query. Shared footer first/prev/next/last."
      badge="SERVER FIXTURE"
    >
      <div className="mb-3 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={forceError ? "destructive" : "outline"}
          onClick={() => setForceError((v) => !v)}
        >
          {forceError ? "Clear error sim" : "Simulate error"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            ent.setGlobalFilter("zzzz-no-match");
          }}
        >
          Force empty
        </Button>
        <Button size="sm" variant="outline" onClick={() => ent.setGlobalFilter("")}>
          Clear search
        </Button>
      </div>
      <EnterpriseDataTable
        table={ent.table}
        status={ent.status}
        error={ent.error}
        totalRowCount={ent.totalRowCount}
        totalKnown={ent.totalKnown}
        globalFilter={ent.globalFilter}
        onGlobalFilterChange={ent.setGlobalFilter}
        isFetching={ent.isFetching}
        controlSize={controlSize}
        testId="ent-server-table"
        onResetColumnLayout={ent.resetColumnLayout}
        emptyTitle="No DEV rows match"
        emptyDetail="Clear search or filters to restore the fixture page."
      />
    </DemoShell>
  );
}

function FooterDemo({
  columns,
  controlSize,
}: {
  columns: ColumnDef<EnterpriseFixtureRow, unknown>[];
  controlSize: "sm" | "md" | "lg" | "default";
}) {
  const data = useMemo(() => generateEnterpriseFixtureRows(250), []);
  const ent = useEnterpriseTable({
    mode: "client",
    columns,
    data,
    getRowId: (row) => row.id,
    initialPageSize: 10,
    tableId: "studio-ent-footer-v3",
  });

  return (
    <DemoShell
      title="Footer V3 · numbered pages"
      description="Desktop: left range/selection · center rows/page · right First/Prev/numbers/Next/Last. Mobile: compact Prev · page · Next. DEV fixture 250 rows."
      badge="FOOTER V3"
    >
      <EnterpriseDataTable
        table={ent.table}
        status={ent.status}
        error={ent.error}
        totalRowCount={ent.totalRowCount}
        totalKnown={ent.totalKnown}
        globalFilter={ent.globalFilter}
        onGlobalFilterChange={ent.setGlobalFilter}
        controlSize={controlSize}
        testId="ent-footer-v3-table"
        onResetColumnLayout={ent.resetColumnLayout}
      />
    </DemoShell>
  );
}

function UnknownTotalDemo({
  columns,
  controlSize,
}: {
  columns: ColumnDef<EnterpriseFixtureRow, unknown>[];
  controlSize: "sm" | "md" | "lg" | "default";
}) {
  const adapter = useMemo(
    () => createEnterpriseFixtureServerAdapter({ datasetSize: 1_000, latencyMs: 120 }),
    [],
  );
  const ent = useEnterpriseTable({
    mode: "server",
    columns,
    getRowId: (row) => row.id,
    serverAdapter: adapter,
    initialPageSize: 25,
    totalKnown: false,
    tableId: "studio-ent-unknown-total",
  });

  return (
    <DemoShell
      title="Unknown total · cursor-style"
      description="pageCount=-1 — Prev/Next only; no invented last page or total count. Simulates cursor APIs without reliable totals."
      badge="UNKNOWN TOTAL"
    >
      <EnterpriseDataTable
        table={ent.table}
        status={ent.status}
        error={ent.error}
        totalRowCount={ent.totalRowCount}
        totalKnown={ent.totalKnown}
        globalFilter={ent.globalFilter}
        onGlobalFilterChange={ent.setGlobalFilter}
        isFetching={ent.isFetching}
        controlSize={controlSize}
        testId="ent-unknown-total-table"
        onResetColumnLayout={ent.resetColumnLayout}
      />
    </DemoShell>
  );
}

function VirtualDemo({
  columns,
  controlSize,
}: {
  columns: ColumnDef<EnterpriseFixtureRow, unknown>[];
  controlSize: "sm" | "md" | "lg" | "default";
}) {
  const data = useMemo(() => generateEnterpriseFixtureRows(10_000), []);
  const ent = useEnterpriseTable({
    mode: "client",
    columns,
    data,
    getRowId: (row) => row.id,
    initialPageSize: 500,
  });

  return (
    <DemoShell
      title="Virtualized window · 10,000 DEV rows"
      description="Client dataset with page size 500; only the visible range (+ overscan) is rendered."
      badge="VIRTUAL"
    >
      <EnterpriseDataTable
        table={ent.table}
        status={ent.status}
        error={ent.error}
        totalRowCount={ent.totalRowCount}
        globalFilter={ent.globalFilter}
        onGlobalFilterChange={ent.setGlobalFilter}
        virtualized
        estimateRowHeight={44}
        overscan={14}
        controlSize={controlSize}
        testId="ent-virtual-table"
        onResetColumnLayout={ent.resetColumnLayout}
        className="[--ent-virtual-max-h:24rem]"
      />
    </DemoShell>
  );
}

function LargeServerDemo({
  columns,
  controlSize,
}: {
  columns: ColumnDef<EnterpriseFixtureRow, unknown>[];
  controlSize: "sm" | "md" | "lg" | "default";
}) {
  const adapter = useMemo(
    () => createEnterpriseLargeServerFixtureAdapter({ datasetSize: 100_000, latencyMs: 100 }),
    [],
  );
  const ent = useEnterpriseTable({
    mode: "server",
    columns,
    getRowId: (row) => row.id,
    serverAdapter: adapter,
    initialPageSize: 50,
  });

  return (
    <DemoShell
      title="100,000-row server simulation"
      description="On-demand page generation — browser does not allocate or render 100,000 rows."
      badge="SERVER · 100k SIM"
    >
      <EnterpriseDataTable
        table={ent.table}
        status={ent.status}
        error={ent.error}
        totalRowCount={ent.totalRowCount}
        totalKnown={ent.totalKnown}
        globalFilter={ent.globalFilter}
        onGlobalFilterChange={ent.setGlobalFilter}
        isFetching={ent.isFetching}
        virtualized
        estimateRowHeight={44}
        controlSize={controlSize}
        testId="ent-large-server-table"
        onResetColumnLayout={ent.resetColumnLayout}
        className="[--ent-virtual-max-h:22rem]"
      />
    </DemoShell>
  );
}

function TypographyDemo() {
  return (
    <DemoShell
      title="Typography · Inter + MoneyDisplay"
      description="Scoped Inter under data-exits-design-system=shadcn. DEV sample amounts only."
      badge="TYPE"
    >
      <div className="grid gap-4 sm:grid-cols-2" data-testid="ent-typography-demo">
        <div className="space-y-2">
          <div className="exs-type-page">Page title</div>
          <div className="exs-type-section">Section title</div>
          <div className="exs-type-card">Card title</div>
          <p className="exs-type-body m-0">Body copy for Studio surfaces.</p>
          <p className="exs-type-secondary m-0">Secondary supporting text.</p>
          <p className="exs-type-label m-0">Label</p>
          <p className="exs-type-caption m-0">Caption · 13px</p>
        </div>
        <div className="space-y-3">
          <div>
            <div className="exs-type-caption mb-1">KPI</div>
            <MoneyDisplay amount={128450.75} variant="kpi" />
          </div>
          <div>
            <div className="exs-type-caption mb-1">Table</div>
            <MoneyDisplay amount={1124} variant="table" />
          </div>
          <div>
            <div className="exs-type-caption mb-1">Zero / negative</div>
            <div className="flex flex-wrap gap-3">
              <MoneyDisplay amount={0} variant="table" />
              <MoneyDisplay amount={-42.5} variant="table" />
            </div>
          </div>
        </div>
      </div>
    </DemoShell>
  );
}

export function StudioEnterpriseTableSection() {
  const controls = useDesignStudioControls();
  const columns = useMemo(() => createEnterpriseDemoColumns(), []);
  const controlSize = controls.size;

  return (
    <div data-testid="studio-enterprise-table-section">
      <SectionHead />
      <Tabs defaultValue="client" className="w-full">
        <TabsList className="mb-4 flex h-auto flex-wrap gap-1">
          <TabsTrigger value="client">Client</TabsTrigger>
          <TabsTrigger value="server">Server fixture</TabsTrigger>
          <TabsTrigger value="footer">Footer V3</TabsTrigger>
          <TabsTrigger value="virtual">Virtual 10k</TabsTrigger>
          <TabsTrigger value="large">100k server sim</TabsTrigger>
          <TabsTrigger value="type">Typography</TabsTrigger>
        </TabsList>
        <TabsContent value="client">
          <div className="exits-design-studio__grid exits-design-studio__grid--wide">
            <ClientDemo columns={columns} controlSize={controlSize} />
          </div>
        </TabsContent>
        <TabsContent value="server">
          <div className="exits-design-studio__grid exits-design-studio__grid--wide">
            <ServerDemo columns={columns} controlSize={controlSize} />
          </div>
        </TabsContent>
        <TabsContent value="footer">
          <div className="exits-design-studio__grid exits-design-studio__grid--wide">
            <FooterDemo columns={columns} controlSize={controlSize} />
            <UnknownTotalDemo columns={columns} controlSize={controlSize} />
          </div>
        </TabsContent>
        <TabsContent value="virtual">
          <div className="exits-design-studio__grid exits-design-studio__grid--wide">
            <VirtualDemo columns={columns} controlSize={controlSize} />
          </div>
        </TabsContent>
        <TabsContent value="large">
          <div className="exits-design-studio__grid exits-design-studio__grid--wide">
            <LargeServerDemo columns={columns} controlSize={controlSize} />
          </div>
        </TabsContent>
        <TabsContent value="type">
          <div className="exits-design-studio__grid exits-design-studio__grid--wide">
            <TypographyDemo />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

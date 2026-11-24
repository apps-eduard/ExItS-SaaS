import { useMemo, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { flexRender, type Row, type Table as TanStackTable } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Skeleton } from "@/components/shadcn/skeleton";
import { EnterpriseTableColumnControls } from "@/components/exits/enterprise-table/EnterpriseTableColumnControls";
import { EnterpriseTableFooter } from "@/components/exits/enterprise-table/EnterpriseTableFooter";
import { EnterpriseTableOutputActions } from "@/components/exits/enterprise-table/EnterpriseTableOutputActions";
import { EnterpriseTableToolbar } from "@/components/exits/enterprise-table/EnterpriseTableToolbar";
import type { EnterpriseExportConfig } from "@/lib/enterprise-table/enterprise-export";
import type { EnterpriseTableStatus } from "@/lib/enterprise-table/types";
import { cn } from "@/lib/utils";
import "@/components/exits/enterprise-table/enterprise-data-table.css";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props<TData> = {
  table: TanStackTable<TData>;
  status: EnterpriseTableStatus;
  error?: Error | null;
  totalRowCount: number;
  totalKnown?: boolean;
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
  isFetching?: boolean;
  virtualized?: boolean;
  estimateRowHeight?: number;
  overscan?: number;
  controlSize?: ControlSize;
  className?: string;
  testId?: string;
  emptyTitle?: string;
  emptyDetail?: string;
  toolbarExtra?: React.ReactNode;
  /** Filter chips — preferred over stuffing filters into toolbarExtra. */
  toolbarFilters?: React.ReactNode;
  /** DEV / scenario controls — kept separate from Print/Export on mobile. */
  toolbarDemoControls?: React.ReactNode;
  showTableBody?: boolean;
  afterToolbar?: React.ReactNode;
  onResetColumnLayout?: () => void;
  enableColumnPinning?: boolean;
  enableColumnReorder?: boolean;
  showFirstLast?: boolean;
  /** Optional print/export — omit to hide Print/Export controls. */
  exportConfig?: EnterpriseExportConfig<TData>;
};

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (sorted === "asc") return <ArrowUp className="size-3.5 opacity-80" aria-hidden />;
  if (sorted === "desc") return <ArrowDown className="size-3.5 opacity-80" aria-hidden />;
  return <ArrowUpDown className="size-3.5 opacity-45" aria-hidden />;
}

function pinStyle(
  pinned: false | "left" | "right",
  start: number,
): React.CSSProperties | undefined {
  if (!pinned) return undefined;
  return {
    position: "sticky",
    [pinned]: start,
    zIndex: 3,
    background: "var(--exs-card, var(--card))",
  };
}

export function EnterpriseDataTable<TData>({
  table,
  status,
  error,
  totalRowCount,
  totalKnown = true,
  globalFilter,
  onGlobalFilterChange,
  isFetching = false,
  virtualized = false,
  estimateRowHeight = 44,
  overscan = 12,
  controlSize = "md",
  className,
  testId = "enterprise-data-table",
  emptyTitle = "No rows",
  emptyDetail = "Adjust filters or restore the fixture.",
  toolbarExtra,
  toolbarFilters,
  toolbarDemoControls,
  showTableBody = true,
  afterToolbar,
  onResetColumnLayout,
  enableColumnPinning = true,
  enableColumnReorder = true,
  showFirstLast = true,
  exportConfig,
}: Props<TData>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rows = table.getRowModel().rows;

  const virtualizer = useVirtualizer({
    count: virtualized ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => estimateRowHeight,
    overscan,
    getItemKey: (index) => rows[index]?.id ?? index,
  });

  const virtualItems = virtualized ? virtualizer.getVirtualItems() : [];
  const paddingTop = virtualItems.length > 0 ? (virtualItems[0]?.start ?? 0) : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? virtualizer.getTotalSize() - (virtualItems[virtualItems.length - 1]?.end ?? 0)
      : 0;

  const visibleRows: Row<TData>[] = useMemo(() => {
    if (!virtualized) return rows;
    return virtualItems.map((item) => rows[item.index]!).filter(Boolean);
  }, [rows, virtualItems, virtualized]);

  const leafCount = Math.max(table.getVisibleLeafColumns().length, 1);
  const leftPins = table.getLeftVisibleLeafColumns();
  const rightPins = table.getRightVisibleLeafColumns();

  let leftOffset = 0;
  const leftOffsets = new Map<string, number>();
  for (const col of leftPins) {
    leftOffsets.set(col.id, leftOffset);
    leftOffset += col.getSize();
  }
  let rightOffset = 0;
  const rightOffsets = new Map<string, number>();
  for (let i = rightPins.length - 1; i >= 0; i -= 1) {
    const col = rightPins[i]!;
    rightOffsets.set(col.id, rightOffset);
    rightOffset += col.getSize();
  }

  return (
    <div className={cn("exits-ent-table", className)} data-testid={testId} data-status={status}>
      <EnterpriseTableToolbar
        globalFilter={globalFilter}
        onGlobalFilterChange={onGlobalFilterChange}
        controlSize={controlSize}
        isFetching={isFetching}
        toolbarExtra={toolbarExtra}
        filters={toolbarFilters}
        demoControls={toolbarDemoControls}
        outputActions={
          exportConfig ? (
            <EnterpriseTableOutputActions
              table={table}
              config={exportConfig}
              controlSize={controlSize}
              testId={`${testId}-output`}
            />
          ) : null
        }
        columnControls={
          <EnterpriseTableColumnControls
            table={table}
            onResetLayout={onResetColumnLayout}
            enablePinning={enableColumnPinning}
            enableReorder={enableColumnReorder}
            controlSize={controlSize}
          />
        }
        testId={`${testId}-toolbar`}
      />

      {status === "loading" ? (
        <div className="exits-ent-table__loading" data-testid={`${testId}-loading`}>
          <Skeleton className="mb-2 h-8 w-full" />
          <Skeleton className="mb-2 h-8 w-full" />
          <Skeleton className="h-8 w-3/4" />
        </div>
      ) : status === "error" ? (
        <div className="exits-ent-table__error" data-testid={`${testId}-error`} role="alert">
          <h3 className="exits-ent-table__error-title exs-type-card">Could not load rows</h3>
          <p className="exits-ent-table__error-detail exs-type-secondary">
            {error?.message ?? "Unknown error"}
          </p>
        </div>
      ) : status === "empty" ? (
        <div className="exits-ent-table__empty" data-testid={`${testId}-empty`}>
          <h3 className="exits-ent-table__empty-title exs-type-card">{emptyTitle}</h3>
          <p className="exits-ent-table__empty-detail exs-type-secondary">{emptyDetail}</p>
        </div>
      ) : (
        <>
          {afterToolbar}
          {showTableBody ? (
            <div
              ref={scrollRef}
              className="exits-ent-table__scroll"
              data-virtual={virtualized ? "true" : "false"}
              data-testid={`${testId}-scroll`}
            >
              <table
                className="exits-ent-table__grid"
                style={{
                  /* Fill container; never shrink below TanStack sized total (scroll when needed) */
                  width: "100%",
                  minWidth: table.getTotalSize(),
                }}
              >
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        const canSort = header.column.getCanSort();
                        const sorted = header.column.getIsSorted();
                        const pinned = header.column.getIsPinned();
                        const sticky = pinStyle(
                          pinned,
                          pinned === "left"
                            ? (leftOffsets.get(header.column.id) ?? 0)
                            : pinned === "right"
                              ? (rightOffsets.get(header.column.id) ?? 0)
                              : 0,
                        );
                        const flexGrow = Boolean(
                          (header.column.columnDef.meta as { flex?: boolean } | undefined)?.flex,
                        );
                        return (
                          <th
                            key={header.id}
                            colSpan={header.colSpan}
                            data-flex={flexGrow ? "true" : undefined}
                            style={{
                              width: header.getSize(),
                              minWidth: header.column.columnDef.minSize,
                              maxWidth: header.column.columnDef.maxSize,
                              position: sticky?.position ?? "relative",
                              ...sticky,
                            }}
                            data-pinned={pinned || undefined}
                          >
                            {header.isPlaceholder ? null : canSort ? (
                              <button
                                type="button"
                                className="exits-ent-table__sort"
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                <SortIcon sorted={sorted} />
                              </button>
                            ) : (
                              flexRender(header.column.columnDef.header, header.getContext())
                            )}
                            {header.column.getCanResize() ? (
                              <div
                                role="separator"
                                aria-orientation="vertical"
                                aria-label={`Resize ${header.column.id}`}
                                onMouseDown={header.getResizeHandler()}
                                onTouchStart={header.getResizeHandler()}
                                className="exits-ent-table__resize"
                                data-active={header.column.getIsResizing() ? "true" : "false"}
                              />
                            ) : null}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody data-testid={`${testId}-body`} data-dom-rows={visibleRows.length}>
                  {virtualized && paddingTop > 0 ? (
                    <tr aria-hidden>
                      <td colSpan={leafCount} style={{ height: paddingTop, padding: 0, border: 0 }} />
                    </tr>
                  ) : null}
                  {visibleRows.map((row) => (
                    <tr
                      key={row.id}
                      data-selected={row.getIsSelected() ? "true" : undefined}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                    >
                      {row.getVisibleCells().map((cell) => {
                        const pinned = cell.column.getIsPinned();
                        const sticky = pinStyle(
                          pinned,
                          pinned === "left"
                            ? (leftOffsets.get(cell.column.id) ?? 0)
                            : pinned === "right"
                              ? (rightOffsets.get(cell.column.id) ?? 0)
                              : 0,
                        );
                        const flexGrow = Boolean(
                          (cell.column.columnDef.meta as { flex?: boolean } | undefined)?.flex,
                        );
                        return (
                          <td
                            key={cell.id}
                            data-flex={flexGrow ? "true" : undefined}
                            style={{
                              width: cell.column.getSize(),
                              minWidth: cell.column.columnDef.minSize,
                              maxWidth: cell.column.columnDef.maxSize,
                              ...sticky,
                            }}
                            data-pinned={pinned || undefined}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {virtualized && paddingBottom > 0 ? (
                    <tr aria-hidden>
                      <td
                        colSpan={leafCount}
                        style={{ height: paddingBottom, padding: 0, border: 0 }}
                      />
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          ) : null}
        </>
      )}

      {status !== "loading" && status !== "error" && (totalRowCount > 0 || !totalKnown) ? (
        <EnterpriseTableFooter
          table={table}
          totalRowCount={totalRowCount}
          totalKnown={totalKnown}
          controlSize={controlSize}
          showFirstLast={showFirstLast}
          testId={`${testId}-footer`}
        />
      ) : null}
    </div>
  );
}

/** Selection column helper cell/header for enterprise demos. */
export function enterpriseSelectColumnHeader<TData>({ table }: { table: TanStackTable<TData> }) {
  return (
    <Checkbox
      checked={
        table.getIsAllPageRowsSelected()
          ? true
          : table.getIsSomePageRowsSelected()
            ? "indeterminate"
            : false
      }
      onCheckedChange={(value) => table.toggleAllPageRowsSelected(value === true)}
      aria-label="Select all rows on this page"
    />
  );
}

export function enterpriseSelectColumnCell<TData>({ row }: { row: Row<TData> }) {
  return (
    <Checkbox
      checked={row.getIsSelected()}
      onCheckedChange={(value) => row.toggleSelected(value === true)}
      aria-label={`Select row ${row.id}`}
    />
  );
}

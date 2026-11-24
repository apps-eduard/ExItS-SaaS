import type { Table as TanStackTable } from "@tanstack/react-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Badge } from "@/components/shadcn/badge";
import { EnterpriseTablePagination } from "@/components/exits/enterprise-table/EnterpriseTablePagination";
import { formatEnterpriseCount } from "@/lib/enterprise-table/pagination-window";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 25, 50, 100] as const;

type ControlSize = "sm" | "md" | "lg" | "default";

type Props<TData> = {
  table: TanStackTable<TData>;
  totalRowCount: number;
  /** Omit total / last page when source cannot provide a reliable count (cursor APIs). */
  totalKnown?: boolean;
  controlSize?: ControlSize;
  showFirstLast?: boolean;
  /** Override auto-detect (select column present). */
  showSelectionCount?: boolean;
  pageSizes?: readonly number[];
  className?: string;
  testId?: string;
};

function selectionEnabled<TData>(table: TanStackTable<TData>): boolean {
  if (table.options.enableRowSelection === false) return false;
  return table.getAllLeafColumns().some((column) => column.id === "select");
}

export function EnterpriseTableFooter<TData>({
  table,
  totalRowCount,
  totalKnown = true,
  controlSize = "md",
  showFirstLast = true,
  showSelectionCount,
  pageSizes = PAGE_SIZES,
  className,
  testId = "enterprise-table-footer",
}: Props<TData>) {
  /* Size prop only affects content density; height is --exs-footer-control-height */
  const selectSize = controlSize === "lg" ? "lg" : "sm";
  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const rangeFrom = totalRowCount === 0 ? 0 : pageIndex * pageSize + 1;
  const rangeTo = Math.min((pageIndex + 1) * pageSize, Math.max(totalRowCount, rangeFrom));
  const selected = table.getFilteredSelectedRowModel().rows.length;
  const canShowSelection = showSelectionCount ?? selectionEnabled(table);

  const rangeLabel = totalKnown
    ? `Showing ${formatEnterpriseCount(rangeFrom)}–${formatEnterpriseCount(rangeTo)} of ${formatEnterpriseCount(totalRowCount)}`
    : `Showing ${formatEnterpriseCount(rangeFrom)}–${formatEnterpriseCount(rangeTo)}`;

  return (
    <div
      className={cn("exits-ent-table__footer", className)}
      data-testid={testId}
      data-total-known={totalKnown ? "true" : "false"}
    >
      <div className="exits-ent-table__footer-start">
        {canShowSelection && selected > 0 ? (
          <Badge variant="secondary" className="exits-ent-table__selection-badge font-normal">
            {formatEnterpriseCount(selected)} selected
          </Badge>
        ) : null}
        <span className="exits-ent-table__meta" aria-live="polite">
          {rangeLabel}
        </span>
      </div>

      <div className="exits-ent-table__footer-page-size">
        <div className="exits-ent-table__page-size">
          <span id={`${testId}-rows-label`} className="exs-type-caption exits-ent-table__page-size-label">
            Rows per page
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => table.setPageSize(Number(value))}
          >
            <SelectTrigger
              size={selectSize}
              className="exits-ent-table__page-size-trigger w-[4.75rem]"
              aria-labelledby={`${testId}-rows-label`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {pageSizes.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="exits-ent-table__footer-end">
        <EnterpriseTablePagination
          table={table}
          totalKnown={totalKnown}
          showFirstLast={showFirstLast && totalKnown}
          controlSize={controlSize}
          testId={`${testId}-pagination`}
        />
      </div>
    </div>
  );
}

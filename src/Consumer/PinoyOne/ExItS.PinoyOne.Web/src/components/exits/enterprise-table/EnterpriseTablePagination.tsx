import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import type { Table as TanStackTable } from "@tanstack/react-table";
import { Button } from "@/components/shadcn/button";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import {
  buildEnterprisePageItems,
  formatEnterpriseCount,
} from "@/lib/enterprise-table/pagination-window";
import { cn } from "@/lib/utils";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props<TData> = {
  table: TanStackTable<TData>;
  /** When false, omit First/Last and numbered pages (unknown totals / cursor APIs). */
  totalKnown?: boolean;
  showFirstLast?: boolean;
  controlSize?: ControlSize;
  className?: string;
  testId?: string;
};

/**
 * Button size variants supply padding/typography only.
 * Footer's shared --exs-footer-control-height owns the rendered height so
 * Select trigger and page buttons stay aligned across densities.
 */
function mapControlSizes(controlSize: ControlSize) {
  if (controlSize === "lg") {
    return { icon: "icon" as const, page: "default" as const };
  }
  return { icon: "icon-sm" as const, page: "sm" as const };
}

/**
 * Dual chrome: wide (numbered) + compact (prev/current/next).
 * Container queries on `.exits-ent-table` pick which set is visible — no duplicate state.
 */
export function EnterpriseTablePagination<TData>({
  table,
  totalKnown = true,
  showFirstLast = true,
  controlSize = "md",
  className,
  testId = "enterprise-table-pagination",
}: Props<TData>) {
  const pageIndex = table.getState().pagination.pageIndex;
  const rawPageCount = table.getPageCount();
  const pageCountKnown = totalKnown && rawPageCount > 0;
  const pageCount = pageCountKnown ? rawPageCount : Math.max(pageIndex + 1, 1);
  const allowFirstLast = showFirstLast && pageCountKnown;
  const sizes = mapControlSizes(controlSize);
  const pageItems = pageCountKnown
    ? buildEnterprisePageItems(pageIndex, pageCount)
    : [];

  const compactLabel = pageCountKnown
    ? `${formatEnterpriseCount(pageIndex + 1)} / ${formatEnterpriseCount(pageCount)}`
    : `Page ${formatEnterpriseCount(pageIndex + 1)}`;

  return (
    <div className={cn("exits-ent-table__page-nav", className)} data-testid={testId}>
      <div
        className="exits-ent-table__page-nav-wide"
        role="navigation"
        aria-label="Pagination"
        data-pagination-mode="wide"
      >
        {allowFirstLast ? (
          <ExitsTooltip content="First page">
            <Button
              size={sizes.icon}
              variant="outline"
              aria-label="First page"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.setPageIndex(0)}
            >
              <ChevronsLeft className="size-4" aria-hidden />
            </Button>
          </ExitsTooltip>
        ) : null}

        <ExitsTooltip content="Previous page">
          <Button
            size={sizes.icon}
            variant="outline"
            aria-label="Previous page"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </Button>
        </ExitsTooltip>

        {pageCountKnown ? (
          pageItems.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                className="exits-ent-table__page-ellipsis"
                aria-hidden
              >
                …
              </span>
            ) : (
              <Button
                key={item}
                size={sizes.page}
                variant={item === pageIndex ? "default" : "outline"}
                aria-label={`Page ${item + 1}`}
                aria-current={item === pageIndex ? "page" : undefined}
                className={cn(
                  "exits-ent-table__page-btn",
                  item === pageIndex && "exits-ent-table__page-btn--active",
                )}
                onClick={() => table.setPageIndex(item)}
              >
                {formatEnterpriseCount(item + 1)}
              </Button>
            ),
          )
        ) : (
          <span className="exits-ent-table__page-current" aria-live="polite">
            Page {formatEnterpriseCount(pageIndex + 1)}
          </span>
        )}

        <ExitsTooltip content="Next page">
          <Button
            size={sizes.icon}
            variant="outline"
            aria-label="Next page"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            <ChevronRight className="size-4" aria-hidden />
          </Button>
        </ExitsTooltip>

        {allowFirstLast ? (
          <ExitsTooltip content="Last page">
            <Button
              size={sizes.icon}
              variant="outline"
              aria-label="Last page"
              disabled={!table.getCanNextPage()}
              onClick={() => table.setPageIndex(pageCount - 1)}
            >
              <ChevronsRight className="size-4" aria-hidden />
            </Button>
          </ExitsTooltip>
        ) : null}
      </div>

      <div
        className="exits-ent-table__page-nav-compact"
        role="navigation"
        aria-label="Pagination"
        data-pagination-mode="compact"
      >
        <Button
          size={sizes.icon}
          variant="outline"
          aria-label="Previous page"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        <span className="exits-ent-table__page-current" aria-live="polite">
          {compactLabel}
        </span>
        <Button
          size={sizes.icon}
          variant="outline"
          aria-label="Next page"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

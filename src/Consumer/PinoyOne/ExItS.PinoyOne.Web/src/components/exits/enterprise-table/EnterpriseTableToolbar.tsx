import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal, Search } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Input } from "@/components/shadcn/input";
import { cn } from "@/lib/utils";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props = {
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
  controlSize?: ControlSize;
  isFetching?: boolean;
  /** Status / filter chips — horizontal scroll on narrow. */
  filters?: ReactNode;
  /**
   * DEV-only / scenario controls (Loading, Empty). Kept out of the primary
   * mobile Actions menu so they do not crowd Print/Export/Columns.
   */
  demoControls?: ReactNode;
  /** @deprecated Prefer filters + demoControls. Still supported for callers. */
  toolbarExtra?: ReactNode;
  /** Print / Export actions (optional). */
  outputActions?: ReactNode;
  columnControls?: ReactNode;
  className?: string;
  testId?: string;
};

function useCompactToolbar(thresholdPx = 560) {
  const ref = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const update = (width: number) => setCompact(width < thresholdPx);
    update(node.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      update(width);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [thresholdPx]);

  return { ref, compact };
}

export function EnterpriseTableToolbar({
  globalFilter,
  onGlobalFilterChange,
  controlSize = "md",
  isFetching = false,
  filters,
  demoControls,
  toolbarExtra,
  outputActions,
  columnControls,
  className,
  testId = "enterprise-table-toolbar",
}: Props) {
  const inputSize = controlSize === "default" ? "md" : controlSize;
  const buttonSize = controlSize === "lg" ? "default" : controlSize === "sm" ? "sm" : "sm";
  const legacyExtra = !filters && !demoControls ? toolbarExtra : null;
  const hasActions = Boolean(outputActions || columnControls);
  const { ref, compact } = useCompactToolbar(560);

  return (
    <div
      ref={ref}
      className={cn("exits-ent-table__toolbar", className)}
      data-testid={testId}
      data-compact={compact ? "true" : "false"}
    >
      <div className="exits-ent-table__search">
        <Search className="exits-ent-table__search-icon size-4" aria-hidden />
        <Input
          size={inputSize}
          value={globalFilter}
          onChange={(event) => onGlobalFilterChange(event.target.value)}
          placeholder="Search…"
          aria-label="Search table"
        />
      </div>

      {filters ? (
        <div className="exits-ent-table__filters" role="group" aria-label="Table filters">
          {filters}
        </div>
      ) : null}

      {legacyExtra ? (
        <div className="exits-ent-table__toolbar-legacy">{legacyExtra}</div>
      ) : null}

      <div className="exits-ent-table__toolbar-end">
        {demoControls ? (
          <div className="exits-ent-table__demo" data-demo-controls="true">
            {demoControls}
          </div>
        ) : null}

        {hasActions && !compact ? (
          <div className="exits-ent-table__toolbar-inline-actions">
            {outputActions}
            {columnControls}
          </div>
        ) : null}

        {hasActions && compact ? (
          <div className="exits-ent-table__toolbar-mobile-actions">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size={buttonSize}
                  variant="outline"
                  aria-label="Table actions"
                  data-testid={`${testId}-actions`}
                  className="exits-ent-table__actions-trigger min-h-11 min-w-11"
                >
                  <MoreHorizontal className="size-4" aria-hidden />
                  <span>Actions</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="exits-ent-table__actions-menu min-w-[12rem]">
                <DropdownMenuLabel>Table actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="exits-ent-table__actions-menu-body flex flex-col gap-1 p-1">
                  {outputActions}
                  {columnControls}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}

        {isFetching ? (
          <span className="exits-ent-table__meta" aria-live="polite">
            Updating…
          </span>
        ) : null}
      </div>
    </div>
  );
}

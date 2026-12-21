"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ExitsChartFrameProps = {
  ariaLabel: string;
  summary: string;
  children: ReactNode;
  empty?: boolean;
  emptyLabel?: string;
  className?: string;
  minHeight?: number;
  "data-testid"?: string;
};

/**
 * Shared accessible chart shell — role=img + sr-only summary.
 * Keep Recharts charts static (no decorative amount tween).
 */
export function ExitsChartFrame({
  ariaLabel,
  summary,
  children,
  empty = false,
  emptyLabel = "No sample data for this chart state.",
  className,
  minHeight = 220,
  "data-testid": testId = "exits-chart-frame",
}: ExitsChartFrameProps) {
  return (
    <div
      className={cn("exits-chart-frame w-full min-w-0", className)}
      style={{ minHeight }}
      role="img"
      aria-label={ariaLabel}
      data-empty={empty ? "true" : undefined}
      data-testid={testId}
    >
      <p className="sr-only">{summary}</p>
      {empty ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-[var(--exs-radius-card)] border border-dashed border-border bg-muted/30 px-4 text-center text-sm text-muted-foreground">
          {emptyLabel}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

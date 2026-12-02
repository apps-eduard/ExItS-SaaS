import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import {
  FILTER_TABS_DEFAULT_APPEARANCE,
  FILTER_TABS_DEFAULT_HOVER_MOTION,
  FILTER_TABS_DEFAULT_SELECTION_MOTION,
  FILTER_TABS_DEFAULT_SHAPE,
  FILTER_TABS_DEFAULT_SIZE,
  FILTER_TABS_DEFAULT_WIDTH_MODE,
  type FilterTabsAppearance,
  type FilterTabsShape,
  type FilterTabsWidthMode,
} from "@/features/ui-standards/filter-tabs-global-default";
import type {
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import { tabsFamilySelectionTween } from "@/features/ui-standards/tabs-family-animation-global-default";
import { CountBadge } from "@/components/exits/CountChip";
import { ExitsTabOverflow } from "@/components/exits/ExitsTabOverflow";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-filter-tabs.css";

export type ExitsFilterTabItem = {
  value: string;
  label: string;
  icon?: LucideIcon;
  count?: number;
  disabled?: boolean;
  testId?: string;
};

export type ExitsFilterTabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  items: ExitsFilterTabItem[];
  appearance?: FilterTabsAppearance;
  /** `auto` inherits Preferences button radius; `pill` is a fixed capsule. */
  shape?: FilterTabsShape;
  size?: "sm" | "md" | "lg";
  /** `content` · `equal` (equal flex) · `fill` (full track, content-sized, no scroll). */
  widthMode?: FilterTabsWidthMode;
  selectionMotion?: TabsFamilySelectionMotion;
  hoverMotion?: TabsFamilyHoverMotion;
  /** Auto overflow chevrons (default true). Forced off for `equal` / `fill`. */
  overflowChevrons?: boolean;
  "aria-label"?: string;
  className?: string;
  testId?: string;
};

/**
 * Filter Tabs — filter one record collection (Clean List / Card List / Data Table).
 * Content-driven widths · transparent track · optional icons/counts.
 * Selection Sliding (Motion pill) by default; content reflow owned by the list.
 */
export function ExitsFilterTabs({
  value,
  onValueChange,
  items,
  appearance = FILTER_TABS_DEFAULT_APPEARANCE,
  shape = FILTER_TABS_DEFAULT_SHAPE,
  size = FILTER_TABS_DEFAULT_SIZE,
  widthMode = FILTER_TABS_DEFAULT_WIDTH_MODE,
  selectionMotion = FILTER_TABS_DEFAULT_SELECTION_MOTION,
  hoverMotion = FILTER_TABS_DEFAULT_HOVER_MOTION,
  overflowChevrons = true,
  "aria-label": ariaLabel = "Filter records",
  className,
  testId = "exits-filter-tabs",
}: ExitsFilterTabsProps) {
  const reduceMotion = useReducedMotion();
  const listId = React.useId();
  const fitHost = widthMode === "equal" || widthMode === "fill";
  const showChevrons = fitHost ? false : overflowChevrons;
  const pillTransition =
    reduceMotion || selectionMotion === "none"
      ? { duration: 0 }
      : selectionMotion === "fade"
        ? { duration: 0.18, ease: tabsFamilySelectionTween.ease }
        : tabsFamilySelectionTween;

  const showPill =
    selectionMotion === "sliding" || selectionMotion === "pill-fill";

  return (
    <div
      className={cn("exits-filter-tabs", className)}
      data-slot="exits-filter-tabs"
      data-appearance={appearance}
      data-shape={shape}
      data-size={size}
      data-width={widthMode}
      data-selection-motion={selectionMotion}
      data-hover-motion={hoverMotion}
      data-testid={testId}
    >
      <ExitsTabOverflow
        chevrons={showChevrons}
        activeScroll={!fitHost}
        testId={`${testId}-overflow`}
      >
        {({ viewportRef, viewportClassName }) => (
          <div
            ref={viewportRef}
            className={cn("exits-filter-tabs__scroll", viewportClassName)}
            role="tablist"
            aria-label={ariaLabel}
          >
            <div className="exits-filter-tabs__list">
              {items.map((item) => {
                const selected = item.value === value;
                const Icon = item.icon;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="tab"
                    data-slot="filter-tab"
                    data-state={selected ? "active" : "inactive"}
                    aria-selected={selected}
                    disabled={item.disabled}
                    data-testid={item.testId}
                    className="exits-filter-tabs__tab"
                    onClick={() => onValueChange(item.value)}
                  >
                    {selected && showPill ? (
                      <motion.span
                        layoutId={`exits-filter-pill-${listId}`}
                        className="exits-filter-tabs__pill"
                        transition={pillTransition}
                        aria-hidden
                      />
                    ) : selected ? (
                      <span className="exits-filter-tabs__pill" aria-hidden />
                    ) : null}
                    <span className="exits-filter-tabs__label">
                      {Icon ? (
                        <Icon className="size-3.5 shrink-0" aria-hidden />
                      ) : null}
                      <span className="exits-filter-tabs__text">{item.label}</span>
                      {typeof item.count === "number" ? (
                        <CountBadge
                          count={item.count}
                          size="sm"
                          hideZero={false}
                          tone={selected ? "primary" : "neutral"}
                          className={cn(
                            "exits-filter-tabs__count",
                            selected && "exits-filter-tabs__count--on-solid",
                          )}
                        />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </ExitsTabOverflow>
    </div>
  );
}

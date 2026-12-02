import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownAZ, ArrowDownZA } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { Button } from "@/components/shadcn/button";
import {
  SORT_TOGGLE_GLOBAL_ICON_SIZE,
  SORT_TOGGLE_GLOBAL_SHAPE,
  SORT_TOGGLE_GLOBAL_SIZE,
  SORT_TOGGLE_GLOBAL_TONE,
  SORT_TOGGLE_GLOBAL_VARIANT,
  type ExitsSortDirection,
} from "@/features/ui-standards/sort-toggle-global-default";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-sort-toggle.css";

export type { ExitsSortDirection };

export type ExitsSortToggleProps = {
  /** Current sort direction for the page criterion. */
  direction: ExitsSortDirection;
  /** Called with the next direction when the control is activated. */
  onDirectionChange: (next: ExitsSortDirection) => void;
  /**
   * Tooltip / accessible hint for the *next* action while ascending.
   * Example: "Sort Z to A".
   */
  nextActionWhenAsc: string;
  /**
   * Tooltip / accessible hint for the *next* action while descending.
   * Example: "Sort A to Z".
   */
  nextActionWhenDesc: string;
  /** Icon while ascending (default ArrowDownAZ). */
  AscIcon?: LucideIcon;
  /** Icon while descending (default ArrowDownZA). */
  DescIcon?: LucideIcon;
  disabled?: boolean;
  className?: string;
  "data-testid"?: string;
};

/**
 * Shared two-direction sort toggle (one criterion).
 * Pages supply icons/labels/callbacks and own the comparator.
 */
export function ExitsSortToggle({
  direction,
  onDirectionChange,
  nextActionWhenAsc,
  nextActionWhenDesc,
  AscIcon = ArrowDownAZ,
  DescIcon = ArrowDownZA,
  disabled = false,
  className,
  "data-testid": testId = "exits-sort-toggle",
}: ExitsSortToggleProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const nextHint = direction === "asc" ? nextActionWhenAsc : nextActionWhenDesc;
  const Icon = direction === "asc" ? AscIcon : DescIcon;

  function toggle() {
    onDirectionChange(direction === "asc" ? "desc" : "asc");
  }

  return (
    <ExitsTooltip content={nextHint}>
      <Button
        type="button"
        variant={SORT_TOGGLE_GLOBAL_VARIANT}
        tone={SORT_TOGGLE_GLOBAL_TONE}
        size={SORT_TOGGLE_GLOBAL_SIZE}
        shape={SORT_TOGGLE_GLOBAL_SHAPE}
        disabled={disabled}
        className={cn("exits-sort-toggle", className)}
        aria-label={nextHint}
        aria-pressed={direction === "desc"}
        data-direction={direction}
        data-testid={testId}
        style={
          {
            ["--exits-sort-toggle-icon-size" as string]: SORT_TOGGLE_GLOBAL_ICON_SIZE,
          } as CSSProperties
        }
        onClick={toggle}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={direction}
            className="exits-sort-toggle__icon"
            initial={reduceMotion ? false : { opacity: 0, rotate: -90 }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, rotate: 90 }}
            transition={reduceMotion ? { duration: 0 } : exitsTween.normal}
          >
            <Icon aria-hidden strokeWidth={2} />
          </motion.span>
        </AnimatePresence>
      </Button>
    </ExitsTooltip>
  );
}

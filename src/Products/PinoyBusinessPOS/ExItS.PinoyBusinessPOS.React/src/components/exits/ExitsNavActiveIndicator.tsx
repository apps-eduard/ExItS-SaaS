import type { ReactNode } from "react";
import { motion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-nav-active-indicator.css";

export type ExitsNavActiveIndicatorProps = {
  /** Shared-layout id for glide between destinations in the same group. */
  layoutId?: string;
  transition?: Transition;
  className?: string;
  testId?: string;
};

/**
 * Option A — leading active ring (14px) with centered 6px dot.
 * One primitive for main SideNav rows and submenu guide-line indicators.
 */
export function ExitsNavActiveIndicator({
  layoutId,
  transition,
  className,
  testId = "exits-nav-active-indicator",
}: ExitsNavActiveIndicatorProps) {
  if (layoutId) {
    return (
      <motion.span
        layoutId={layoutId}
        transition={transition}
        className={cn("exits-nav-active-indicator", className)}
        data-testid={testId}
        aria-hidden
      >
        <span className="exits-nav-active-indicator__dot" />
      </motion.span>
    );
  }

  return (
    <span
      className={cn("exits-nav-active-indicator", className)}
      data-testid={testId}
      aria-hidden
    >
      <span className="exits-nav-active-indicator__dot" />
    </span>
  );
}

export type ExitsNavIndicatorSlotProps = {
  children?: ReactNode;
  className?: string;
};

/** Fixed 16px slot — keeps icons/labels aligned when inactive (empty). */
export function ExitsNavIndicatorSlot({
  children,
  className,
}: ExitsNavIndicatorSlotProps) {
  return (
    <span className={cn("exits-nav-indicator-slot", className)} aria-hidden>
      {children}
    </span>
  );
}

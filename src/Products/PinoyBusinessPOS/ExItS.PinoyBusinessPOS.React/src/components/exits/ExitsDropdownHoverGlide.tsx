"use client";

import type { ReactElement, ReactNode } from "react";
import {
  Highlight,
  HighlightItem,
} from "@animate-ui/react/primitives/effects/highlight";
import { DROPDOWN_HOVER_GLIDE_MS } from "@/features/ui-standards/dropdown-panel-global-default";
import { EXITS_EASE_OUT } from "@/lib/motion/exits-motion-presets";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { cn } from "@/lib/utils";

/** Soft primary glide surface — 8px structural option radius. */
const GLIDE_SURFACE =
  "rounded-[var(--exs-radius-option,0.5rem)] bg-[color-mix(in_srgb,var(--exs-primary)_12%,transparent)]";

const hoverGlideTween = {
  duration: DROPDOWN_HOVER_GLIDE_MS / 1000,
  ease: EXITS_EASE_OUT,
} as const;

export type ExitsDropdownHoverGlideProps = {
  children: ReactNode;
  className?: string;
  /** Disable glide (e.g. empty list). */
  enabled?: boolean;
};

/**
 * Shared dropdown hover glide — Animate UI Highlight.
 * Soft Primary · Hover Glide 160ms · 8px radius.
 */
export function ExitsDropdownHoverGlide({
  children,
  className,
  enabled = true,
}: ExitsDropdownHoverGlideProps) {
  const reduceMotion = useExitsReducedMotion();

  return (
    <Highlight
      hover
      controlledItems
      mode="parent"
      enabled={enabled && !reduceMotion}
      transition={hoverGlideTween}
      className={GLIDE_SURFACE}
      containerClassName={cn("exits-dropdown-hover-glide relative", className)}
    >
      {children}
    </Highlight>
  );
}

export type ExitsDropdownHoverGlideItemProps = {
  value: string;
  children: ReactElement;
  className?: string;
  disabled?: boolean;
};

export function ExitsDropdownHoverGlideItem({
  value,
  children,
  className,
  disabled,
}: ExitsDropdownHoverGlideItemProps) {
  return (
    <HighlightItem
      value={value}
      disabled={disabled}
      className={cn("block w-full", className)}
      activeClassName={GLIDE_SURFACE}
    >
      {children}
    </HighlightItem>
  );
}

/** Option row chrome — 40px · 8px radius · no static hover bg (glide owns highlight). */
export const EXITS_DROPDOWN_OPTION_BASE_CLASS =
  "relative z-[1] flex h-10 min-h-10 w-full items-center gap-2 " +
  "rounded-[var(--exs-radius-option,0.5rem)] px-2.5 text-left text-sm outline-none " +
  "bg-transparent focus-visible:outline-none " +
  "aria-selected:bg-[color-mix(in_srgb,var(--exs-primary)_18%,transparent)] " +
  "aria-selected:font-medium";

/** Soft primary highlight for Radix Select items (keyboard + pointer). */
export const EXITS_SELECT_ITEM_HIGHLIGHT_CLASS =
  "data-[highlighted]:bg-[color-mix(in_srgb,var(--exs-primary)_12%,transparent)] " +
  "focus:bg-[color-mix(in_srgb,var(--exs-primary)_12%,transparent)]";

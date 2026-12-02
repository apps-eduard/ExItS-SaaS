/**
 * ExItS 2030 — Filter Tabs (LOCKED).
 * Purpose: filter the same record collection (Clean List / Card List / Data Table).
 * Command: `ext filter-tabs soft-solid content md global-default`
 *
 * Content-driven widths · independent items · transparent track · optional icons/counts.
 * Animated record reflow instead of whole-content panel transitions.
 */

import type {
  TabsFamilyContentMotion,
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_FAMILY_FILTER_CONTENT_MOTION_DEFAULT,
  TABS_FAMILY_HOVER_MOTION_DEFAULT,
  TABS_FAMILY_SELECTION_MOTION_DEFAULT,
} from "@/features/ui-standards/tabs-family-animation-global-default";

export const FILTER_TABS_GLOBAL_DEFAULT_COMMAND =
  "ext filter-tabs soft-solid content md global-default" as const;

export const FILTER_TABS_APPEARANCES = [
  "soft-solid",
  "transparent-solid",
  "outline-solid",
  "soft-neutral",
] as const;

export type FilterTabsAppearance = (typeof FILTER_TABS_APPEARANCES)[number];

/** Soft neutral inactive · solid primary selection. */
export const FILTER_TABS_DEFAULT_APPEARANCE: FilterTabsAppearance =
  "soft-solid";

export const FILTER_TABS_DEFAULT_SIZE = "md" as const;
export const FILTER_TABS_SHAPES = ["auto", "pill"] as const;
export type FilterTabsShape = (typeof FILTER_TABS_SHAPES)[number];
/** Default follows Preferences button radius. Pass `pill` for a fixed capsule track. */
export const FILTER_TABS_DEFAULT_SHAPE: FilterTabsShape = "auto";
export const FILTER_TABS_WIDTH_MODES = ["content", "equal", "fill"] as const;
export type FilterTabsWidthMode = (typeof FILTER_TABS_WIDTH_MODES)[number];
/**
 * Default content widths.
 * `equal` — equal flex segments (may truncate long labels).
 * `fill` — full-width track · content-sized segments · no scroll · no ellipsis.
 */
export const FILTER_TABS_WIDTH_MODE: FilterTabsWidthMode = "content";
export const FILTER_TABS_DEFAULT_WIDTH_MODE: FilterTabsWidthMode =
  FILTER_TABS_WIDTH_MODE;

/**
 * Soft Neutral appearance — continuous Soft Neutral track · Solid Primary selection.
 * Use with `shape="pill"` for Stores-style compact filters.
 */
export const FILTER_TABS_SOFT_NEUTRAL_USES_PRIMARY_SOLID = true as const;

export const FILTER_TABS_DEFAULT_SELECTION_MOTION: TabsFamilySelectionMotion =
  TABS_FAMILY_SELECTION_MOTION_DEFAULT;
export const FILTER_TABS_DEFAULT_HOVER_MOTION: TabsFamilyHoverMotion =
  TABS_FAMILY_HOVER_MOTION_DEFAULT;
export const FILTER_TABS_DEFAULT_CONTENT_MOTION: TabsFamilyContentMotion =
  TABS_FAMILY_FILTER_CONTENT_MOTION_DEFAULT;

export const FILTER_TABS_OVERFLOW_DEFAULT = "auto-chevrons" as const;
/** Fit → center the group. Overflow → start-align + edge scroll padding. */
export const FILTER_TABS_FIT_ALIGN = "center" as const;
export const FILTER_TABS_OVERFLOW_ALIGN = "start" as const;

/** Selected Solid Primary uses accessible `--exs-primary-solid` + white FG. */
export const FILTER_TABS_SOLID_USES_PRIMARY_SOLID = true as const;

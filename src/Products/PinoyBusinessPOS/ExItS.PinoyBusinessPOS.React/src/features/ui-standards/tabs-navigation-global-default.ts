/**
 * ExItS 2030 — Navigation Tabs (LOCKED).
 * Purpose: route-based navigation and distinct content sections
 * (Stores / Orders / Requests · Overview / Transactions / Settings).
 * Command: `ext tabs underline bottom start md global-default`
 *
 * Do **not** use Segmented Control for cross-route navigation.
 * Appearances: Underline (default) · Soft Underline · Solid Underline.
 * Underline: transparent · 2px primary indicator · primary active text/icon.
 * Approved exception: filled-pill (`tabs-filled-pill-global-default.ts`).
 */

import type {
  TabsFamilyContentMotion,
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_FAMILY_CONTENT_MOTION_DEFAULT,
  TABS_FAMILY_HOVER_MOTION_DEFAULT,
  TABS_FAMILY_SELECTION_MOTION_DEFAULT,
} from "@/features/ui-standards/tabs-family-animation-global-default";

export const TABS_NAVIGATION_GLOBAL_DEFAULT_COMMAND =
  "ext tabs underline bottom start md global-default" as const;

export const TABS_NAVIGATION_APPEARANCES = [
  "underline",
  "soft-underline",
  "solid-underline",
] as const;

export type TabsNavigationAppearance =
  (typeof TABS_NAVIGATION_APPEARANCES)[number];

export const TABS_NAVIGATION_DEFAULT_APPEARANCE: TabsNavigationAppearance =
  "underline";

export const TABS_NAVIGATION_INDICATOR_PLACEMENTS = [
  "bottom",
  "top",
  "none",
] as const;

export type TabsNavigationIndicatorPlacement =
  (typeof TABS_NAVIGATION_INDICATOR_PLACEMENTS)[number];

export const TABS_NAVIGATION_DEFAULT_INDICATOR: TabsNavigationIndicatorPlacement =
  "bottom";

export const TABS_NAVIGATION_INDICATOR_THICKNESS_PX = 2 as const;

export const TABS_NAVIGATION_ICON_PLACEMENTS = [
  "left",
  "right",
  "above",
  "icon-only",
  "label-only",
] as const;

export type TabsNavigationIconPlacement =
  (typeof TABS_NAVIGATION_ICON_PLACEMENTS)[number];

export const TABS_NAVIGATION_DEFAULT_ICON_PLACEMENT: TabsNavigationIconPlacement =
  "left";

export const TABS_NAVIGATION_ALIGNMENTS = [
  "start",
  "center",
  "end",
  "equal",
] as const;

export type TabsNavigationAlignment =
  (typeof TABS_NAVIGATION_ALIGNMENTS)[number];

export const TABS_NAVIGATION_DEFAULT_ALIGNMENT: TabsNavigationAlignment =
  "start";

export const TABS_NAVIGATION_DEFAULT_SIZE = "md" as const;
export const TABS_NAVIGATION_DEFAULT_SHAPE = "auto" as const;

export const TABS_NAVIGATION_DEFAULT_SELECTION_MOTION: TabsFamilySelectionMotion =
  TABS_FAMILY_SELECTION_MOTION_DEFAULT;
export const TABS_NAVIGATION_DEFAULT_HOVER_MOTION: TabsFamilyHoverMotion =
  TABS_FAMILY_HOVER_MOTION_DEFAULT;
export const TABS_NAVIGATION_DEFAULT_CONTENT_MOTION: TabsFamilyContentMotion =
  TABS_FAMILY_CONTENT_MOTION_DEFAULT;

/** Auto overflow chevrons when scrollable. */
export const TABS_NAVIGATION_OVERFLOW_DEFAULT = "auto-chevrons" as const;

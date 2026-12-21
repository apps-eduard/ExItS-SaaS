/**
 * ExItS 2030 — Tabs filled-pill appearance preset (LOCKED).
 *
 * Command: `ext tabs filled-pill soft-neutral primary-indicator`
 *
 * Explicit fixed-Pill exception (not Preferences Soft/Pill Auto).
 * Selected fill uses dynamic Preferences primary. Default Tabs stay Auto.
 */

export const TABS_FILLED_PILL_GLOBAL_DEFAULT_COMMAND =
  "ext tabs filled-pill soft-neutral primary-indicator" as const;

/** TabsList `appearance` value for this preset. */
export const TABS_FILLED_PILL_APPEARANCE = "filled-pill" as const;

/** Track / selected / unselected recipe. */
export const TABS_FILLED_PILL_RECIPE = {
  trackBackground: "soft-neutral",
  trackShape: "pill",
  trackBorder: "none",
  trackElevation: "none",
  selectedFill: "solid-dynamic-primary",
  selectedForeground: "white",
  selectedShape: "pill",
  unselectedBackground: "transparent",
  unselectedForeground: "muted-secondary",
  indicator: "animate-ui-sliding",
} as const;

/** Approved product mounts for this preset. */
export const TABS_FILLED_PILL_APPROVED_MOUNTS = [
  "Personal Home V3 To-do widget (Today / Upcoming / Overdue)",
  "ExitsDateTimePicker Date|Time segmented tabs",
  "Design Studio Tabs card live sample",
] as const;

/** Compact track height (non-scrollable padding + triggers). */
export const TABS_FILLED_PILL_COMPACT_PADDING_PX = 2;

/** Scrollable track height when `scrollable`. */
export const TABS_FILLED_PILL_SCROLLABLE_HEIGHT_PX = 40;

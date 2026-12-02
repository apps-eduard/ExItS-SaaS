/**
 * Locked ExItS 2030 tooltip default — Animate UI Tooltip via `ExitsTooltip`.
 * Visual authority: Home TopBar Preferences tip (solid foreground fill).
 * Change only when the user asks. Keep `exits-tooltip.css` aligned.
 */

/** Solid theme-aware surface (Preferences recipe — not Soft Glass / bordered). */
export const TOOLTIP_GLOBAL_DEFAULT_SHELL = "solid" as const;

/** Directional caret on by default. */
export const TOOLTIP_GLOBAL_SHOW_ARROW = true as const;

/** Preferred placement for toolbar / icon actions. */
export const TOOLTIP_GLOBAL_DEFAULT_PLACEMENT = "top" as const;

/** Hover open delay (ms). */
export const TOOLTIP_GLOBAL_HOVER_DELAY_MS = 400 as const;

/** Focus open delay (ms). */
export const TOOLTIP_GLOBAL_FOCUS_DELAY_MS = 40 as const;

/** Exit animation duration (ms). */
export const TOOLTIP_GLOBAL_EXIT_DURATION_MS = 120 as const;

/** Gap between trigger and tip body (px). */
export const TOOLTIP_GLOBAL_GAP_PX = 8 as const;

/** Corner radius (px). */
export const TOOLTIP_GLOBAL_RADIUS_PX = 8 as const;

/** Padding block axis (px). */
export const TOOLTIP_GLOBAL_PADDING_Y_PX = 6 as const;

/** Padding inline axis (px). */
export const TOOLTIP_GLOBAL_PADDING_X_PX = 10 as const;

/** Tip label size — keep `.exits-tooltip` in sync. */
export const TOOLTIP_GLOBAL_FONT_SIZE = "0.75rem" as const;

/** Tip label weight — medium. */
export const TOOLTIP_GLOBAL_FONT_WEIGHT = 500 as const;

export const TOOLTIP_GLOBAL_DEFAULT_COMMAND = "ext tooltip solid top" as const;
/**
 * Locked Badge Foundation — global dimensions, appearance, and semantic paint.
 * Command: `ext badge foundation global-default`
 *
 * Appearances:
 * - Soft (default) — semantic soft BG + readable foreground · no visible border
 * - Solid — vibrant Apple Accent fill + white FG/icons (not Button solid-action fills)
 * - Outline — transparent BG + semantic border + foreground
 *
 * Soft / Solid keep a transparent 1px border so height matches Outline.
 * Pages declare only size · appearance · semantic tone · icon · content.
 *
 * Solid Accent + white fails WCAG AA for normal text — documented, not darkened.
 */

import {
  EXITS_2030_SEMANTIC_BASE,
  EXITS_2030_SEMANTIC_BASE_DARK,
} from "@/lib/design-system/exits-2030-color-palette";
import type { ExitsSemanticAppearance } from "@/lib/design-system/exits-semantic-tones";

export const BADGE_FOUNDATION_GLOBAL_DEFAULT_COMMAND =
  "ext badge foundation global-default" as const;

export const BADGE_FOUNDATION_SIZES = ["xs", "sm", "md"] as const;
export type BadgeFoundationSize = (typeof BADGE_FOUNDATION_SIZES)[number];

/** Default size for status / label badges. */
export const BADGE_FOUNDATION_DEFAULT_SIZE: BadgeFoundationSize = "sm";

/** Soft is the global default appearance. */
export const BADGE_FOUNDATION_DEFAULT_APPEARANCE: ExitsSemanticAppearance =
  "soft";

/** Shape Auto — inherits Preferences `--exs-radius-badge`. */
export const BADGE_FOUNDATION_DEFAULT_SHAPE = "auto" as const;

/** Elevation locked off. */
export const BADGE_FOUNDATION_ELEVATION = "none" as const;

/** Locked type weight — all sizes. */
export const BADGE_FOUNDATION_FONT_WEIGHT = 600 as const;

/** Locked ladder — height · font-size · horizontal padding (px). */
export const BADGE_FOUNDATION_SIZE_TOKENS = {
  xs: { heightPx: 20, fontSizePx: 10, paddingInlinePx: 6, iconPx: 10 },
  sm: { heightPx: 24, fontSizePx: 12, paddingInlinePx: 10, iconPx: 12 },
  md: { heightPx: 28, fontSizePx: 13, paddingInlinePx: 12, iconPx: 14 },
} as const;

/**
 * 1px border box on every appearance.
 * Soft / Solid: transparent (no visible border). Outline: tone border.
 */
export const BADGE_FOUNDATION_BORDER_WIDTH_PX = 1 as const;

export const BADGE_FOUNDATION_SOLID_USES_ACCENT = true as const;
export const BADGE_FOUNDATION_SOLID_FOREGROUND = "#FFFFFF" as const;
export const BADGE_FOUNDATION_SOLID_LIGHT = EXITS_2030_SEMANTIC_BASE;
export const BADGE_FOUNDATION_SOLID_DARK = EXITS_2030_SEMANTIC_BASE_DARK;

export const BADGE_FOUNDATION_SOLID_CONTRAST_LIMITATIONS = {
  light: {
    success: { accent: "#34C759", whiteRatio: 2.22, aaNormalText: false },
    danger: { accent: "#FF383C", whiteRatio: 3.57, aaNormalText: false },
    warning: { accent: "#FF8D28", whiteRatio: 2.31, aaNormalText: false },
    info: { accent: "#00C0E8", whiteRatio: 2.16, aaNormalText: false },
    neutral: { accent: "#8E8E93", whiteRatio: 3.26, aaNormalText: false },
  },
  dark: {
    success: { accent: "#30D158", whiteRatio: 2.02, aaNormalText: false },
    danger: { accent: "#FF4245", whiteRatio: 3.43, aaNormalText: false },
    warning: { accent: "#FF9230", whiteRatio: 2.23, aaNormalText: false },
    info: { accent: "#3CD3FE", whiteRatio: 1.76, aaNormalText: false },
    neutral: { accent: "#8E8E93", whiteRatio: 3.26, aaNormalText: false },
  },
} as const;

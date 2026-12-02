/**
 * Locked Quick Actions global default — Vibrant Solid icon strip (Home / Utang).
 * Command: `ext quick-actions vibrant-solid global-default`
 *
 * Size ladder (container · glyph · Soft radius · label · count badge · label gap):
 * SM 44/22/12 · 11px · 18 · 6
 * MD 54/28/14 · 12px · 20 · 8  (default)
 * LG 64/32/16 · 13px · 22 · 8
 * XL 76/38/20 · 14px · 24 · 10
 */

export const QUICK_ACTIONS_GLOBAL_DEFAULT_COMMAND =
  "ext quick-actions vibrant-solid global-default" as const;

export const QUICK_ACTIONS_GLOBAL_TREATMENT = "vibrant-solid" as const;

export const QUICK_ACTIONS_SIZES = ["sm", "md", "lg", "xl"] as const;
export type QuickActionsSize = (typeof QUICK_ACTIONS_SIZES)[number];

/** Default size — MD. */
export const QUICK_ACTIONS_DEFAULT_SIZE: QuickActionsSize = "md";

export const QUICK_ACTIONS_SIZE_TOKENS = {
  sm: {
    containerPx: 44,
    iconPx: 22,
    softRadiusPx: 12,
    labelPx: 11,
    countBadgePx: 18,
    labelGapPx: 6,
  },
  md: {
    containerPx: 54,
    iconPx: 28,
    softRadiusPx: 14,
    labelPx: 12,
    countBadgePx: 20,
    labelGapPx: 8,
  },
  lg: {
    containerPx: 64,
    iconPx: 32,
    softRadiusPx: 16,
    labelPx: 13,
    countBadgePx: 22,
    labelGapPx: 8,
  },
  xl: {
    containerPx: 76,
    iconPx: 38,
    softRadiusPx: 20,
    labelPx: 14,
    countBadgePx: 24,
    labelGapPx: 10,
  },
} as const;

/** @deprecated Use QUICK_ACTIONS_SIZE_TOKENS.md.containerPx — kept for call-site compat. */
export const QUICK_ACTIONS_GLOBAL_ICON_SIZE_PX =
  QUICK_ACTIONS_SIZE_TOKENS.md.containerPx;
/** @deprecated Use QUICK_ACTIONS_SIZE_TOKENS.md.iconPx */
export const QUICK_ACTIONS_GLOBAL_ICON_GLYPH_PX =
  QUICK_ACTIONS_SIZE_TOKENS.md.iconPx;

export const QUICK_ACTIONS_STROKE_WIDTHS = [1.5, 1.8, 2, 2.5] as const;
export type QuickActionsStrokeWidth =
  (typeof QUICK_ACTIONS_STROKE_WIDTHS)[number];
export const QUICK_ACTIONS_DEFAULT_STROKE: QuickActionsStrokeWidth = 1.8;

export const QUICK_ACTIONS_LABEL_WEIGHTS = [400, 500, 600, 700] as const;
export type QuickActionsLabelWeight =
  (typeof QUICK_ACTIONS_LABEL_WEIGHTS)[number];
export const QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT: QuickActionsLabelWeight = 500;
export const QUICK_ACTIONS_COUNT_WEIGHT = 600 as const;

/** Space between action chips — locked 16px. */
export const QUICK_ACTIONS_GLOBAL_ROW_GAP = "1rem" as const;
export const QUICK_ACTIONS_GLOBAL_ROW_GAP_PX = 16 as const;
export const QUICK_ACTIONS_GLOBAL_ALIGNMENT = "center-compact" as const;
/** Fit → center the group. Overflow → start-align so first/last chips stay reachable. */
export const QUICK_ACTIONS_FIT_ALIGN = "center" as const;
export const QUICK_ACTIONS_OVERFLOW_ALIGN = "start" as const;
export const QUICK_ACTIONS_GLOBAL_PRESS_SCALE = 0.96 as const;

/** Soft elevation on icon shell. */
export const QUICK_ACTIONS_GLOBAL_ELEVATION = "subtle" as const;

export const QUICK_ACTIONS_ELEVATIONS = [
  "none",
  "1",
  "subtle",
  "2",
] as const;
export type QuickActionsElevation = (typeof QUICK_ACTIONS_ELEVATIONS)[number];

export const QUICK_ACTIONS_ELEVATION_CSS: Record<
  QuickActionsElevation,
  string
> = {
  none: "none",
  "1": "var(--exs-elev-1)",
  subtle: "var(--exs-elev-subtle)",
  "2": "var(--exs-elev-2)",
};

/**
 * Independent metric ranges for Studio / supported API overrides.
 * Changing one metric must not auto-resize another.
 */
export const QUICK_ACTIONS_METRIC_RANGES = {
  containerPx: { min: 40, max: 96, default: 54 },
  iconPx: { min: 16, max: 48, default: 28 },
  radiusPx: { min: 0, maxHalfContainer: true, default: 14 },
  labelPx: { min: 10, max: 18, default: 12 },
  countBadgePx: { min: 14, max: 28, default: 20 },
  labelGapPx: { min: 0, max: 16, default: 8 },
  rowGapPx: { min: 4, max: 32, default: 16 },
} as const;

/** Resolved metrics for a size preset (independent fields). */
export type QuickActionsMetrics = {
  containerPx: number;
  iconPx: number;
  radiusPx: number;
  labelPx: number;
  labelWeight: QuickActionsLabelWeight | number;
  countBadgePx: number;
  countWeight: number;
  labelGapPx: number;
  rowGapPx: number;
  iconStrokeWidth: QuickActionsStrokeWidth | number;
  elevation: QuickActionsElevation;
};

export function quickActionsMetricsFromSize(
  size: QuickActionsSize,
): QuickActionsMetrics {
  const t = QUICK_ACTIONS_SIZE_TOKENS[size];
  return {
    containerPx: t.containerPx,
    iconPx: t.iconPx,
    radiusPx: t.softRadiusPx,
    labelPx: t.labelPx,
    labelWeight: QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT,
    countBadgePx: t.countBadgePx,
    countWeight: QUICK_ACTIONS_COUNT_WEIGHT,
    labelGapPx: t.labelGapPx,
    rowGapPx: QUICK_ACTIONS_GLOBAL_ROW_GAP_PX,
    iconStrokeWidth: QUICK_ACTIONS_DEFAULT_STROKE,
    elevation: QUICK_ACTIONS_GLOBAL_ELEVATION,
  };
}

export function resolveQuickActionsMetrics(
  size: QuickActionsSize = QUICK_ACTIONS_DEFAULT_SIZE,
  overrides?: Partial<QuickActionsMetrics>,
): QuickActionsMetrics {
  return { ...quickActionsMetricsFromSize(size), ...overrides };
}

/** Count badge type size from overlay diameter (ladder-aligned). */
export function quickActionsCountFontPx(countBadgePx: number): number {
  if (countBadgePx <= 16) return 9;
  if (countBadgePx <= 18) return 10;
  if (countBadgePx <= 20) return 11;
  if (countBadgePx <= 24) return 12;
  return 13;
}

/** Count badges — neutral slate mix; urgent uses Danger. */
export const QUICK_ACTIONS_GLOBAL_BADGE_BG =
  "color-mix(in srgb, var(--exs-foreground, #0f172a) 52%, transparent)" as const;
export const QUICK_ACTIONS_GLOBAL_BADGE_FG = "var(--exs-card, #ffffff)" as const;
export const QUICK_ACTIONS_GLOBAL_BADGE_RING_PX = 1.5 as const;

/** Item column width tracks container + padding. */
export const QUICK_ACTIONS_GLOBAL_ITEM_WIDTH_REM = "3.75rem" as const;
export const QUICK_ACTIONS_GLOBAL_LABEL_SIZE = "0.75rem" as const;
export const QUICK_ACTIONS_GLOBAL_LABEL_WEIGHT =
  QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT;
export const QUICK_ACTIONS_GLOBAL_BADGE_MIN_WIDTH_PX =
  QUICK_ACTIONS_SIZE_TOKENS.md.countBadgePx;
export const QUICK_ACTIONS_GLOBAL_BADGE_HEIGHT_PX =
  QUICK_ACTIONS_SIZE_TOKENS.md.countBadgePx;

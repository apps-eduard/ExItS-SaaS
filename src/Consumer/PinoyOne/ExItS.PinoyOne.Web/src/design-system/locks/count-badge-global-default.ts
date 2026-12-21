/**
 * Locked Count Badge foundation — notification / nav / filter / Quick Action counters.
 * Command: `ext count-badge circle-pill global-default`
 *
 * Geometry is fixed circle (single digit) / expanding pill (multi) —
 * never inherits Preferences Soft/Pill shape.
 */

export const COUNT_BADGE_GLOBAL_DEFAULT_COMMAND =
  "ext count-badge circle-pill global-default" as const;

export const COUNT_BADGE_SIZES = [
  "standalone",
  "sm",
  "md",
  "lg",
  "xl",
] as const;
export type CountBadgeSize = (typeof COUNT_BADGE_SIZES)[number];

/** Standalone default (menus, notifications, Studio). */
export const COUNT_BADGE_DEFAULT_SIZE: CountBadgeSize = "standalone";

export const COUNT_BADGE_SIZE_TOKENS = {
  /** Standalone: 22px · 12px / 600 */
  standalone: { heightPx: 22, fontSizePx: 12, padInlinePx: 6 },
  /** Quick Action overlay SM */
  sm: { heightPx: 18, fontSizePx: 10, padInlinePx: 5 },
  /** Quick Action overlay MD */
  md: { heightPx: 20, fontSizePx: 11, padInlinePx: 5 },
  /** Quick Action overlay LG / Filter-aligned */
  lg: { heightPx: 22, fontSizePx: 12, padInlinePx: 6 },
  /** Quick Action overlay XL */
  xl: { heightPx: 24, fontSizePx: 12, padInlinePx: 7 },
} as const;

export const COUNT_BADGE_FONT_WEIGHT = 600 as const;
export const COUNT_BADGE_OVERLAY_RING_PX = 1.5 as const;

/** Configurable overflow — default 99+. */
export const COUNT_BADGE_DEFAULT_OVERFLOW_AT = 99 as const;

/**
 * Hide zero for notification-style counters by default when `hideZero` is used.
 * Filter / chip bars that must show 0 pass `hideZero={false}`.
 */
export const COUNT_BADGE_DEFAULT_HIDE_ZERO = true as const;

/**
 * Active counts (notification / Quick Action / default): Solid Primary + white.
 * Passive record/filter counts pass `tone="neutral"` (Soft Neutral).
 * Urgent / overdue: Solid Danger + white via `urgent` or `tone="danger"`.
 * Selected filter/segment counts keep host contrast (e.g. `--on-solid`).
 */
export const COUNT_BADGE_DEFAULT_TONE = "primary" as const;
export const COUNT_BADGE_PASSIVE_TONE = "neutral" as const;
export const COUNT_BADGE_URGENT_TONE = "danger" as const;

/** Shape policy — independent of Preferences Badge Soft/Pill. */
export const COUNT_BADGE_SHAPE_POLICY = "circle-pill-fixed" as const;

/** Paint policy — opaque solid / soft-clear (never glass / frosted). */
export const COUNT_BADGE_PAINT_POLICY = "opaque-solid" as const;

/**
 * Digit count for geometry: only `0-9` characters.
 * 1 digit → circle · 2+ digits (incl. 99+) → pill.
 */
export function countBadgeDigitCount(display: string): number {
  const digits = display.replace(/\D/g, "");
  return digits.length;
}

export function countBadgeGeometryFromDisplay(
  display: string,
): "circle" | "pill" {
  return countBadgeDigitCount(display) <= 1 ? "circle" : "pill";
}

/** Horizontal padding for custom overlay diameter. */
export function countBadgePadInlinePx(sizePx: number): number {
  if (sizePx <= 16) return 4;
  if (sizePx <= 18) return 5;
  if (sizePx <= 22) return 6;
  if (sizePx <= 24) return 7;
  return 8;
}

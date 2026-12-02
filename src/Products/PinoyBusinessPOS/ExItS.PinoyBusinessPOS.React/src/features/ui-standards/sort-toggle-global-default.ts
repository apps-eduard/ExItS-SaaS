/**
 * Locked Sort Toggle global default — two directions, one criterion.
 * Command: `ext sort-toggle icon-circular normal`
 *
 * Circular 40px Button Foundation · 18px icon · 180ms Motion icon swap.
 * Pages own the actual sort comparator; this lock owns chrome + a11y contract.
 */
import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";

export const SORT_TOGGLE_GLOBAL_DEFAULT_COMMAND =
  "ext sort-toggle icon-circular normal" as const;

/** Ascending (A–Z / oldest→newest / low→high). */
export type ExitsSortDirection = "asc" | "desc";

export const SORT_TOGGLE_GLOBAL_SIZE = "icon" as const; // 40px
export const SORT_TOGGLE_GLOBAL_SHAPE = "pill" as const;
export const SORT_TOGGLE_GLOBAL_VARIANT = "outline" as const;
export const SORT_TOGGLE_GLOBAL_TONE = "neutral" as const;
export const SORT_TOGGLE_GLOBAL_ICON_SIZE = "1.125rem" as const; // 18px
export const SORT_TOGGLE_GLOBAL_ICON_TRANSITION_MS = EXITS_MOTION_MS.normal; // 180

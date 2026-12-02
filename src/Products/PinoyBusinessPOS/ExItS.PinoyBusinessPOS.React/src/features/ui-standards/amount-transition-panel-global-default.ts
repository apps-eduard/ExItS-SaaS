/**
 * ExItS 2030 — Compact amount-transition panel (LOCKED).
 * Command: `ext amount-transition-panel soft-tint compact global-default`
 *
 * Settlement / balance-change summaries: amount → after, with ArrowRight.
 */

export const AMOUNT_TRANSITION_PANEL_GLOBAL_DEFAULT_COMMAND =
  "ext amount-transition-panel soft-tint compact global-default" as const;

export const AMOUNT_TRANSITION_PANEL_RADIUS_PX = 12 as const;
export const AMOUNT_TRANSITION_PANEL_LABEL_SIZE = "0.75rem" as const; // 12px
export const AMOUNT_TRANSITION_PANEL_AMOUNT_SIZE = "1.125rem" as const; // 18px
export const AMOUNT_TRANSITION_PANEL_AMOUNT_WEIGHT = 600 as const;
export const AMOUNT_TRANSITION_PANEL_TABULAR = true as const;

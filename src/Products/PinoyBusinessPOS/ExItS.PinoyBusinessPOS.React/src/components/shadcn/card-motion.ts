/**
 * ExItS shared Card motion presets.
 * Default `none` preserves static Card consumers (no decorative animation).
 *
 * Owners (CSS-first — no Animate UI Card clone):
 * - none / lift / press / reveal / flip / expand → CSS (+ optional controlled state)
 */

export const CARD_MOTION_PRESETS = [
  "none",
  "lift",
  "press",
  "reveal",
  "flip",
  "expand",
] as const;

export type CardMotion = (typeof CARD_MOTION_PRESETS)[number];

/** Existing cards omit `motion` → unchanged static surface. */
export const CARD_MOTION_DEFAULT: CardMotion = "none";

/** Subtle press scale (matches exitsPress / Button press). */
export const CARD_MOTION_PRESS_SCALE = 0.98;

/** Hover lift distance (px) — transform only. */
export const CARD_MOTION_LIFT_PX = 2;

/** Reveal entrance duration (ms). */
export const CARD_MOTION_REVEAL_MS = 280;

/** Flip Y duration (ms). */
export const CARD_MOTION_FLIP_MS = 420;

/** Expand panel open/close (ms). */
export const CARD_MOTION_EXPAND_MS = 220;

export const CARD_MOTION_USAGE: Record<CardMotion, string> = {
  none: "<Card>…</Card>",
  lift: '<Card motion="lift">…</Card>',
  press: '<Card motion="press" interactive onClick={…}>…</Card>',
  reveal: '<Card motion="reveal">…</Card>',
  flip: '<Card motion="flip" interactive>…faces…</Card>',
  expand: '<Card motion="expand" expanded={open} interactive>…</Card>',
};

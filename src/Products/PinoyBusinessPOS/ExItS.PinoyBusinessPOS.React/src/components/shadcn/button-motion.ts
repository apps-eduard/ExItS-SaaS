/**
 * ExItS shared Button motion presets.
 * Default `none` preserves existing consumers (CSS color/bg transitions only).
 *
 * Owners:
 * - none / press → CSS
 * - ripple / shimmer → Animate UI effects (Click · Shine)
 * - flip → Motion (no suitable Animate UI flip for our Button API)
 */

export const BUTTON_MOTION_PRESETS = [
  "none",
  "press",
  "ripple",
  "flip",
  "shimmer",
] as const;

export type ButtonMotion = (typeof BUTTON_MOTION_PRESETS)[number];

/** Existing buttons omit `motion` → unchanged. */
export const BUTTON_MOTION_DEFAULT: ButtonMotion = "none";

/** Subtle press scale (matches exitsPress). */
export const BUTTON_MOTION_PRESS_SCALE = 0.98;

/** Contained ripple / shine timing (ms). */
export const BUTTON_MOTION_RIPPLE_MS = 480;
export const BUTTON_MOTION_SHIMMER_MS = 560;
export const BUTTON_MOTION_FLIP_MS = 520;

export const BUTTON_MOTION_USAGE: Record<ButtonMotion, string> = {
  none: '<Button>Cancel</Button>',
  press: '<Button motion="press">Save</Button>',
  ripple: '<Button motion="ripple">Add Sale</Button>',
  flip: '<Button motion="flip">View Details</Button>',
  shimmer: '<Button motion="shimmer">Upgrade</Button>',
};

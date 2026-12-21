/**
 * ExItS shared Button motion presets.
 * Locked default: Press (Global Button Standard).
 * Cancel / Close presets may opt into `none`.
 *
 * Owners:
 * - none / press / flip → CSS (flip = keyframes, not Motion)
 * - ripple → in-button Motion (contained; never body portal)
 * - shimmer → Animate UI Shine
 */

export const BUTTON_MOTION_PRESETS = [
  "none",
  "press",
  "ripple",
  "flip",
  "shimmer",
] as const;

export type ButtonMotion = (typeof BUTTON_MOTION_PRESETS)[number];

/** Locked Global Button Standard — Press. */
export const BUTTON_MOTION_DEFAULT: ButtonMotion = "press";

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

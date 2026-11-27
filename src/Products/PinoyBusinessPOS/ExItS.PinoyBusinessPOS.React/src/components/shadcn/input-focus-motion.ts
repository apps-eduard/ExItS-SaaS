/**
 * ExItS shared Input focus-border motion presets.
 * Default `none` preserves existing focus ring / consumers.
 *
 * Owners (CSS-first):
 * - none / reveal / glow / underline → CSS on the input (underline uses shell ::after)
 * - running → CSS conic perimeter on a thin shell (one shot on focus)
 */

export const INPUT_FOCUS_MOTION_PRESETS = [
  "none",
  "reveal",
  "glow",
  "running",
  "underline",
] as const;

export type InputFocusMotion = (typeof INPUT_FOCUS_MOTION_PRESETS)[number];

/** Existing inputs omit `focusMotion` → unchanged. */
export const INPUT_FOCUS_MOTION_DEFAULT: InputFocusMotion = "none";

/** Running accent perimeter duration (ms) — single lap, no loop. */
export const INPUT_FOCUS_RUNNING_MS = 720;

/** Underline expand duration (ms). */
export const INPUT_FOCUS_UNDERLINE_MS = 220;

/** Reveal / glow border transition (ms). */
export const INPUT_FOCUS_REVEAL_MS = 180;

export const INPUT_FOCUS_MOTION_USAGE: Record<InputFocusMotion, string> = {
  none: "<Input />",
  reveal: '<Input focusMotion="reveal" />',
  glow: '<Input focusMotion="glow" />',
  running: '<Input focusMotion="running" />',
  underline: '<Input focusMotion="underline" />',
};

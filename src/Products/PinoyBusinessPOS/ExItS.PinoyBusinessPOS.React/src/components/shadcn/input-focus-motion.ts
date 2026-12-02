/**
 * ExItS shared field focus-border motion presets.
 *
 * LOCKED global default authority: `field-focus-global-default.ts`
 * (`FIELD_FOCUS_MOTION_DEFAULT` = Signature Accent Edge). Fields use
 * `focusMotion="auto"` to inherit; Custom overrides win.
 *
 * Owners (CSS-first):
 * - none / reveal / glow → CSS on the control
 * - underline → shell ::after scaleX bar
 * - signature-accent → ::before 4px scaleY Signature Accent only (no runners)
 * - signature-accent-edge → ::before 4px scaleY edge + CSS ::after dual top/bottom L→R runners
 * - running → CSS conic perimeter on a thin shell (one shot on focus; JS data-running)
 */

import { FIELD_FOCUS_MOTION_DEFAULT } from "@/features/ui-standards/field-focus-global-default";

export const INPUT_FOCUS_MOTION_PRESETS = [
  "none",
  "reveal",
  "glow",
  "running",
  "underline",
  "signature-accent",
  "signature-accent-edge",
] as const;

export type InputFocusMotion = (typeof INPUT_FOCUS_MOTION_PRESETS)[number];

/** Motions that use JS `data-running` for the one-shot conic perimeter. */
export function inputFocusMotionUsesRunning(
  motion: InputFocusMotion,
): boolean {
  return motion === "running";
}

/** Shell-hosted Signature Accent family (edge bar ± runners). */
export function inputFocusMotionUsesSignatureAccent(
  motion: InputFocusMotion,
): boolean {
  return motion === "signature-accent" || motion === "signature-accent-edge";
}

/**
 * LOCKED — mirrors FIELD_FOCUS_MOTION_DEFAULT (Signature Accent Edge).
 * Prefer `focusMotion="auto"` so Studio / global changes propagate.
 */
export const INPUT_FOCUS_MOTION_DEFAULT: InputFocusMotion =
  FIELD_FOCUS_MOTION_DEFAULT;

/** Locked create command for new Inputs (alias of field focus command). */
export const INPUT_FOCUS_MOTION_DEFAULT_COMMAND =
  "ext field focus signature-accent-edge";

/** Running accent perimeter duration (ms) — single lap, no loop. */
export const INPUT_FOCUS_RUNNING_MS = 720;

/** Underline expand duration (ms). */
export const INPUT_FOCUS_UNDERLINE_MS = 220;

/** Reveal / glow / signature accent transition (ms). */
export const INPUT_FOCUS_REVEAL_MS = 180;

/** Signature Accent leading bar width (focus field — solid primary). */
export const INPUT_FOCUS_SIGNATURE_ACCENT_EDGE_PX = 4;

/** Wait for accent scaleY to finish before top/bottom runners start (ms). */
export const INPUT_FOCUS_SIGNATURE_RUN_DELAY_MS = INPUT_FOCUS_REVEAL_MS;

/** Dual top/bottom edge runners (ms) — Signature Accent Edge only. */
export const INPUT_FOCUS_SIGNATURE_RUN_MS = 1000;

export const INPUT_FOCUS_MOTION_LABELS: Record<InputFocusMotion, string> = {
  none: "none",
  reveal: "reveal",
  glow: "glow",
  running: "running",
  underline: "underline",
  "signature-accent": "Signature Accent",
  "signature-accent-edge": "Signature Accent Edge",
};

export const INPUT_FOCUS_MOTION_USAGE: Record<InputFocusMotion, string> = {
  none: '<Input focusMotion="none" />',
  reveal: '<Input focusMotion="reveal" />',
  glow: '<Input focusMotion="glow" />',
  running: '<Input focusMotion="running" />',
  underline: '<Input focusMotion="underline" />',
  "signature-accent": '<Input focusMotion="signature-accent" />',
  "signature-accent-edge": "<Input />",
};

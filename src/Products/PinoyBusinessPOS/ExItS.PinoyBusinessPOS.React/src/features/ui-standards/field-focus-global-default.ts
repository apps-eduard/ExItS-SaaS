/**
 * ExItS 2030 — Global Field Focus Animation (LOCKED).
 *
 * Single configuration for Input · Select · Searchable Select · Multi · Combobox ·
 * Date/Time · Textarea. Changing FIELD_FOCUS_MOTION_DEFAULT (or the Studio Auto
 * inherited value) updates every field that uses focusMotion="auto".
 *
 * Command: `ext field focus signature-accent-edge`
 *
 * Detail / presets live in `components/shadcn/input-focus-motion` — do not fork.
 */

export const FIELD_FOCUS_MOTION_DEFAULT_COMMAND =
  "ext field focus signature-accent-edge" as const;

/**
 * Locked global default — Signature Accent Edge:
 * 4px leading accent · soft 1px primary border · 180ms center-out · clipped shell.
 */
export const FIELD_FOCUS_MOTION_DEFAULT = "signature-accent-edge" as const;

/** Accent reveal / border transition (ms). */
export const FIELD_FOCUS_REVEAL_MS = 180 as const;

/** Leading Signature Accent bar width (px). */
export const FIELD_FOCUS_ACCENT_EDGE_PX = 4 as const;

/** Prop that inherits the global / Studio focus preset. */
export const FIELD_FOCUS_MOTION_AUTO = "auto" as const;

export type FieldFocusMotionProp =
  | typeof FIELD_FOCUS_MOTION_AUTO
  | typeof FIELD_FOCUS_MOTION_DEFAULT
  | "none"
  | "reveal"
  | "glow"
  | "running"
  | "underline"
  | "signature-accent"
  | "signature-accent-edge";

/**
 * Resolve Auto → inherited Studio/global → locked default.
 * Explicit Custom values always win.
 */
export function resolveFieldFocusMotion(
  prop: FieldFocusMotionProp | null | undefined,
  inherited: string | null | undefined,
): Exclude<FieldFocusMotionProp, "auto"> {
  if (prop && prop !== "auto") return prop;
  if (
    inherited &&
    inherited !== "auto" &&
    inherited.length > 0
  ) {
    return inherited as Exclude<FieldFocusMotionProp, "auto">;
  }
  return FIELD_FOCUS_MOTION_DEFAULT;
}

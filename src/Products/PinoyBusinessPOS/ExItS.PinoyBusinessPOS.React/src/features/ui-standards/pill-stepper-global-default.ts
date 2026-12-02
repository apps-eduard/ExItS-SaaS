/**
 * ExItS 2030 — Pill Stepper (LOCKED).
 * Command: `ext pill-stepper soft-neutral full|compact global-default`
 *
 * Continuous Soft Neutral Pill track · circular − / + · display value.
 * Full → Product Selection sheets · Compact → Cart records.
 * Shape is fixed Pill — independent of Preferences Soft/Pill/Standard.
 */

export const PILL_STEPPER_GLOBAL_DEFAULT_COMMAND =
  "ext pill-stepper soft-neutral full|compact global-default" as const;

export const PILL_STEPPER_SHARED_COMPONENT = "ExitsPillStepper" as const;

export const PILL_STEPPER_SIZES = ["full", "compact"] as const;
export type PillStepperSize = (typeof PILL_STEPPER_SIZES)[number];

/** Fixed Pill track — never inherits Preferences Soft/Pill. */
export const PILL_STEPPER_SHAPE = "pill" as const;

export const PILL_STEPPER_FULL = {
  trackPaddingPx: 6,
  buttonPx: 56,
  iconPx: 32,
  iconStroke: 2.5,
  valueFontPx: 36,
  valueWeight: 600,
} as const;

export const PILL_STEPPER_COMPACT = {
  trackPaddingPx: 4,
  buttonPx: 32,
  iconPx: 20,
  iconStroke: 2.5,
  valueFontPx: 14,
  valueWeight: 600,
} as const;

export type PillStepperMetrics = {
  trackPaddingPx: number;
  buttonPx: number;
  iconPx: number;
  iconStroke: number;
  valueFontPx: number;
  valueWeight: number;
};

export const PILL_STEPPER_DEFAULT_SIZE: PillStepperSize = "full";

export const PILL_STEPPER_DEFAULT_METRICS: Record<
  PillStepperSize,
  PillStepperMetrics
> = {
  full: { ...PILL_STEPPER_FULL },
  compact: { ...PILL_STEPPER_COMPACT },
};

export const PILL_STEPPER_METRIC_RANGES = {
  trackPaddingPx: { min: 2, max: 12 },
  buttonPx: { min: 28, max: 64 },
  iconPx: { min: 14, max: 36 },
  iconStroke: { min: 1.5, max: 3 },
  valueFontPx: { min: 12, max: 44 },
} as const;

/** Qty ±1 · Weight ±0.1 kg (same as Quantity & Weight lock). */
export const PILL_STEPPER_QTY_STEP = 1 as const;
export const PILL_STEPPER_WEIGHT_STEP = 0.1 as const;

/**
 * ExItS 2030 — Quantity & Weight Input (LOCKED).
 * Command: `ext quantity-weight-input enter-stepper global-default`
 *
 * Shared Enter / Stepper field used by Product Selection Form Sheet
 * (Add Weight · Add Quantity · Edit Cart Item).
 */

export const QUANTITY_WEIGHT_INPUT_GLOBAL_DEFAULT_COMMAND =
  "ext quantity-weight-input enter-stepper global-default" as const;

export const QUANTITY_WEIGHT_INPUT_SHARED_COMPONENT =
  "ExitsQuantityWeightInput" as const;

export const QUANTITY_WEIGHT_PRODUCT_SHEET_COMPONENT =
  "ExitsProductSelectionSheet" as const;

/** Enter (keyboard) is the default input mode. */
export const QUANTITY_WEIGHT_DEFAULT_MODE = "enter" as const;
export const QUANTITY_WEIGHT_MODES = ["enter", "stepper"] as const;
export type QuantityWeightInputMode = (typeof QUANTITY_WEIGHT_MODES)[number];

/** Enter field — match Large Currency hero field. */
export const QUANTITY_WEIGHT_ENTER_HEIGHT_PX = 64 as const;
export const QUANTITY_WEIGHT_ENTER_FONT_SIZE_PX = 32 as const;
export const QUANTITY_WEIGHT_ENTER_FONT_WEIGHT = 600 as const;
/** Unit suffix on Enter / Stepper (kg, pcs). */
export const QUANTITY_WEIGHT_ENTER_SUFFIX_FONT_SIZE_PX = 20 as const;

/** Stepper chrome. */
export const QUANTITY_WEIGHT_STEPPER_BUTTON_PX = 56 as const;
export const QUANTITY_WEIGHT_STEPPER_ICON_PX = 32 as const;
export const QUANTITY_WEIGHT_STEPPER_ICON_STROKE = 2.5 as const;
export const QUANTITY_WEIGHT_STEPPER_VALUE_FONT_PX = 36 as const;
export const QUANTITY_WEIGHT_STEPPER_VALUE_WEIGHT = 600 as const;

/** Quantity ±1 · Weight ±0.1 kg (100 g). */
export const QUANTITY_WEIGHT_STEPPER_QTY_STEP = 1 as const;
export const QUANTITY_WEIGHT_STEPPER_WEIGHT_STEP = 0.1 as const;

/** Product summary picture. */
export const QUANTITY_WEIGHT_PRODUCT_IMAGE_PX = 48 as const;

/** Segmented mode switch — Soft Neutral track · Solid Primary · Pill. */
export const QUANTITY_WEIGHT_MODE_SEGMENT_APPEARANCE = "solid" as const;
export const QUANTITY_WEIGHT_MODE_SEGMENT_SHAPE = "pill" as const;

export type QuantityWeightInputMetrics = {
  enterHeightPx: number;
  enterFontSizePx: number;
  enterFontWeight: number;
  stepperButtonPx: number;
  stepperIconPx: number;
  stepperIconStroke: number;
  stepperValueFontPx: number;
  stepperValueWeight: number;
  quantityStep: number;
  weightStep: number;
};

export const QUANTITY_WEIGHT_DEFAULT_METRICS: QuantityWeightInputMetrics = {
  enterHeightPx: QUANTITY_WEIGHT_ENTER_HEIGHT_PX,
  enterFontSizePx: QUANTITY_WEIGHT_ENTER_FONT_SIZE_PX,
  enterFontWeight: QUANTITY_WEIGHT_ENTER_FONT_WEIGHT,
  stepperButtonPx: QUANTITY_WEIGHT_STEPPER_BUTTON_PX,
  stepperIconPx: QUANTITY_WEIGHT_STEPPER_ICON_PX,
  stepperIconStroke: QUANTITY_WEIGHT_STEPPER_ICON_STROKE,
  stepperValueFontPx: QUANTITY_WEIGHT_STEPPER_VALUE_FONT_PX,
  stepperValueWeight: QUANTITY_WEIGHT_STEPPER_VALUE_WEIGHT,
  quantityStep: QUANTITY_WEIGHT_STEPPER_QTY_STEP,
  weightStep: QUANTITY_WEIGHT_STEPPER_WEIGHT_STEP,
};

export const QUANTITY_WEIGHT_METRIC_RANGES = {
  enterHeightPx: { min: 48, max: 80 },
  enterFontSizePx: { min: 24, max: 40 },
  enterFontWeight: { min: 500, max: 700 },
  stepperButtonPx: { min: 40, max: 72 },
  stepperIconPx: { min: 20, max: 40 },
  stepperIconStroke: { min: 1.5, max: 3 },
  stepperValueFontPx: { min: 24, max: 44 },
  quantityStep: { min: 1, max: 10 },
  weightStep: { min: 0.01, max: 1 },
} as const;

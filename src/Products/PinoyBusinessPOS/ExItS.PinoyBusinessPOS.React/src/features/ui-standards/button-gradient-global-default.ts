/**
 * ExItS 2030 — Button Gradient standard (LOCKED).
 * Part of Unified Button Foundation. Stops derive from live tone / primary palette
 * (Teal · Blue · Violet · Orange · Rose via Preferences `--exs-primary`).
 *
 * Command: `ext button gradient diagonal`
 */

export const BUTTON_GRADIENT_DEFAULT_COMMAND =
  "ext button gradient diagonal" as const;

/** Five direction presets (degrees). Default Diagonal 135°. */
export const BUTTON_GRADIENT_DIRECTIONS = [
  "horizontal",
  "vertical",
  "reverse-vertical",
  "diagonal",
  "reverse-diagonal",
] as const;

export type ButtonGradientDirection =
  (typeof BUTTON_GRADIENT_DIRECTIONS)[number];

/** Auto inherits the locked default direction. */
export type ButtonGradientDirectionProp = "auto" | ButtonGradientDirection;

export const BUTTON_GRADIENT_DIRECTION_DEFAULT: ButtonGradientDirection =
  "diagonal";

export const BUTTON_GRADIENT_ANGLE_DEG: Record<
  ButtonGradientDirection,
  number
> = {
  horizontal: 90,
  vertical: 180,
  "reverse-vertical": 0,
  diagonal: 135,
  "reverse-diagonal": 45,
};

export const BUTTON_GRADIENT_DIRECTION_LABELS: Record<
  ButtonGradientDirection,
  string
> = {
  horizontal: "Horizontal",
  vertical: "Vertical",
  "reverse-vertical": "Reverse Vertical",
  diagonal: "Diagonal",
  "reverse-diagonal": "Reverse Diagonal",
};

/** CSS custom properties (mirrored in button-foundation.css). */
export const BUTTON_GRADIENT_CSS_VARS = {
  angle: "--exs-btn-gradient-angle",
  from: "--exs-btn-gradient-from",
  mid: "--exs-btn-gradient-mid",
  to: "--exs-btn-gradient-to",
} as const;

/** Global primary palette families supported by tonal gradient derivation. */
export const BUTTON_GRADIENT_PRIMARY_PALETTES = [
  "teal",
  "blue",
  "violet",
  "orange",
  "rose",
] as const;

export function resolveButtonGradientDirection(
  value: ButtonGradientDirectionProp | undefined,
): ButtonGradientDirection {
  if (!value || value === "auto") return BUTTON_GRADIENT_DIRECTION_DEFAULT;
  return value;
}

import {
  BUTTON_APPEARANCE_DEFAULT,
  BUTTON_APPEARANCES,
  BUTTON_ELEVATION_DEFAULT,
  BUTTON_LEGACY_VARIANT_MAP,
  BUTTON_SIZE_DEFAULT,
  BUTTON_TONE_DEFAULT,
  type ButtonAppearance,
  type ButtonElevation,
  type ButtonFoundationSize,
  type ButtonTone,
} from "@/features/ui-standards/button-appearance-global-default";

/** Public variant API: foundation appearances + legacy shadcn aliases. */
export const BUTTON_VARIANTS = [
  ...BUTTON_APPEARANCES,
  "default",
  "destructive",
  "secondary",
  "link",
] as const;

export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export type ButtonSizeToken =
  | ButtonFoundationSize
  | "default"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-lg"
  | "icon-xl";

export function isButtonAppearance(value: string): value is ButtonAppearance {
  return (BUTTON_APPEARANCES as readonly string[]).includes(value);
}

export function resolveButtonAppearance(
  variant: ButtonVariant | null | undefined,
): ButtonAppearance {
  if (!variant || variant === "default") return BUTTON_APPEARANCE_DEFAULT;
  if (isButtonAppearance(variant)) return variant;
  const legacy = BUTTON_LEGACY_VARIANT_MAP[variant as keyof typeof BUTTON_LEGACY_VARIANT_MAP];
  return legacy?.appearance ?? BUTTON_APPEARANCE_DEFAULT;
}

export function resolveButtonTone(
  variant: ButtonVariant | null | undefined,
  tone: ButtonTone | undefined,
): ButtonTone {
  if (tone) return tone;
  if (variant && variant in BUTTON_LEGACY_VARIANT_MAP) {
    return BUTTON_LEGACY_VARIANT_MAP[
      variant as keyof typeof BUTTON_LEGACY_VARIANT_MAP
    ].tone;
  }
  if (variant === "neutral") return "neutral";
  return BUTTON_TONE_DEFAULT;
}

export function resolveButtonElevation(
  elevation: ButtonElevation | undefined,
  appearance?: ButtonAppearance,
): ButtonElevation {
  // Explicit levels always win.
  if (elevation && elevation !== "auto") return elevation;
  // Raised owns lift in CSS — keep Auto so elevation=none does not flatten it.
  if (appearance === "raised") return "auto";
  // Locked Solid / Soft / … default: no elevation.
  return BUTTON_ELEVATION_DEFAULT;
}

/** Map Auto appearance size (sm/md/lg) → foundation size token. */
export function mapControlSizeToButtonSize(
  size: "sm" | "default" | "md" | "lg",
): ButtonFoundationSize {
  if (size === "sm") return "sm";
  if (size === "lg") return "lg";
  return BUTTON_SIZE_DEFAULT;
}

export function normalizeButtonSizeToken(
  size: ButtonSizeToken | "auto" | null | undefined,
): ButtonSizeToken {
  if (!size || size === "auto" || size === "default" || size === "md") {
    return BUTTON_SIZE_DEFAULT;
  }
  return size;
}

export {
  BUTTON_APPEARANCE_DEFAULT,
  BUTTON_APPEARANCES,
  BUTTON_ELEVATION_DEFAULT,
  BUTTON_ELEVATIONS,
  BUTTON_TONES,
  BUTTON_TONE_DEFAULT,
  BUTTON_SIZE_DEFAULT,
} from "@/features/ui-standards/button-appearance-global-default";
export type {
  ButtonAppearance,
  ButtonElevation,
  ButtonTone,
  ButtonFoundationSize,
} from "@/features/ui-standards/button-appearance-global-default";
export {
  BUTTON_GRADIENT_DIRECTIONS,
  BUTTON_GRADIENT_DIRECTION_DEFAULT,
  BUTTON_GRADIENT_DIRECTION_LABELS,
  BUTTON_GRADIENT_ANGLE_DEG,
  resolveButtonGradientDirection,
} from "@/features/ui-standards/button-gradient-global-default";
export type {
  ButtonGradientDirection,
  ButtonGradientDirectionProp,
} from "@/features/ui-standards/button-gradient-global-default";

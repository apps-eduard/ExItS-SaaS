/**
 * ExItS 2030 — Unified Button Foundation (LOCKED).
 * Same architectural approach as field-appearance-global-default.
 *
 * Command: `ext button appearance global-default`
 *
 * Appearance · Shape (Soft|Pill) · Size · Tone · Elevation · Animation
 * remain independently configurable.
 */

export const BUTTON_APPEARANCE_DEFAULT_COMMAND =
  "ext button appearance global-default" as const;

/** Eight visual treatments. */
export const BUTTON_APPEARANCES = [
  "solid",
  "raised",
  "soft",
  "outline",
  "soft-outline",
  "neutral",
  "ghost",
  "gradient",
] as const;

export type ButtonAppearance = (typeof BUTTON_APPEARANCES)[number];

/** Default closed appearance (maps legacy `variant="default"`). */
export const BUTTON_APPEARANCE_DEFAULT: ButtonAppearance = "solid";

/** Button foundation shapes — Soft and Pill only (no new presets). */
export const BUTTON_FOUNDATION_SHAPES = ["soft", "pill"] as const;
export type ButtonFoundationShape = (typeof BUTTON_FOUNDATION_SHAPES)[number];

/**
 * Size ladder — MD aligns with Unified Field Foundation (40px / 14px / 500).
 * Icon ladder: 14 / 16 / 18 / 20 / 24px. Horizontal padding MD = 16px.
 */
export const BUTTON_SIZE_LADDER = {
  xs: { heightPx: 28, fontPx: 12, iconPx: 14, paddingInlinePx: 10 },
  sm: { heightPx: 32, fontPx: 13, iconPx: 16, paddingInlinePx: 12 },
  md: { heightPx: 40, fontPx: 14, iconPx: 18, paddingInlinePx: 16 },
  lg: { heightPx: 48, fontPx: 16, iconPx: 20, paddingInlinePx: 24 },
  xl: { heightPx: 56, fontPx: 16, iconPx: 24, paddingInlinePx: 28 },
} as const;

export type ButtonFoundationSize = keyof typeof BUTTON_SIZE_LADDER;

export const BUTTON_SIZE_DEFAULT: ButtonFoundationSize = "md";

/** Locked MD typography (font-medium = 500). */
export const BUTTON_TYPOGRAPHY_DEFAULT = {
  fontSizePx: 14,
  fontWeight: 500,
} as const;

/** Icon ↔ control height pairing (XS–XL). */
export const BUTTON_ICON_SIZE_LADDER = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 24,
} as const;

/** Semantic tones (independent of appearance). */
export const BUTTON_TONES = [
  "primary",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;

export type ButtonTone = (typeof BUTTON_TONES)[number];
export const BUTTON_TONE_DEFAULT: ButtonTone = "primary";

/**
 * Elevation (independent). Locked default: none.
 * Raised appearance keeps Auto so CSS owns lift (not flattened by none).
 */
export const BUTTON_ELEVATIONS = [
  "auto",
  "none",
  "subtle",
  "medium",
  "high",
] as const;

export type ButtonElevation = (typeof BUTTON_ELEVATIONS)[number];
export const BUTTON_ELEVATION_DEFAULT: ButtonElevation = "none";

/**
 * Legacy shadcn `variant` → foundation appearance (+ optional tone).
 * Preserves existing product call sites.
 */
export const BUTTON_LEGACY_VARIANT_MAP = {
  default: { appearance: "solid", tone: "primary" },
  destructive: { appearance: "solid", tone: "danger" },
  secondary: { appearance: "soft", tone: "neutral" },
  outline: { appearance: "outline", tone: "primary" },
  ghost: { appearance: "ghost", tone: "primary" },
  link: { appearance: "ghost", tone: "primary" },
} as const;

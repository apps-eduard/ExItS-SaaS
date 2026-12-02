/**
 * ExItS 2030 — Apple-inspired global color palette (LOCKED).
 * Premium Balanced identity retained (slate surfaces · Soft/Pill · elevation · motion).
 * CSS tokens in `exits-2030-design-system.css` are the runtime source of truth.
 * Apple HIG informs UX/color — ExItS UI Standards remains implementation authority.
 *
 * Foreground policy (LOCKED):
 * - Solid / Raised / Gradient / Vibrant → white preferred on accessible solid-action fills
 * - Soft / Soft Outline / Outline / Ghost → accessible semantic ink
 * - Neutral → theme foreground · Disabled → muted neutral (not faded primary)
 * Approved accent (`--exs-primary`) stays exact for nav, focus, decorative chrome.
 * When accent fails AA with white, `--exs-*-solid` is a slightly darker action fill.
 */

export const EXITS_2030_PRIMARY_DEFAULT = "teal" as const;

export const EXITS_2030_PRIMARY_KEYS = [
  "teal",
  "blue",
  "violet",
  "orange",
  "rose",
] as const;

export type Exits2030PrimaryKey = (typeof EXITS_2030_PRIMARY_KEYS)[number];

/** Exact approved primary accents (Preferences · Studio · focus · nav). */
export const EXITS_2030_PRIMARY_BASE = {
  teal: { light: "#00C8B3", dark: "#00DAC3" },
  blue: { light: "#0088FF", dark: "#0091FF" },
  violet: { light: "#6155F5", dark: "#6D7CFF" },
  orange: { light: "#FF8D28", dark: "#FF9230" },
  rose: { light: "#FF2D55", dark: "#FF375F" },
} as const satisfies Record<
  Exits2030PrimaryKey,
  { light: string; dark: string }
>;

/**
 * Accessible solid / raised / gradient / vibrant action fills (white FG).
 * Blue light reference: #1E6EF4 (approved accent #0088FF unchanged).
 */
export const EXITS_2030_PRIMARY_SOLID = {
  teal: { light: "#048578", dark: "#048577" },
  blue: { light: "#1E6EF4", dark: "#1E6EF4" },
  violet: { light: "#6155F5", dark: "#5F6BDB" },
  orange: { light: "#AF621E", dark: "#AD6423" },
  rose: { light: "#E2294C", dark: "#DD3153" },
} as const satisfies Record<
  Exits2030PrimaryKey,
  { light: string; dark: string }
>;

/** Solid / raised / gradient / vibrant foreground — white preferred. */
export const EXITS_2030_PRIMARY_ON_SOLID = {
  teal: { light: "#FFFFFF", dark: "#FFFFFF" },
  blue: { light: "#FFFFFF", dark: "#FFFFFF" },
  violet: { light: "#FFFFFF", dark: "#FFFFFF" },
  orange: { light: "#FFFFFF", dark: "#FFFFFF" },
  rose: { light: "#FFFFFF", dark: "#FFFFFF" },
} as const satisfies Record<
  Exits2030PrimaryKey,
  { light: string; dark: string }
>;

/** Soft / outline / ghost text ink (≥4.5:1 on soft tint). */
export const EXITS_2030_PRIMARY_INK = {
  teal: { light: "#047E71", dark: "#00DAC3" },
  blue: { light: "#026ECC", dark: "#0091FF" },
  violet: { light: "#4B3FCC", dark: "#6D7CFF" },
  orange: { light: "#A75E1D", dark: "#FF9230" },
  rose: { light: "#D02647", dark: "#FF375F" },
} as const satisfies Record<
  Exits2030PrimaryKey,
  { light: string; dark: string }
>;

export const EXITS_2030_PRIMARY_SOFT = {
  teal: { light: "#E6FAF7", dark: "#09363D" },
  blue: { light: "#E6F3FF", dark: "#092948" },
  violet: { light: "#EFEEFE", dark: "#161B36" },
  orange: { light: "#FFF4EA", dark: "#372923" },
  rose: { light: "#FFEAEE", dark: "#2A101F" },
} as const satisfies Record<
  Exits2030PrimaryKey,
  { light: string; dark: string }
>;

/**
 * Exact approved semantic accents (independent of primary preference).
 * Roles: Accent · Solid · Soft · Foreground (ink) · Border.
 * Info is cyan — distinct from Primary Blue `#0088FF`.
 * Do not use Foreground ink as Accent chrome.
 */
export const EXITS_2030_SEMANTIC_BASE = {
  success: "#34C759",
  danger: "#FF383C",
  warning: "#FF8D28",
  info: "#00C0E8",
  neutral: "#8E8E93",
} as const;

/** Dark-mode semantic accents (Apple system palette — LOCKED). */
export const EXITS_2030_SEMANTIC_BASE_DARK = {
  success: "#30D158",
  danger: "#FF4245",
  warning: "#FF9230",
  info: "#3CD3FE",
  neutral: "#8E8E93",
} as const;

/**
 * Accessible solid-action fills for semantic Solid / Vibrant (white FG).
 * Info solid `#007A96` — AA with white; accent `#00C0E8` stays exact for chrome.
 */
export const EXITS_2030_SEMANTIC_SOLID = {
  light: {
    success: "#26873E",
    danger: "#DF3236",
    warning: "#AF621E",
    info: "#007A96",
    neutral: "#76767A",
  },
  dark: {
    success: "#22883C",
    danger: "#D93C33",
    warning: "#A6690A",
    info: "#007A96",
    neutral: "#76767A",
  },
} as const;

export const EXITS_2030_SEMANTIC_ON_SOLID = {
  light: {
    success: "#FFFFFF",
    danger: "#FFFFFF",
    warning: "#FFFFFF",
    info: "#FFFFFF",
    neutral: "#FFFFFF",
  },
  dark: {
    success: "#FFFFFF",
    danger: "#FFFFFF",
    warning: "#FFFFFF",
    info: "#FFFFFF",
    neutral: "#FFFFFF",
  },
} as const;

export const EXITS_2030_SEMANTIC_INK = {
  light: {
    success: "#24813C",
    danger: "#CC2E32",
    warning: "#A75E1D",
    info: "#007894",
    neutral: "#6E6E72",
  },
  dark: {
    /** Readable on soft; may match accent in dark — still distinct CSS role. */
    success: "#30D158",
    danger: "#FF4245",
    warning: "#FF9230",
    info: "#3CD3FE",
    /** Neutral FG stays lighter than accent for soft-surface text. */
    neutral: "#C7C7CC",
  },
} as const;

/**
 * Documented border reference hexes (runtime CSS uses color-mix with accent + soft).
 * Used by Studio / contrast docs — not raw paint fills.
 */
export const EXITS_2030_SEMANTIC_BORDER = {
  light: {
    success: "#B8E6C3",
    danger: "#FFC5C7",
    warning: "#FFD9B8",
    info: "#B3E8F3",
    neutral: "#D8D8DB",
  },
  dark: {
    success: "#1F4A38",
    danger: "#4A2430",
    warning: "#4A3428",
    info: "#1A3D48",
    neutral: "#3A3F4A",
  },
} as const;

export const EXITS_2030_SEMANTIC_SOFT = {
  light: {
    success: "#EBF9EE",
    danger: "#FFEBEC",
    warning: "#FFF4EA",
    info: "#E6F9FC",
    neutral: "#F4F4F4",
  },
  dark: {
    success: "#12332A",
    danger: "#2A101F",
    warning: "#372821",
    info: "#0A2A32",
    neutral: "#232835",
  },
} as const;

/** Treatment → foreground role (documentation / Studio). */
export const EXITS_2030_TREATMENT_FOREGROUND = {
  solid: "on-solid",
  raised: "on-solid",
  gradient: "on-solid",
  vibrant: "on-solid",
  soft: "ink",
  "soft-outline": "ink",
  outline: "ink",
  ghost: "ink",
  neutral: "theme",
  disabled: "muted",
} as const;

export type Exits2030SemanticKey = keyof typeof EXITS_2030_SEMANTIC_BASE;

/**
 * Card / section title icon — GLOBAL default (LOCKED).
 * Samsung-inspired solid vibrant tile · white glyph · fixed section identity colors
 * (independent of Preferences primary).
 *
 * Command: `ext card-title-icon solid vibrant 32 global-default`
 */

export const CARD_TITLE_ICON_GLOBAL_DEFAULT_COMMAND =
  "ext card-title-icon solid vibrant 32 global-default" as const;

/** Colored solid tile. CSS: `--exits-card-title-icon-size`. */
export const CARD_TITLE_ICON_CONTAINER_PX = 32 as const;

/** Soft square radius (not pill / not circle). CSS: `--exits-card-title-icon-radius`. */
export const CARD_TITLE_ICON_RADIUS_PX = 12 as const;

/**
 * Layout box centered in the container.
 * CSS: `--exits-card-title-icon-box`.
 */
export const CARD_TITLE_ICON_BOX_PX = 24 as const;

/**
 * Visible glyph (~20–21px optical). CSS: `--exits-card-title-icon-glyph`.
 */
export const CARD_TITLE_ICON_GLYPH_PX = 21 as const;

/** Outline stroke for Lucide marks. */
export const CARD_TITLE_ICON_STROKE = 2.25 as const;

/** Gap between icon tile and title text. CSS: `--exits-card-title-icon-gap`. */
export const CARD_TITLE_ICON_GAP_PX = 12 as const;

export const CARD_TITLE_ICON_ELEVATION = "none" as const;

/** White glyph on solid vibrant fill. */
export const CARD_TITLE_ICON_FG = "#FFFFFF" as const;

/**
 * Section identity tones — fixed palette accents (not Preferences primary).
 * Light / dark use EXITS_2030 primary accent pairs.
 */
export const CARD_TITLE_ICON_TONES = [
  "orange",
  "teal",
  "violet",
  "blue",
  "rose",
  "neutral",
] as const;

export type CardTitleIconTone = (typeof CARD_TITLE_ICON_TONES)[number];

/** Semantic section → tone map for commerce cards. */
export const CARD_TITLE_ICON_SECTION_TONE = {
  orderStatus: "orange",
  fulfillment: "teal",
  payment: "violet",
  orderSummary: "blue",
} as const satisfies Record<string, CardTitleIconTone>;

/**
 * Solid vibrant fills — Apple-inspired accents from exits-2030-color-palette.
 * Remain distinct regardless of selected Preferences primary.
 */
export const CARD_TITLE_ICON_TONE_FILL = {
  orange: { light: "#FF8D28", dark: "#FF9230" },
  teal: { light: "#00C8B3", dark: "#00DAC3" },
  violet: { light: "#6155F5", dark: "#6D7CFF" },
  blue: { light: "#0088FF", dark: "#0091FF" },
  rose: { light: "#FF2D55", dark: "#FF375F" },
  neutral: { light: "#8E8E93", dark: "#8E8E93" },
} as const satisfies Record<
  CardTitleIconTone,
  { light: string; dark: string }
>;

/** Default tone when unspecified. */
export const CARD_TITLE_ICON_DEFAULT_TONE: CardTitleIconTone = "teal";

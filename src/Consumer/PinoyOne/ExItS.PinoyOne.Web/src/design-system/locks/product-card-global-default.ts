/**
 * ExItS 2030 — Compact Product Card (LOCKED).
 * Command: `ext product-card soft solid global-default`
 *
 * Layout reference: legacy merchant-shop `.sell-product-card` (name above ·
 * 3.15rem thumb · price / unit / stock stacked in the info column).
 * Fixed Soft structural radii (independent of Button / Field / Badge Preferences).
 * Solid theme surface · Primary ink price · two-column mobile grid.
 * Studio playground may preview overrides — never write production Preferences.
 */

export const PRODUCT_CARD_GLOBAL_DEFAULT_COMMAND =
  "ext product-card soft solid global-default" as const;

/** Fixed Soft structural shape — never inherits Button/Field/Badge Soft/Pill. */
export const PRODUCT_CARD_SHAPE = "soft" as const;

/**
 * Product picture — legacy merchant shop `3.15rem` (50.4px at 16px root).
 * Playground uses nearest integer px.
 */
export const PRODUCT_CARD_IMAGE_PX = 50 as const;
export const PRODUCT_CARD_IMAGE_REM = "3.15rem" as const;
/** Picture radius — Fixed Soft 10px (independent of Preferences). */
export const PRODUCT_CARD_IMAGE_RADIUS_PX = 10 as const;

/** Product name — legacy `--exits-text-xs` · 600 · lh 1.25. */
export const PRODUCT_CARD_NAME_SIZE_PX = 12 as const;
export const PRODUCT_CARD_NAME_WEIGHT = 600 as const;
export const PRODUCT_CARD_NAME_LINE_HEIGHT = 1.25 as const;
/** Match legacy `-webkit-line-clamp: 2`. */
export const PRODUCT_CARD_NAME_LINE_CLAMP = 2 as const;

/** Price — legacy `--exits-text-sm` · 500. */
export const PRODUCT_CARD_PRICE_SIZE_PX = 14 as const;
export const PRODUCT_CARD_PRICE_WEIGHT = 500 as const;

/**
 * Supporting text (unit · stock) — legacy `0.625rem` (10px).
 * Keeps “Stock not tracked” on one line at 393px two-column width.
 */
export const PRODUCT_CARD_SUPPORT_SIZE_PX = 10 as const;
export const PRODUCT_CARD_SUPPORT_WEIGHT = 400 as const;
export const PRODUCT_CARD_SUPPORT_LINE_HEIGHT = 1.3 as const;

/** Card chrome — 8px padding · Fixed Soft 12px radius. */
export const PRODUCT_CARD_PADDING_PX = 8 as const;
export const PRODUCT_CARD_RADIUS_PX = 12 as const;
/** Product grid gap — 8px column/row (aligned with maximized catalog width). */
export const PRODUCT_CARD_GRID_GAP_PX = 8 as const;
/** Shop catalog horizontal padding — matches TopBar extension / search (12px). */
export const PRODUCT_CARD_SHOP_INLINE_PAD_PX = 12 as const;
/** Picture → info column gap — legacy `0.5rem` (8px). */
export const PRODUCT_CARD_IMAGE_TEXT_GAP_PX = 8 as const;
/** Name row → content row gap — legacy `0.25rem` (4px). */
export const PRODUCT_CARD_ROW_GAP_PX = 4 as const;

/** Solid theme surface · no elevation. */
export const PRODUCT_CARD_SURFACE = "solid" as const;
export const PRODUCT_CARD_ELEVATION = "none" as const;

/**
 * Selected / in-cart overlay CountBadge (notification style).
 * Top-end −4px · 20px / 11px / 600 · Solid Primary + white · 1.5px theme ring.
 */
export const PRODUCT_CARD_QTY_BADGE_OFFSET_PX = -4 as const;
export const PRODUCT_CARD_QTY_BADGE_SIZE_PX = 20 as const;
export const PRODUCT_CARD_QTY_BADGE_FONT_PX = 11 as const;
export const PRODUCT_CARD_QTY_BADGE_WEIGHT = 600 as const;

/**
 * Price ink — readable Primary Foreground (`--exs-primary-ink`), not vibrant Accent.
 */
export const PRODUCT_CARD_PRICE_COLOR =
  "var(--exs-primary-ink, var(--exs-accent-foreground, var(--exs-primary)))" as const;

/** Opaque Primary Soft initials fallback — no gradients. */
export const PRODUCT_CARD_FALLBACK_BG = "var(--exs-primary-soft)" as const;
export const PRODUCT_CARD_FALLBACK_FG =
  "var(--exs-primary-ink, var(--exs-primary))" as const;

export const PRODUCT_CARD_ELEVATIONS = ["none", "subtle"] as const;
export type ProductCardElevation = (typeof PRODUCT_CARD_ELEVATIONS)[number];

export type ProductCardMetrics = {
  imagePx: number;
  imageRadiusPx: number;
  nameSizePx: number;
  nameWeight: number;
  priceSizePx: number;
  priceWeight: number;
  supportSizePx: number;
  paddingPx: number;
  radiusPx: number;
  gridGapPx: number;
  elevation: ProductCardElevation;
};

export const PRODUCT_CARD_DEFAULT_METRICS: ProductCardMetrics = {
  imagePx: PRODUCT_CARD_IMAGE_PX,
  imageRadiusPx: PRODUCT_CARD_IMAGE_RADIUS_PX,
  nameSizePx: PRODUCT_CARD_NAME_SIZE_PX,
  nameWeight: PRODUCT_CARD_NAME_WEIGHT,
  priceSizePx: PRODUCT_CARD_PRICE_SIZE_PX,
  priceWeight: PRODUCT_CARD_PRICE_WEIGHT,
  supportSizePx: PRODUCT_CARD_SUPPORT_SIZE_PX,
  paddingPx: PRODUCT_CARD_PADDING_PX,
  radiusPx: PRODUCT_CARD_RADIUS_PX,
  gridGapPx: PRODUCT_CARD_GRID_GAP_PX,
  elevation: PRODUCT_CARD_ELEVATION,
};

export const PRODUCT_CARD_METRIC_RANGES = {
  imagePx: { min: 32, max: 96 },
  imageRadiusPx: { min: 0, max: 24 },
  nameSizePx: { min: 10, max: 18 },
  priceSizePx: { min: 11, max: 18 },
  supportSizePx: { min: 9, max: 14 },
  paddingPx: { min: 4, max: 16 },
  radiusPx: { min: 4, max: 24 },
  gridGapPx: { min: 4, max: 16 },
} as const;

export const PRODUCT_CARD_PREVIEW_COLUMNS = [1, 2, 3, 4] as const;
export type ProductCardPreviewColumns = (typeof PRODUCT_CARD_PREVIEW_COLUMNS)[number];
export const PRODUCT_CARD_DEFAULT_PREVIEW_COLUMNS: ProductCardPreviewColumns = 2;

export const PRODUCT_CARD_SHARED_COMPONENT = "ExitsProductCard" as const;

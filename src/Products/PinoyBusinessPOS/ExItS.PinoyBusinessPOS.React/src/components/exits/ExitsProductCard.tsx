import type { CSSProperties, ReactNode } from "react";
import { CountBadge } from "@/components/exits/CountChip";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { cn } from "@/lib/cn";
import {
  PRODUCT_CARD_DEFAULT_METRICS,
  PRODUCT_CARD_FALLBACK_BG,
  PRODUCT_CARD_FALLBACK_FG,
  PRODUCT_CARD_IMAGE_PX,
  PRODUCT_CARD_IMAGE_REM,
  PRODUCT_CARD_IMAGE_TEXT_GAP_PX,
  PRODUCT_CARD_NAME_LINE_CLAMP,
  PRODUCT_CARD_NAME_LINE_HEIGHT,
  PRODUCT_CARD_PRICE_COLOR,
  PRODUCT_CARD_QTY_BADGE_FONT_PX,
  PRODUCT_CARD_QTY_BADGE_SIZE_PX,
  PRODUCT_CARD_QTY_BADGE_WEIGHT,
  PRODUCT_CARD_ROW_GAP_PX,
  PRODUCT_CARD_SUPPORT_LINE_HEIGHT,
  type ProductCardMetrics,
} from "@/features/ui-standards/product-card-global-default";
import "@/components/exits/exits-product-card.css";

function productInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

export type ExitsProductCardProps = {
  name: string;
  price: number;
  /** Unit / Enter weight — middle line under price (legacy shop placement). */
  unitLabel?: string | null;
  /** Muted unit caption (piece UOM). Weight captions stay primary ink. */
  unitMuted?: boolean;
  /** Stock / availability — bottom line. */
  stockLabel?: ReactNode;
  stockTone?: "ok" | "untracked" | "low" | "out" | string;
  /** Resolved product image URL — when null, show Primary Soft initial. */
  imageUrl?: string | null;
  /** Quantity already in cart (>0 → added chrome). */
  quantity?: number;
  unavailable?: boolean;
  onSelect?: () => void;
  disabled?: boolean;
  /** Studio / preview metric overrides — omit in production. */
  metrics?: Partial<ProductCardMetrics>;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  /** Accessible quantity readout when added. */
  quantityLabel?: string | null;
};

function resolveMetrics(partial?: Partial<ProductCardMetrics>): ProductCardMetrics {
  return { ...PRODUCT_CARD_DEFAULT_METRICS, ...partial };
}

export function productCardMetricsStyle(
  metrics: ProductCardMetrics,
): CSSProperties {
  const imageSize =
    metrics.imagePx === PRODUCT_CARD_IMAGE_PX
      ? PRODUCT_CARD_IMAGE_REM
      : `${metrics.imagePx}px`;

  return {
    ["--exits-product-image-px" as string]: imageSize,
    ["--exits-product-image-radius" as string]: `${metrics.imageRadiusPx}px`,
    ["--exits-product-image-text-gap" as string]: `${PRODUCT_CARD_IMAGE_TEXT_GAP_PX}px`,
    ["--exits-product-row-gap" as string]: `${PRODUCT_CARD_ROW_GAP_PX}px`,
    ["--exits-product-name-size" as string]: `${metrics.nameSizePx}px`,
    ["--exits-product-name-weight" as string]: String(metrics.nameWeight),
    ["--exits-product-name-lh" as string]: String(PRODUCT_CARD_NAME_LINE_HEIGHT),
    ["--exits-product-name-clamp" as string]: String(PRODUCT_CARD_NAME_LINE_CLAMP),
    ["--exits-product-price-size" as string]: `${metrics.priceSizePx}px`,
    ["--exits-product-price-weight" as string]: String(metrics.priceWeight),
    ["--exits-product-price-color" as string]: PRODUCT_CARD_PRICE_COLOR,
    ["--exits-product-support-size" as string]: `${metrics.supportSizePx}px`,
    ["--exits-product-support-lh" as string]: String(PRODUCT_CARD_SUPPORT_LINE_HEIGHT),
    ["--exits-product-padding" as string]: `${metrics.paddingPx}px`,
    ["--exits-product-radius" as string]: `${metrics.radiusPx}px`,
    ["--exits-product-fallback-bg" as string]: PRODUCT_CARD_FALLBACK_BG,
    ["--exits-product-fallback-fg" as string]: PRODUCT_CARD_FALLBACK_FG,
  };
}

export function productGridGapStyle(gridGapPx: number): CSSProperties {
  return {
    ["--exits-product-grid-gap" as string]: `${gridGapPx}px`,
  };
}

/**
 * Product Card — shared shopping tile (Fixed Soft · solid · no elevation).
 * Name above · picture left · price / unit / stock stacked right (legacy shop).
 */
export function ExitsProductCard({
  name,
  price,
  unitLabel,
  unitMuted = false,
  stockLabel,
  stockTone = "ok",
  imageUrl,
  quantity = 0,
  unavailable = false,
  onSelect,
  disabled,
  metrics: metricsPartial,
  className,
  style,
  testId = "cart-increment",
  quantityLabel,
}: ExitsProductCardProps) {
  const metrics = resolveMetrics(metricsPartial);
  const isDisabled = Boolean(disabled || unavailable);
  const added = quantity > 0;
  /** Piece qty stays numeric; weighted lines pass formatted label (preserve kg decimals). */
  const badgeCount =
    Number.isInteger(quantity) || quantityLabel == null
      ? quantity
      : quantityLabel;

  return (
    <button
      type="button"
      data-testid={testId}
      data-storefront-product=""
      data-added={added ? "true" : undefined}
      data-unavailable={unavailable ? "true" : undefined}
      data-elevation={metrics.elevation}
      className={cn("exits-product-card", className)}
      style={{ ...productCardMetricsStyle(metrics), ...style }}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      onClick={() => {
        if (!isDisabled) {
          onSelect?.();
        }
      }}
    >
      {added ? (
        <CountBadge
          count={badgeCount}
          size="md"
          sizePx={PRODUCT_CARD_QTY_BADGE_SIZE_PX}
          fontSizePx={PRODUCT_CARD_QTY_BADGE_FONT_PX}
          fontWeight={PRODUCT_CARD_QTY_BADGE_WEIGHT}
          tone="primary"
          overlay
          hideZero
          className="exits-product-card__qty-badge"
        />
      ) : null}
      <span className="exits-product-card__name">{name}</span>
      <div className="exits-product-card__media" aria-hidden>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="exits-product-card__image"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="exits-product-card__initial">{productInitial(name)}</span>
        )}
      </div>
      <div className="exits-product-card__body">
        <span className="exits-product-card__price-row">
          <MoneyDisplay amount={price} className="exits-product-card__price" />
        </span>
        {unitLabel ? (
          <span
            className={cn(
              "exits-product-card__hint",
              unitMuted && "exits-product-card__hint--muted",
            )}
          >
            {unitLabel}
          </span>
        ) : null}
        {stockLabel != null && stockLabel !== "" ? (
          <span
            className={cn(
              "exits-product-card__stock",
              stockTone !== "ok" &&
                stockTone !== "untracked" &&
                `exits-product-card__stock--${stockTone}`,
            )}
          >
            {stockLabel}
          </span>
        ) : null}
        {added && quantityLabel ? (
          <span className="sr-only" data-testid="cart-qty">
            {quantityLabel}
          </span>
        ) : null}
      </div>
    </button>
  );
}

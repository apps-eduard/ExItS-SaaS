import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Loader2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

export function MerchantOrderingBadge({
  available,
  pending = false,
}: {
  available: boolean;
  pending?: boolean;
}) {
  const { t } = useI18n();

  if (pending) {
    return (
      <span
        className="pc-store-card__ordering pc-store-card__ordering--pending"
        aria-busy="true"
        aria-label={t("loading.label")}
      >
        <Loader2 className="pc-store-card__ordering-spinner size-3.5 shrink-0" aria-hidden />
      </span>
    );
  }

  return (
    <span
      className={
        available
          ? "pc-store-card__ordering pc-store-card__ordering--available"
          : "pc-store-card__ordering pc-store-card__ordering--unavailable"
      }
    >
      <span className="pc-store-card__ordering-dot" aria-hidden />
      {available ? t("personal.orderingAvailable") : t("personal.orderingUnavailable")}
    </span>
  );
}

export function storeDisplayInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "?";
}

export function CommerceLoadMore({
  label,
  loadingLabel,
  busy,
  onClick,
  testId,
}: {
  label: string;
  loadingLabel: string;
  busy: boolean;
  onClick: () => void;
  testId: string;
}) {
  return (
    <Button
      type="button"
      variant="soft"
      tone="primary"
      size="md"
      shape="auto"
      className="pc-load-more"
      data-testid={testId}
      disabled={busy}
      onClick={onClick}
    >
      {busy ? loadingLabel : label}
    </Button>
  );
}

export function ShopCartBar({
  itemCount,
  subtotalLabel,
  subtotal,
  actionLabel,
  onReview,
  disabled,
}: {
  itemCount: number;
  subtotalLabel: string;
  subtotal: string;
  actionLabel: string;
  onReview: () => void;
  disabled?: boolean;
}) {
  if (itemCount <= 0) {
    return null;
  }

  return (
    <div className="pc-cart-dock" data-testid="shop-cart-bar">
      <div className="pc-cart-dock__summary">
        <span className="pc-cart-dock__label">{subtotalLabel}</span>
        <span className="pc-cart-dock__value" data-testid="shop-cart-summary">
          {itemCount} · {subtotal}
        </span>
      </div>
      <Button
        type="button"
        variant="solid"
        tone="primary"
        size="md"
        shape="auto"
        className="pc-cart-dock__action gap-2"
        data-testid="shop-review"
        disabled={disabled}
        onClick={onReview}
      >
        <ShoppingBag className="size-4 shrink-0" aria-hidden />
        {actionLabel}
      </Button>
    </div>
  );
}

export function SegmentedOption({
  pressed,
  onClick,
  children,
  testId,
  className,
}: {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  testId?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={pressed}
      data-testid={testId}
      className={cn("pc-segmented__item", pressed && "pc-segmented__item--active", className)}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function CheckoutPlaceButton({
  label,
  busyLabel,
  busy,
  disabled,
  onClick,
}: {
  label: string;
  busyLabel: string;
  busy: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);

  const button = (
    <Button
      type="button"
      variant="ghost"
      tone="primary"
      size="md"
      shape="auto"
      className="pc-checkout-place pc-checkout-place--text-arrow"
      data-testid="place-order"
      disabled={disabled || busy}
      onClick={onClick}
    >
      {busy ? <Loader2 className="pc-checkout-place__spinner size-4 shrink-0 animate-spin" aria-hidden /> : null}
      <span className="pc-checkout-place__label">{busy ? busyLabel : label}</span>
      {!busy ? (
        <ArrowRight className="pc-checkout-place__arrow size-5 shrink-0" strokeWidth={2.5} aria-hidden />
      ) : null}
    </Button>
  );

  /* Mobile: portal onto crystal — fixed inside the scroll main blocks touch scroll. */
  if (isDesktop || typeof document === "undefined") {
    return button;
  }
  const host =
    document.querySelector<HTMLElement>("[data-testid='personal-crystal-screen']") ?? document.body;
  return createPortal(button, host);
}

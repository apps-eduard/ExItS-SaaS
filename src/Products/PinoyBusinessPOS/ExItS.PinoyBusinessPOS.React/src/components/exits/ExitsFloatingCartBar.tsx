import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { CountBadge } from "@/components/exits/CountChip";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { useExitsDockMinimize } from "@/components/exits/mobile-nav/use-exits-dock-minimize";
import {
  FLOATING_CART_BAR_BOTTOM_CLEARANCE_PX,
  FLOATING_CART_BAR_CONTENT_CLEARANCE,
  FLOATING_CART_BAR_EXPANDED_HEIGHT_PX,
  FLOATING_CART_BAR_EXPANDED_INLINE_INSET_PX,
  FLOATING_CART_BAR_EXPANDED_RADIUS_PX,
  FLOATING_CART_BAR_SHRUNK_HEIGHT_PX,
} from "@/features/ui-standards/floating-cart-bar-global-default";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-floating-cart-bar.css";

export type ExitsFloatingCartBarProps = {
  itemCount: number;
  /** Merchandise subtotal (actual cart semantics). */
  total: number;
  itemLabel: string;
  actionLabel: string;
  onOpen: () => void;
  /** Hide while a cart sheet/dialog covers the floor. */
  hidden?: boolean;
  /**
   * Controlled minimize (Studio). When set, overrides scroll-driven state.
   * `false` = expanded · `true` = shrunk.
   */
  minimized?: boolean;
  /** Portal target — defaults to Personal crystal screen / body. */
  portalRoot?: Element | null;
  /** Disable portal (inline Studio preview). */
  inline?: boolean;
  className?: string;
  testId?: string;
};

function resolvePortalRoot(explicit?: Element | null): Element {
  if (explicit) return explicit;
  return (
    document.querySelector("[data-testid='personal-crystal-screen']") ??
    document.body
  );
}

/**
 * Floating Cart Bar — expanded Soft solid · shrunk Solid Primary Pill.
 * Scroll minimize reuses `useExitsDockMinimize` on PersonalShell primary scroll.
 */
export function ExitsFloatingCartBar({
  itemCount,
  total,
  itemLabel,
  actionLabel,
  onOpen,
  hidden = false,
  minimized: minimizedProp,
  portalRoot,
  inline = false,
  className,
  testId = "shop-floating-cart",
}: ExitsFloatingCartBarProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const scrollRef = useRef<HTMLElement | null>(null);
  const [scrollReady, setScrollReady] = useState(false);

  useLayoutEffect(() => {
    if (minimizedProp !== undefined) return;
    const el = document.querySelector<HTMLElement>(
      '[data-primary-scroll="true"], [data-testid="personal-shell-scroll"]',
    );
    scrollRef.current = el;
    setScrollReady(Boolean(el));
  }, [minimizedProp, itemCount]);

  const scrollMinimized = useExitsDockMinimize(scrollRef, {
    enabled: minimizedProp === undefined && scrollReady && itemCount > 0 && !hidden,
    expandKey: String(itemCount),
  });
  const minimized = minimizedProp ?? scrollMinimized;

  if (itemCount <= 0 || hidden) {
    return null;
  }

  const bar = (
    <div
      className={cn("exits-floating-cart-bar-host", className)}
      data-inline={inline ? "true" : "false"}
      style={
        {
          ["--exits-floating-cart-bottom" as string]: `${FLOATING_CART_BAR_BOTTOM_CLEARANCE_PX}px`,
          ["--exits-floating-cart-inline-inset" as string]: `${FLOATING_CART_BAR_EXPANDED_INLINE_INSET_PX}px`,
          ["--exits-floating-cart-expanded-h" as string]: `${FLOATING_CART_BAR_EXPANDED_HEIGHT_PX}px`,
          ["--exits-floating-cart-shrunk-h" as string]: `${FLOATING_CART_BAR_SHRUNK_HEIGHT_PX}px`,
          ["--exits-floating-cart-soft-radius" as string]: `${FLOATING_CART_BAR_EXPANDED_RADIUS_PX}px`,
          ["--exits-floating-cart-clearance" as string]: FLOATING_CART_BAR_CONTENT_CLEARANCE,
        } as CSSProperties
      }
      data-testid={`${testId}-host`}
    >
      <motion.button
        type="button"
        layout={!reduceMotion}
        transition={reduceMotion ? { duration: 0 } : exitsTween.dock}
        className="exits-floating-cart-bar"
        data-minimized={minimized ? "true" : "false"}
        data-testid={testId}
        aria-label={actionLabel}
        onClick={onOpen}
      >
        <span className="exits-floating-cart-bar__lead">
          <span className="exits-floating-cart-bar__icon-wrap" aria-hidden>
            <ShoppingCart
              className={minimized ? "size-4" : "size-5"}
              strokeWidth={2.25}
            />
            {minimized ? (
              <CountBadge
                count={itemCount}
                size="sm"
                overlay
                hideZero
              />
            ) : null}
          </span>
          <span className="exits-floating-cart-bar__copy">
            {!minimized ? (
              <span className="exits-floating-cart-bar__count">{itemLabel}</span>
            ) : null}
            <MoneyDisplay
              amount={total}
              className="exits-floating-cart-bar__total"
            />
          </span>
        </span>
        <span className="exits-floating-cart-bar__action">
          {!minimized ? (
            <span className="exits-floating-cart-bar__action-label">{actionLabel}</span>
          ) : null}
          <ArrowRight
            className="exits-floating-cart-bar__action-arrow size-5"
            strokeWidth={2.5}
            aria-hidden
          />
        </span>
      </motion.button>
    </div>
  );

  if (inline) return bar;
  return createPortal(bar, resolvePortalRoot(portalRoot));
}

/** Fixed scroll-end spacer — expanded bar height (no jump when shrunk). */
export function ExitsFloatingCartClearance({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn("exits-floating-cart-clearance", className)}
      style={
        {
          ["--exits-floating-cart-clearance" as string]: FLOATING_CART_BAR_CONTENT_CLEARANCE,
        } as CSSProperties
      }
      aria-hidden
      data-testid="shop-floating-cart-clearance"
    />
  );
}

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TAB_OVERFLOW_ACTIVE_EDGE_PAD_PX,
} from "@/features/ui-standards/tab-overflow-global-default";
import "@/components/exits/exits-tab-overflow.css";

const ACTIVE_TAB_SELECTOR = [
  '[data-slot="tabs-trigger"][data-state="active"]',
  '[data-slot="filter-tab"][data-state="active"]',
  '[data-slot="segmented-tab"][aria-checked="true"]',
  '[role="tab"][aria-selected="true"]',
  '[role="radio"][aria-checked="true"]',
].join(", ");

const PEER_TAB_SELECTOR = [
  '[data-slot="tabs-trigger"]',
  '[data-slot="filter-tab"]',
  '[data-slot="segmented-tab"]',
  '[role="tab"]',
  '[role="radio"]',
].join(", ");

export type ExitsTabOverflowApi = {
  viewportRef: React.RefCallback<HTMLElement | null>;
  viewportClassName: string;
  canStart: boolean;
  canEnd: boolean;
};

export type ExitsTabOverflowProps = {
  children: (api: ExitsTabOverflowApi) => React.ReactNode;
  className?: string;
  /** When false, chevrons are never shown (still scrolls). Default true. */
  chevrons?: boolean;
  /**
   * Auto-scroll the active tab into view on mount, selection, resize, and
   * label/count mutations. Default true.
   */
  activeScroll?: boolean;
  testId?: string;
};

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resolveScrollBehavior(behavior: ScrollBehavior): ScrollBehavior {
  if (behavior === "smooth" && prefersReducedMotion()) return "auto";
  return behavior;
}

/**
 * Shared horizontal overflow chrome for Tabs · Filter Tabs · Segmented (fit).
 * Auto left/right chevrons only when more content exists in that direction.
 * Render-prop attaches `viewportRef` to the actual scrollport.
 */
export function ExitsTabOverflow({
  children,
  className,
  chevrons = true,
  activeScroll = true,
  testId = "exits-tab-overflow",
}: ExitsTabOverflowProps) {
  const viewportRef = React.useRef<HTMLElement | null>(null);
  const [canStart, setCanStart] = React.useState(false);
  const [canEnd, setCanEnd] = React.useState(false);
  const [overflowing, setOverflowing] = React.useState(false);

  const update = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    setOverflowing(max > 2);
    setCanStart(left > 2);
    setCanEnd(left < max - 2);
  }, []);

  const ensureActiveVisible = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      if (!activeScroll) return;
      const el = viewportRef.current;
      if (!el) return;
      scrollExitsTabIntoView(el, behavior);
      update();
    },
    [activeScroll, update],
  );

  const setViewportRef = React.useCallback(
    (node: HTMLElement | null) => {
      viewportRef.current = node;
      if (node) {
        update();
        // Initial mount — snap without animation.
        if (activeScroll) {
          scrollExitsTabIntoView(node, "auto");
          update();
        }
      }
    },
    [update, activeScroll],
  );

  React.useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    update();
    if (activeScroll) {
      scrollExitsTabIntoView(el, "auto");
      update();
    }

    const onScroll = () => update();
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      update();
      // Keep the active tab fully visible after viewport / label reflow.
      ensureActiveVisible(prefersReducedMotion() ? "auto" : "smooth");
    });
    ro.observe(el);

    const mo = new MutationObserver((records) => {
      update();
      if (!activeScroll) return;

      const selectionChanged = records.some(
        (r) =>
          r.type === "attributes" &&
          (r.attributeName === "data-state" ||
            r.attributeName === "aria-selected" ||
            r.attributeName === "aria-checked"),
      );
      const contentChanged = records.some(
        (r) => r.type === "childList" || r.type === "characterData",
      );

      if (!selectionChanged && !contentChanged) return;

      const behavior =
        selectionChanged && !prefersReducedMotion() ? "smooth" : "auto";
      // Defer one frame so layout (pill / counts) settles before measuring.
      requestAnimationFrame(() => ensureActiveVisible(behavior));
    });
    mo.observe(el, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["data-state", "aria-selected", "aria-checked"],
    });

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
    };
  }, [update, ensureActiveVisible, activeScroll, children]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = viewportRef.current;
    if (!el) return;
    const step = Math.max(120, Math.floor(el.clientWidth * 0.7));
    el.scrollBy({
      left: dir * step,
      behavior: resolveScrollBehavior("smooth"),
    });
  };

  const showChevronSlots = chevrons && overflowing;

  const api: ExitsTabOverflowApi = {
    viewportRef: setViewportRef,
    viewportClassName: "exits-tab-overflow__viewport",
    canStart,
    canEnd,
  };

  return (
    <div
      className={cn("exits-tab-overflow", className)}
      data-slot="exits-tab-overflow"
      data-testid={testId}
      data-overflowing={overflowing ? "true" : "false"}
      data-can-start={canStart ? "true" : "false"}
      data-can-end={canEnd ? "true" : "false"}
      data-active-scroll={activeScroll ? "true" : "false"}
    >
      {chevrons ? (
        <button
          type="button"
          className="exits-tab-overflow__chevron exits-tab-overflow__chevron--start"
          aria-label="Scroll tabs backward"
          data-visible={showChevronSlots && canStart ? "true" : "false"}
          data-reserved={showChevronSlots ? "true" : "false"}
          disabled={!canStart}
          onClick={() => scrollByDir(-1)}
          tabIndex={showChevronSlots && canStart ? 0 : -1}
          aria-hidden={!showChevronSlots}
        >
          <ChevronLeft aria-hidden className="size-4" strokeWidth={2.25} />
        </button>
      ) : null}
      <div className="exits-tab-overflow__frame">{children(api)}</div>
      {chevrons ? (
        <button
          type="button"
          className="exits-tab-overflow__chevron exits-tab-overflow__chevron--end"
          aria-label="Scroll tabs forward"
          data-visible={showChevronSlots && canEnd ? "true" : "false"}
          data-reserved={showChevronSlots ? "true" : "false"}
          disabled={!canEnd}
          onClick={() => scrollByDir(1)}
          tabIndex={showChevronSlots && canEnd ? 0 : -1}
          aria-hidden={!showChevronSlots}
        >
          <ChevronRight aria-hidden className="size-4" strokeWidth={2.25} />
        </button>
      ) : null}
    </div>
  );
}

/**
 * Scroll the active tab horizontally into the scrollport.
 * First → start · Last → end · Middle → fully visible.
 * Never triggers vertical scrolling. Honors reduced motion.
 */
export function scrollExitsTabIntoView(
  list: HTMLElement,
  behavior: ScrollBehavior = "smooth",
) {
  const active = list.querySelector<HTMLElement>(ACTIVE_TAB_SELECTOR);
  if (!active) return;

  const max = Math.max(0, list.scrollWidth - list.clientWidth);
  if (max <= 0) return;

  const peers = Array.from(
    list.querySelectorAll<HTMLElement>(PEER_TAB_SELECTOR),
  ).filter((el) => {
    // Prefer peers that are visible tab controls inside this scrollport.
    return list.contains(el) && el.getClientRects().length > 0;
  });
  // Deduplicate if multiple selectors match the same node.
  const uniquePeers = peers.filter(
    (el, i, arr) => arr.indexOf(el) === i,
  );
  const index = uniquePeers.indexOf(active);
  const isFirst = index <= 0;
  const isLast = index >= 0 && index === uniquePeers.length - 1;

  const resolved = resolveScrollBehavior(behavior);
  let next: number;

  if (isFirst) {
    next = 0;
  } else if (isLast) {
    next = max;
  } else {
    const listRect = list.getBoundingClientRect();
    const tabRect = active.getBoundingClientRect();
    const tabStart = tabRect.left - listRect.left + list.scrollLeft;
    const tabEnd = tabStart + tabRect.width;
    const pad = TAB_OVERFLOW_ACTIVE_EDGE_PAD_PX;
    const viewStart = list.scrollLeft;
    const viewEnd = viewStart + list.clientWidth;

    if (tabStart >= viewStart + pad && tabEnd <= viewEnd - pad) {
      return;
    }
    if (tabStart < viewStart + pad) {
      next = Math.max(0, tabStart - pad);
    } else {
      next = Math.min(max, tabEnd - list.clientWidth + pad);
    }
  }

  if (Math.abs(next - list.scrollLeft) <= 1) return;

  // Horizontal only — never pass `top` so the page does not scroll vertically.
  list.scrollTo({ left: next, behavior: resolved });
}

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  STICKY_TOOLBAR_GLOBAL_Z_INDEX,
  STICKY_TOOLBAR_OFFSET_VAR,
  STICKY_TOOLBAR_SCROLL_ROOT_ATTR,
  STICKY_TOOLBAR_TOPBAR_HEIGHT_VAR,
  STICKY_TOOLBAR_TOPBAR_TEST_ID,
} from "@/features/ui-standards/sticky-toolbar-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-sticky-toolbar.css";

export type ExitsStickyToolbarProps = {
  children: ReactNode;
  className?: string;
  /**
   * Explicit sticky top override (CSS length).
   * When omitted, offset is derived from the centralized TopBar height:
   * 0 when TopBar is outside the primary scrollport (PersonalShell default).
   */
  stickyTop?: string | number;
  /** Optional primary scroll root. Defaults to nearest `[data-primary-scroll]`. */
  scrollRootRef?: RefObject<HTMLElement | null>;
  "data-testid"?: string;
};

function findPrimaryScrollRoot(from: HTMLElement | null): HTMLElement | null {
  if (!from) return null;
  const nearest = from.closest(
    `[${STICKY_TOOLBAR_SCROLL_ROOT_ATTR}]`,
  ) as HTMLElement | null;
  if (nearest) return nearest;
  return document.querySelector(
    `[${STICKY_TOOLBAR_SCROLL_ROOT_ATTR}="true"], [${STICKY_TOOLBAR_SCROLL_ROOT_ATTR}]`,
  ) as HTMLElement | null;
}

function resolveStickyOffsetPx(
  scrollRoot: HTMLElement | null,
): { offsetPx: number; topbarHeightPx: number } {
  const topbar = document.querySelector(
    `[data-testid="${STICKY_TOOLBAR_TOPBAR_TEST_ID}"]`,
  ) as HTMLElement | null;
  const topbarHeightPx = topbar
    ? Math.round(topbar.getBoundingClientRect().height)
    : 0;
  if (!scrollRoot || !topbar) {
    return { offsetPx: 0, topbarHeightPx };
  }
  /* TopBar inside the scrollport → stick below it; otherwise flex sibling → 0. */
  if (scrollRoot.contains(topbar)) {
    return { offsetPx: topbarHeightPx, topbarHeightPx };
  }
  return { offsetPx: 0, topbarHeightPx };
}

/**
 * Shared sticky toolbar band — silk at rest, solid when scrolled.
 * Reuses PersonalShell `[data-primary-scroll]` via IntersectionObserver
 * (no redundant scroll listener beside dock minimize).
 */
export function ExitsStickyToolbar({
  children,
  className,
  stickyTop,
  scrollRootRef,
  "data-testid": testId = "exits-sticky-toolbar",
}: ExitsStickyToolbarProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [offsetPx, setOffsetPx] = useState(0);

  useEffect(() => {
    const toolbar = toolbarRef.current;
    const sentinel = sentinelRef.current;
    if (!toolbar || !sentinel) return;

    const scrollRoot =
      scrollRootRef?.current ?? findPrimaryScrollRoot(toolbar);

    const applyOffset = () => {
      if (stickyTop != null) {
        const raw =
          typeof stickyTop === "number" ? `${stickyTop}px` : String(stickyTop);
        toolbar.style.setProperty(STICKY_TOOLBAR_OFFSET_VAR, raw);
        return;
      }
      const { offsetPx: nextOffset, topbarHeightPx } =
        resolveStickyOffsetPx(scrollRoot);
      setOffsetPx(nextOffset);
      toolbar.style.setProperty(
        STICKY_TOOLBAR_OFFSET_VAR,
        `${nextOffset}px`,
      );
      toolbar.style.setProperty(
        STICKY_TOOLBAR_TOPBAR_HEIGHT_VAR,
        `${topbarHeightPx}px`,
      );
      if (scrollRoot) {
        scrollRoot.style.setProperty(
          STICKY_TOOLBAR_TOPBAR_HEIGHT_VAR,
          `${topbarHeightPx}px`,
        );
      }
    };

    applyOffset();

    const topbar = document.querySelector(
      `[data-testid="${STICKY_TOOLBAR_TOPBAR_TEST_ID}"]`,
    );
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => applyOffset())
        : null;
    if (resizeObserver && topbar) resizeObserver.observe(topbar);

    /*
     * Scrolled state from sentinel visibility — observes the same primary
     * scroll root PersonalShell / dock minimize already use. No extra
     * continuous scroll subscription.
     */
    const observer = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!(entry?.isIntersecting ?? true));
      },
      {
        root: scrollRoot,
        threshold: 0,
        rootMargin: "0px",
      },
    );
    observer.observe(sentinel);

    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
    };
  }, [scrollRootRef, stickyTop]);

  const style = {
    [STICKY_TOOLBAR_OFFSET_VAR]:
      stickyTop != null
        ? typeof stickyTop === "number"
          ? `${stickyTop}px`
          : String(stickyTop)
        : `${offsetPx}px`,
    "--exits-sticky-toolbar-z": String(STICKY_TOOLBAR_GLOBAL_Z_INDEX),
  } as CSSProperties;

  return (
    <>
      <div
        ref={sentinelRef}
        className="exits-sticky-toolbar__sentinel"
        aria-hidden
        data-testid={`${testId}-sentinel`}
      />
      <div
        ref={toolbarRef}
        className={cn("exits-sticky-toolbar", className)}
        data-scrolled={scrolled ? "true" : "false"}
        data-testid={testId}
        style={style}
      >
        {children}
      </div>
    </>
  );
}

import { useEffect, useRef, type RefObject } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { consumerStorageKey, readConsumerItem, writeConsumerItem } from "@/storage/consumer-storage";

const SCROLL_KEY_PREFIX = consumerStorageKey("scroll");

function storageKey(pathname: string): string {
  return `${SCROLL_KEY_PREFIX}${pathname}`;
}

/**
 * Route-aware scroll restoration for the PersonalShell primary scroll container.
 * - PUSH/REPLACE → scroll to top
 * - POP (back/forward) → restore previous position for that pathname
 * - Search-only changes do not reset scroll
 */
export function PersonalScrollRestoration({
  scrollRef,
}: {
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const location = useLocation();
  const navType = useNavigationType();
  const prevPathRef = useRef(location.pathname);
  const prevSearchRef = useRef(location.search);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const prevPath = prevPathRef.current;
    const pathChanged = prevPath !== location.pathname;
    const searchChanged = prevSearchRef.current !== location.search;

    if (pathChanged) {
      // Persist outgoing page position before navigating away.
      try {
        writeConsumerItem("session", storageKey(prevPath), String(el.scrollTop));
      } catch {
        /* private mode / quota */
      }

      if (navType === "POP") {
        let restored = 0;
        try {
          const raw = readConsumerItem("session", storageKey(location.pathname));
          restored = raw ? Number.parseInt(raw, 10) || 0 : 0;
        } catch {
          restored = 0;
        }
        requestAnimationFrame(() => {
          el.scrollTop = restored;
        });
      } else {
        el.scrollTop = 0;
      }
    } else if (searchChanged) {
      // Query-only: keep scroll (filters, tabs via search).
    }

    prevPathRef.current = location.pathname;
    prevSearchRef.current = location.search;
  }, [location.pathname, location.search, navType, scrollRef]);

  // Persist while scrolling (throttled via rAF) for reliable back restore.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        try {
          writeConsumerItem("session", storageKey(location.pathname), String(el.scrollTop));
        } catch {
          /* ignore */
        }
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [location.pathname, scrollRef]);

  return null;
}

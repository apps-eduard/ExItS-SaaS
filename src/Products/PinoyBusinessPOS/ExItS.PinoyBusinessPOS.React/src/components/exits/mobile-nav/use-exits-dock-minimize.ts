import { useEffect, useState, type RefObject } from "react";
import { EXITS_DOCK_SCROLL_THRESHOLD_PX } from "@/lib/motion/exits-motion-presets";

/**
 * Scroll-responsive floating dock minimize — listens to PersonalShell primary scroll only.
 * ~24px cumulative directional movement + top restore; expands on destination change.
 */
export function useExitsDockMinimize(
  scrollRef: RefObject<HTMLElement | null> | undefined,
  options?: {
    thresholdPx?: number;
    /** Bump to force expanded (e.g. route / activeId change). */
    expandKey?: string | null;
    enabled?: boolean;
  },
) {
  const threshold = options?.thresholdPx ?? EXITS_DOCK_SCROLL_THRESHOLD_PX;
  const enabled = options?.enabled !== false;
  const expandKey = options?.expandKey ?? null;
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    setMinimized(false);
  }, [expandKey, enabled]);

  useEffect(() => {
    // When disabled (e.g. SideNav drawer open), freeze the current minimize state.
    if (!enabled) {
      return;
    }
    const el = scrollRef?.current;
    if (!el) return;

    let lastTop = el.scrollTop;
    let accrued = 0;
    let direction: -1 | 0 | 1 = 0;

    const onScroll = () => {
      const top = el.scrollTop;
      if (top <= 0) {
        setMinimized(false);
        lastTop = top;
        accrued = 0;
        direction = 0;
        return;
      }

      const delta = top - lastTop;
      lastTop = top;
      if (delta === 0) return;

      const nextDir: -1 | 1 = delta > 0 ? 1 : -1;
      if (direction !== nextDir) {
        direction = nextDir;
        accrued = 0;
      }
      accrued += Math.abs(delta);
      if (accrued < threshold) return;
      accrued = 0;
      setMinimized(nextDir === 1);
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [enabled, scrollRef, threshold]);

  return minimized;
}

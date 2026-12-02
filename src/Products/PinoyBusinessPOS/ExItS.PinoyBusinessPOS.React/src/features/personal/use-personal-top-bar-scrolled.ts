import { useEffect, useState } from "react";
import { PERSONAL_TOP_BAR_SCROLL_TOP_SENTINEL_TEST_ID } from "@/features/ui-standards/personal-top-bar-extension-global-default";

/**
 * Scroll-away-from-top state for the Personal Top Bar (`data-scrolled`).
 * Appearance stays silk-stationary (no solid/tint switch); attribute remains for
 * observers / tests. Uses IntersectionObserver on the shell scroll-top sentinel
 * against `[data-primary-scroll]` — no continuous scroll subscription.
 */
export function usePersonalTopBarScrolled(): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const scrollRoot = document.querySelector(
      '[data-primary-scroll="true"], [data-primary-scroll]',
    ) as HTMLElement | null;
    const sentinel = document.querySelector(
      `[data-testid="${PERSONAL_TOP_BAR_SCROLL_TOP_SENTINEL_TEST_ID}"]`,
    ) as HTMLElement | null;

    if (!scrollRoot || !sentinel) {
      setScrolled(false);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!(entry?.isIntersecting ?? true));
      },
      { root: scrollRoot, threshold: 0, rootMargin: "0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return scrolled;
}

import { useLayoutEffect, useRef, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import { motionTime } from "@/design-system";
import { usePrefersReducedMotion } from "@/lib/motion";

/**
 * A new page comes in with a short fade. Only strength changes: a transform here would move fixed bars inside the page.
 * The page is never drawn again and can be used at once.
 */
export function usePageArrival(main: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation();
  const calm = usePrefersReducedMotion();
  const before = useRef(pathname);

  useLayoutEffect(() => {
    if (before.current === pathname) return;
    before.current = pathname;
    if (calm || typeof main.current?.animate !== "function") return;
    main.current.animate([{ opacity: 0.25 }, { opacity: 1 }], {
      duration: motionTime.medium,
      easing: "ease-out",
    });
  }, [calm, main, pathname]);
}

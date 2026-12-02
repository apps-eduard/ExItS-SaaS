import { useLayoutEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";

/**
 * Portal Search + Filter into PersonalCommerceLayout slots hosted in the Top Bar
 * extension (sibling branch under PersonalShell — not an Outlet ancestor).
 */
function useCommerceSlot(kind: "search" | "filters"): HTMLElement | null {
  const location = useLocation();
  const [node, setNode] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    function read() {
      return document.querySelector<HTMLElement>(`[data-commerce-slot="${kind}"]`);
    }
    setNode(read());
    const frame = window.requestAnimationFrame(() => setNode(read()));
    return () => window.cancelAnimationFrame(frame);
  }, [kind, location.pathname]);

  return node;
}

export function PersonalCommerceChromePortals({
  search,
  filters,
}: {
  search?: ReactNode;
  filters?: ReactNode;
}) {
  const searchSlot = useCommerceSlot("search");
  const filtersSlot = useCommerceSlot("filters");

  return (
    <>
      {searchSlot && search ? createPortal(search, searchSlot) : null}
      {filtersSlot && filters ? createPortal(filters, filtersSlot) : null}
    </>
  );
}

import { useLayoutEffect, useRef, type RefObject } from "react";
import { motionCurve, motionTime } from "@/design-system";

/**
 * The mark of the current place lives inside the row it marks, so it keeps its place while groups open.
 * When the row changes, it travels from the old one. Rows carry `data-nav-row`, the mark `data-nav-mark`.
 */
export function useGlideMark(root: RefObject<HTMLElement | null>, row: string | null, calm: boolean) {
  const before = useRef<string | null>(null);

  useLayoutEffect(() => {
    const from = before.current;
    before.current = row;
    if (calm || !row || !from || from === row) return;
    const rows = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-nav-row]") ?? []);
    const old = rows.find((element) => element.dataset.navRow === from)?.getBoundingClientRect();
    const now = rows.find((element) => element.dataset.navRow === row);
    const mark = now?.querySelector<HTMLElement>("[data-nav-mark]");
    if (!old?.height || !now || typeof mark?.animate !== "function") return;
    const at = now.getBoundingClientRect();
    mark.animate(
      [
        { transform: `translate(${old.left - at.left}px, ${old.top - at.top}px)` },
        { transform: "none" },
      ],
      { duration: motionTime.long, easing: `cubic-bezier(${motionCurve.arrive.join(", ")})` },
    );
  }, [calm, root, row]);
}

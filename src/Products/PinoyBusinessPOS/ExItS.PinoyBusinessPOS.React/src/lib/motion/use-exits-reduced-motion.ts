import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * OS prefers-reduced-motion OR Design Studio / surface `data-reduced-motion="true"`.
 * Shared components should use this instead of importing Studio controls.
 */
export function useExitsReducedMotion(): boolean {
  const prefersReduce = useReducedMotion();
  const [attrReduce, setAttrReduce] = useState(false);

  useEffect(() => {
    const read = () => {
      setAttrReduce(
        document.documentElement.getAttribute("data-reduced-motion") === "true" ||
          !!document.querySelector('[data-reduced-motion="true"]'),
      );
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-reduced-motion"],
    });
    mo.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-reduced-motion"],
    });
    return () => mo.disconnect();
  }, []);

  return !!prefersReduce || attrReduce;
}

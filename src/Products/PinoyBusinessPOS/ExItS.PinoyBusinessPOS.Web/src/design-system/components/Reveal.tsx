import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { useCalm } from "../motion/calm";
import { calmExpandMove, expandMove } from "../motion/motion";

/** Opens and closes a part of the page in place. What is below moves with it and is never covered. */
export function Reveal({ show, children }: { show: boolean; children: ReactNode }) {
  const calm = useCalm();
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <m.div
          style={{ display: "grid" }}
          variants={calm ? calmExpandMove : expandMove}
          initial="closed"
          animate="open"
          exit="closed"
        >
          <div style={{ minWidth: 0, minHeight: 0, overflow: "hidden" }}>{children}</div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}

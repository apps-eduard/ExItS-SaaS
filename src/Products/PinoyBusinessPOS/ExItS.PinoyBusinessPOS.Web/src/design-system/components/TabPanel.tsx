import { animate, type AnimationPlaybackControls } from "motion/react";
import * as m from "motion/react-m";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useCalm } from "../motion/calm";
import { motionSpring, turnMove } from "../motion/motion";

/** The content of the open tab. It comes from the side its tab is on, and the height goes to the new one. */
export function TabPanel({
  tab,
  index,
  labelledBy,
  id,
  children,
}: {
  tab: string;
  index: number;
  labelledBy: string;
  id: string;
  children: ReactNode;
}) {
  const calm = useCalm();
  const frame = useRef<HTMLDivElement>(null);
  const last = useRef({ index, height: 0 });
  const side = Math.sign(index - last.current.index) as -1 | 0 | 1;

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node) return;
    const memory = last.current;
    const from = memory.height;
    const to = node.scrollHeight;
    const changed = memory.index !== index;
    memory.index = index;
    let move: AnimationPlaybackControls | null = null;
    if (changed && !calm && from > 0 && to > 0 && from !== to) {
      node.style.overflow = "clip";
      move = animate(from, to, {
        ...motionSpring.glide,
        onUpdate: (height) => {
          node.style.height = `${height}px`;
        },
        onComplete: () => {
          node.style.height = "";
          node.style.overflow = "";
        },
      });
    }
    return () => {
      memory.height = node.offsetHeight;
      move?.stop();
      node.style.height = "";
      node.style.overflow = "";
    };
  }, [index, calm]);

  return (
    <div ref={frame} role="tabpanel" id={id} aria-labelledby={labelledBy}>
      <m.div key={tab} {...turnMove(side, calm)}>
        {children}
      </m.div>
    </div>
  );
}

import type { Transition, Variants } from "motion/react";

/**
 * Motion tokens of the ExItS Business Design System (D-028 in ExItS-Design).
 * CSS reads the same values from motion.css. Milliseconds here, seconds where Motion needs them.
 */
export const motionTime = {
  press: 60,
  quick: 120,
  short: 160,
  medium: 200,
  long: 280,
  settle: 420,
} as const;

export const motionCurve = {
  arrive: [0.3, 0.9, 0.3, 1],
  travel: [0.2, 0, 0, 1],
  leave: [0.4, 0, 0.8, 0.6],
  release: [0.3, 1.7, 0.5, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export const motionLoop = { turn: 1000, breathe: 1600 } as const;

export const motionDistance = { nudge: 4, near: 8, step: 16 } as const;

/** Springs start from the current speed, so every movement can be interrupted and turned round. */
export const motionSpring = {
  snap: { type: "spring", visualDuration: motionTime.medium / 1000, bounce: 0 },
  glide: { type: "spring", visualDuration: motionTime.long / 1000, bounce: 0 },
} as const satisfies Record<string, Transition>;

const fade: Transition = { duration: motionTime.quick / 1000, ease: "linear" };

/** `expand`: details open where they belong. A grid row needs no measuring, so nothing is laid out twice. */
export const expandMove: Variants = {
  closed: { gridTemplateRows: "0fr", opacity: 0, transition: { gridTemplateRows: motionSpring.snap, opacity: fade } },
  open: { gridTemplateRows: "1fr", opacity: 1, transition: { gridTemplateRows: motionSpring.glide, opacity: fade } },
};

/** With reduced movement a short fade takes the place of the travel. */
export const calmExpandMove: Variants = {
  closed: { gridTemplateRows: "0fr", opacity: 0, transition: { duration: 0 } },
  open: { gridTemplateRows: "1fr", opacity: 1, transition: { gridTemplateRows: { duration: 0 }, opacity: fade } },
};

/** `turn`: a tab comes from the side it lives on. */
export function turnMove(side: -1 | 0 | 1, calm: boolean) {
  return {
    initial: { opacity: 0, x: calm ? 0 : side * motionDistance.step },
    animate: { opacity: 1, x: 0 },
    transition: { x: motionSpring.snap, opacity: fade },
  };
}

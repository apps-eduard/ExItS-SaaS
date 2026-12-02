"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { BUTTON_MOTION_RIPPLE_MS } from "@/components/shadcn/button-motion";

type RippleItem = {
  id: string;
  x: number;
  y: number;
  size: number;
};

type ButtonContainedRippleProps = {
  hostRef: React.RefObject<HTMLElement | null>;
  disabled?: boolean;
  color?: string;
  durationMs?: number;
};

/**
 * In-button ripple — clipped by the host `overflow: hidden` + radius.
 * Replaces Animate UI Click (body portal / position:fixed), which escaped the button.
 */
export function ButtonContainedRipple({
  hostRef,
  disabled = false,
  color = "color-mix(in srgb, currentColor 45%, transparent)",
  durationMs = BUTTON_MOTION_RIPPLE_MS,
}: ButtonContainedRippleProps) {
  const [items, setItems] = React.useState<RippleItem[]>([]);
  const nextId = React.useRef(0);
  const timers = React.useRef<Set<number>>(new Set());

  React.useEffect(() => {
    return () => {
      for (const t of timers.current) window.clearTimeout(t);
      timers.current.clear();
    };
  }, []);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host || disabled) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const rect = host.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      // Cover farthest corner from the tap so the wash fills the host.
      const size =
        Math.max(
          Math.hypot(x, y),
          Math.hypot(rect.width - x, y),
          Math.hypot(x, rect.height - y),
          Math.hypot(rect.width - x, rect.height - y),
        ) * 2;
      const id = String(nextId.current++);
      setItems((prev) => [...prev, { id, x, y, size }]);
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        setItems((prev) => prev.filter((it) => it.id !== id));
      }, durationMs + 80);
      timers.current.add(timer);
    };

    host.addEventListener("pointerdown", onPointerDown);
    return () => host.removeEventListener("pointerdown", onPointerDown);
  }, [disabled, durationMs, hostRef]);

  return (
    <span className="exits-button__ripple-layer" aria-hidden>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.span
            key={item.id}
            className="exits-button__ripple"
            initial={{ opacity: 0.45, scale: 0 }}
            animate={{ opacity: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: durationMs / 1000,
              ease: [0.215, 0.61, 0.355, 1],
            }}
            style={{
              left: item.x - item.size / 2,
              top: item.y - item.size / 2,
              width: item.size,
              height: item.size,
              background: color,
            }}
          />
        ))}
      </AnimatePresence>
    </span>
  );
}

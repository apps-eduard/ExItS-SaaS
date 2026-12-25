import { animate, useMotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useEffect } from "react";
import { motionLoop, motionSpring, useCalm } from "@/design-system";

export type AuthSealState = {
  /** How many of the fields hold something, from 0 to 1. Never how much was typed. */
  progress: number;
  phase: "ready" | "busy" | "done" | "offline";
};

const SEGMENTS = 8;

function point(radius: number, degrees: number): string {
  const angle = (degrees * Math.PI) / 180;
  return `${(200 + radius * Math.cos(angle)).toFixed(2)} ${(200 + radius * Math.sin(angle)).toFixed(2)}`;
}

function segmentPath(index: number): string {
  const from = index * (360 / SEGMENTS) - 90;
  const to = from + 360 / SEGMENTS;
  const [inner, outer] = [74, 122];
  return `M${point(outer, from + 5.5)}A${outer} ${outer} 0 0 1 ${point(outer, to - 5.5)}L${point(inner, to - 9)}A${inner} ${inner} 0 0 0 ${point(inner, from + 9)}Z`;
}

const PATHS = Array.from({ length: SEGMENTS }, (_, index) => segmentPath(index));

/**
 * The brand ring as a dial that follows the sign-in: it turns as fields are filled, runs while the server answers,
 * falls back when it says no, and closes on a yes. Decoration to a screen reader; the messages carry the words.
 */
export function AuthSeal({ progress, phase }: AuthSealState) {
  const calm = useCalm();
  const turn = useMotionValue(0);
  const lit = phase === "done" ? SEGMENTS : Math.round(progress * (SEGMENTS - 2));

  useEffect(() => {
    const rest = progress * 90;
    if (calm) {
      turn.set(rest);
      return;
    }
    if (phase === "busy") {
      const from = turn.get();
      const run = animate(turn, [from, from + 360], {
        duration: (motionLoop.breathe * 2) / 1000,
        ease: "linear",
        repeat: Infinity,
      });
      return () => run.stop();
    }
    // Carry on to the next place of rest in the same direction, however far the dial had run.
    const now = turn.get();
    const target = now > 90 ? Math.ceil((now - rest) / 360) * 360 + rest : rest;
    const settle = animate(turn, target, {
      ...motionSpring.glide,
      onComplete: () => turn.set(rest),
    });
    return () => settle.stop();
  }, [calm, phase, progress, turn]);

  return (
    <svg className="auth-seal" data-phase={phase} viewBox="0 0 400 400" aria-hidden focusable="false">
      <m.g style={{ rotate: turn }}>
        <circle className="auth-seal-ring" cx="200" cy="200" r="174" pathLength="100" />
      </m.g>
      {PATHS.map((path, index) => (
        <path
          key={path}
          d={path}
          className="auth-seal-part"
          data-lit={index < lit || undefined}
          style={{ animationDelay: `${(index * motionLoop.breathe) / SEGMENTS}ms` }}
        />
      ))}
      <circle className="auth-seal-core" cx="200" cy="200" r="26" />
    </svg>
  );
}

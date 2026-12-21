import { describe, expect, it } from "vitest";
import {
  EXITS_MOTION_CSS_VARS,
  EXITS_MOTION_MS,
  EXITS_MOTION_S,
  exitsCssTransition,
  exitsMenuExitTransition,
  exitsMenuTransition,
  exitsReducedMotionTween,
  exitsSpring,
  exitsTween,
} from "@/lib/motion/exits-motion-presets";

describe("exits motion presets", () => {
  it("locks the Fast / Normal / Expressive duration ladder", () => {
    expect(EXITS_MOTION_MS).toEqual({ fast: 120, normal: 180, expressive: 280 });
    expect(EXITS_MOTION_S.fast).toBeCloseTo(0.12);
    expect(EXITS_MOTION_S.normal).toBeCloseTo(0.18);
    expect(EXITS_MOTION_S.expressive).toBeCloseTo(0.28);
  });

  it("exposes restrained spring and tween presets", () => {
    expect(exitsTween.fast.duration).toBe(EXITS_MOTION_S.fast);
    expect(exitsTween.nav.duration).toBeCloseTo(0.22);
    expect(exitsSpring.soft.type).toBe("spring");
    expect(exitsSpring.soft.stiffness).toBeGreaterThan(100);
    expect(exitsSpring.soft.damping).toBeGreaterThan(20);
  });

  it("centralizes CSS transition snippets and reduced-motion tween", () => {
    expect(exitsCssTransition.control).toContain("180ms");
    expect(exitsCssTransition.thumb).toContain("transform");
    expect(EXITS_MOTION_CSS_VARS.expressive).toContain("expressive");
    expect(exitsReducedMotionTween.duration).toBeLessThan(0.02);
  });

  it("exposes menu transitions for Animate UI Select / DropdownMenu", () => {
    expect(exitsMenuTransition.duration).toBe(EXITS_MOTION_S.normal);
    expect(exitsMenuExitTransition.duration).toBe(exitsTween.exit.duration);
  });
});

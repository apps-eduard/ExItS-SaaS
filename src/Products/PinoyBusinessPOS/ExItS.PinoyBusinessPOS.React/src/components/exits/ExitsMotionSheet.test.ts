import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EXITS_MOTION_SHEET_DISMISS_PX,
  EXITS_MOTION_SHEET_DISMISS_VELOCITY,
  exitsMotionSheetSpring,
} from "@/components/exits/ExitsMotionSheet";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("ExitsMotionSheet", () => {
  const src = read("components/exits/ExitsMotionSheet.tsx");
  const css = read("components/exits/exits-motion-sheet.css");
  const drawer = read("features/shadcn-standards/design-studio/AppearanceDrawer.tsx");
  const studio = read("features/shadcn-standards/design-studio/StudioMotionSheetSection.tsx");

  it("uses Motion React public APIs (no Motion+)", () => {
    expect(src).toContain('from "motion/react"');
    expect(src).toContain("useDragControls");
    expect(src).toContain("AnimatePresence");
    expect(src).toContain("useReducedMotion");
    expect(src).toContain("Dialog as DialogPrimitive");
    expect(src).not.toContain("motion-plus");
    expect(src).not.toContain("@motionone");
  });

  it("locks dismiss thresholds and spring reference", () => {
    expect(EXITS_MOTION_SHEET_DISMISS_PX).toBe(120);
    expect(EXITS_MOTION_SHEET_DISMISS_VELOCITY).toBe(700);
    expect(exitsMotionSheetSpring.stiffness).toBe(360);
    expect(exitsMotionSheetSpring.damping).toBe(34);
    expect(exitsMotionSheetSpring.mass).toBe(0.9);
  });

  it("mobile geometry: 90dvh max, 24px top radius, 32x4 handle", () => {
    expect(src).toContain('maxHeight = "90dvh"');
    expect(css).toContain("border-radius: 1.5rem 1.5rem 0 0");
    expect(css).toContain("width: 32px");
    expect(css).toContain("height: 4px");
    expect(css).toContain("safe-area-inset-bottom");
  });

  it("Appearance Preferences and Studio mount the same shared sheet", () => {
    expect(drawer).toContain("ExitsMotionSheet");
    expect(drawer).toContain('title="Appearance Preferences"');
    expect(studio).toContain("ExitsMotionSheet");
    expect(studio).toContain("AppearancePrimaryColorSelector");
    expect(studio).toContain('data-testid="studio-motion-sheet"');
  });
});

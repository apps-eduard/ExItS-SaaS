import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";
import {
  SORT_TOGGLE_GLOBAL_DEFAULT_COMMAND,
  SORT_TOGGLE_GLOBAL_ICON_SIZE,
  SORT_TOGGLE_GLOBAL_ICON_TRANSITION_MS,
  SORT_TOGGLE_GLOBAL_SHAPE,
  SORT_TOGGLE_GLOBAL_SIZE,
  SORT_TOGGLE_GLOBAL_TONE,
  SORT_TOGGLE_GLOBAL_VARIANT,
} from "@/features/ui-standards/sort-toggle-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("sort-toggle-global-default", () => {
  it("locks circular 40px Button Foundation + 18px icon + 180ms motion", () => {
    expect(SORT_TOGGLE_GLOBAL_DEFAULT_COMMAND).toBe("ext sort-toggle icon-circular normal");
    expect(SORT_TOGGLE_GLOBAL_SIZE).toBe("icon");
    expect(SORT_TOGGLE_GLOBAL_SHAPE).toBe("pill");
    expect(SORT_TOGGLE_GLOBAL_VARIANT).toBe("outline");
    expect(SORT_TOGGLE_GLOBAL_TONE).toBe("neutral");
    expect(SORT_TOGGLE_GLOBAL_ICON_SIZE).toBe("1.125rem");
    expect(SORT_TOGGLE_GLOBAL_ICON_TRANSITION_MS).toBe(EXITS_MOTION_MS.normal);
    expect(SORT_TOGGLE_GLOBAL_ICON_TRANSITION_MS).toBe(180);
  });

  it("is the ExitsSortToggle component default", () => {
    const component = read("components/exits/ExitsSortToggle.tsx");
    expect(component).toContain("SORT_TOGGLE_GLOBAL_SIZE");
    expect(component).toContain("SORT_TOGGLE_GLOBAL_SHAPE");
    expect(component).toContain("exitsTween.normal");
    expect(component).toContain("AnimatePresence");
    expect(component).toContain("ArrowDownAZ");
    expect(component).toContain("ArrowDownZA");
    expect(component).toContain("ExitsTooltip");
  });
});

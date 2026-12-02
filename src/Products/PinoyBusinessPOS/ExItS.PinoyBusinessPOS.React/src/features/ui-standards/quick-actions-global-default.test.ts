import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT,
  QUICK_ACTIONS_DEFAULT_SIZE,
  QUICK_ACTIONS_DEFAULT_STROKE,
  QUICK_ACTIONS_FIT_ALIGN,
  QUICK_ACTIONS_GLOBAL_ALIGNMENT,
  QUICK_ACTIONS_GLOBAL_BADGE_BG,
  QUICK_ACTIONS_GLOBAL_DEFAULT_COMMAND,
  QUICK_ACTIONS_GLOBAL_PRESS_SCALE,
  QUICK_ACTIONS_GLOBAL_ROW_GAP,
  QUICK_ACTIONS_GLOBAL_TREATMENT,
  QUICK_ACTIONS_OVERFLOW_ALIGN,
  QUICK_ACTIONS_METRIC_RANGES,
  QUICK_ACTIONS_SIZE_TOKENS,
  quickActionsMetricsFromSize,
  resolveQuickActionsMetrics,
} from "@/features/ui-standards/quick-actions-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("quick-actions-global-default", () => {
  it("locks Vibrant Solid · MD default · stroke 1.8 · label 500", () => {
    expect(QUICK_ACTIONS_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext quick-actions vibrant-solid global-default",
    );
    expect(QUICK_ACTIONS_GLOBAL_TREATMENT).toBe("vibrant-solid");
    expect(QUICK_ACTIONS_DEFAULT_SIZE).toBe("md");
    expect(QUICK_ACTIONS_SIZE_TOKENS.md).toEqual({
      containerPx: 54,
      iconPx: 28,
      softRadiusPx: 14,
      labelPx: 12,
      countBadgePx: 20,
      labelGapPx: 8,
    });
    expect(QUICK_ACTIONS_SIZE_TOKENS.sm.containerPx).toBe(44);
    expect(QUICK_ACTIONS_SIZE_TOKENS.xl.containerPx).toBe(76);
    expect(QUICK_ACTIONS_DEFAULT_STROKE).toBe(1.8);
    expect(QUICK_ACTIONS_DEFAULT_LABEL_WEIGHT).toBe(500);
    expect(QUICK_ACTIONS_GLOBAL_PRESS_SCALE).toBe(0.96);
    expect(QUICK_ACTIONS_GLOBAL_ROW_GAP).toBe("1rem");
    expect(QUICK_ACTIONS_GLOBAL_ALIGNMENT).toBe("center-compact");
    expect(QUICK_ACTIONS_FIT_ALIGN).toBe("center");
    expect(QUICK_ACTIONS_OVERFLOW_ALIGN).toBe("start");
  });

  it("keeps container and icon independent in metrics resolve", () => {
    const base = quickActionsMetricsFromSize("md");
    expect(base.containerPx).toBe(54);
    expect(base.iconPx).toBe(28);
    const custom = resolveQuickActionsMetrics("md", {
      iconPx: 40,
      containerPx: 54,
    });
    expect(custom.iconPx).toBe(40);
    expect(custom.containerPx).toBe(54);
    expect(QUICK_ACTIONS_METRIC_RANGES.containerPx).toEqual({
      min: 40,
      max: 96,
      default: 54,
    });
    expect(QUICK_ACTIONS_METRIC_RANGES.iconPx.min).toBe(16);
  });

  it("wires shared metrics API + advanced Studio playground", () => {
    const component = read("components/exits/ExitsQuickActions.tsx");
    const css = read("components/exits/exits-quick-actions.css");
    const studio = read(
      "features/shadcn-standards/design-studio/StudioQuickActionsPlayground.tsx",
    );
    expect(component).toContain("metrics");
    expect(component).toContain("resolveQuickActionsMetrics");
    expect(component).toContain("CountBadge");
    expect(component).toContain("sizePx");
    expect(component).toContain("data-overflowing");
    expect(css).toContain("var(--exs-ct-indigo-vibrant-solid-bg");
    expect(css).toContain("--exits-qa-container");
    expect(css).toContain("--exits-qa-badge-ring");
    expect(css).toContain('data-overflowing="true"');
    expect(css).toContain("overflow: visible");
    // Opaque count paints live on CountBadge foundation (not glass washes on QA CSS).
    expect(QUICK_ACTIONS_GLOBAL_BADGE_BG.length).toBeGreaterThan(0);
    expect(studio).toContain("studio-qa-container");
    expect(studio).toContain("studio-qa-icon");
    expect(studio).toContain("Reset to Global Defaults");
    expect(studio).toContain("Copy Configuration");
    expect(studio).toContain("metrics={metrics}");
  });
});

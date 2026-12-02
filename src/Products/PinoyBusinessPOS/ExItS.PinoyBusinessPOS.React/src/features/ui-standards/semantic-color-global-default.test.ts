import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  EXITS_2030_SEMANTIC_BASE,
  EXITS_2030_SEMANTIC_BASE_DARK,
} from "@/lib/design-system/exits-2030-color-palette";
import {
  SEMANTIC_COLOR_ACCENT_DARK,
  SEMANTIC_COLOR_ACCENT_LIGHT,
  SEMANTIC_COLOR_CSS_VARS,
  SEMANTIC_COLOR_GLOBAL_DEFAULT_COMMAND,
  SEMANTIC_COLOR_ROLES,
  SEMANTIC_COLOR_TONES,
} from "@/features/ui-standards/semantic-color-global-default";

const css = readFileSync(
  resolve(__dirname, "../../styles/exits-2030-design-system.css"),
  "utf8",
);

describe("semantic color global default (LOCKED)", () => {
  it("locks Apple accent palette light + dark", () => {
    expect(SEMANTIC_COLOR_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext semantic-color apple roles global-default",
    );
    expect(SEMANTIC_COLOR_ACCENT_LIGHT).toEqual(EXITS_2030_SEMANTIC_BASE);
    expect(SEMANTIC_COLOR_ACCENT_DARK).toEqual(EXITS_2030_SEMANTIC_BASE_DARK);
    expect(EXITS_2030_SEMANTIC_BASE).toEqual({
      success: "#34C759",
      danger: "#FF383C",
      warning: "#FF8D28",
      info: "#00C0E8",
      neutral: "#8E8E93",
    });
    expect(EXITS_2030_SEMANTIC_BASE_DARK).toEqual({
      success: "#30D158",
      danger: "#FF4245",
      warning: "#FF9230",
      info: "#3CD3FE",
      neutral: "#8E8E93",
    });
  });

  it("exposes Accent · Solid · Soft · Foreground · Border roles for every tone", () => {
    expect(SEMANTIC_COLOR_ROLES).toEqual([
      "accent",
      "solid",
      "soft",
      "foreground",
      "border",
    ]);
    for (const tone of SEMANTIC_COLOR_TONES) {
      expect(css.toLowerCase()).toContain(
        `${SEMANTIC_COLOR_CSS_VARS.accent(tone)}:`.toLowerCase(),
      );
      expect(css).toContain(`${SEMANTIC_COLOR_CSS_VARS.solid(tone)}:`);
      expect(css).toContain(`${SEMANTIC_COLOR_CSS_VARS.soft(tone)}:`);
      expect(css).toContain(`${SEMANTIC_COLOR_CSS_VARS.foreground(tone)}:`);
      expect(css).toContain(`${SEMANTIC_COLOR_CSS_VARS.border(tone)}:`);
    }
  });

  it("keeps Accent distinct from light-mode Foreground ink", () => {
    expect(EXITS_2030_SEMANTIC_BASE.success.toLowerCase()).not.toBe("#24813c");
    expect(EXITS_2030_SEMANTIC_BASE.danger.toLowerCase()).not.toBe("#cc2e32");
    expect(css.toLowerCase()).toContain("--exs-success-accent: #34c759");
    expect(css.toLowerCase()).toContain("--exs-success: #24813c");
  });
});

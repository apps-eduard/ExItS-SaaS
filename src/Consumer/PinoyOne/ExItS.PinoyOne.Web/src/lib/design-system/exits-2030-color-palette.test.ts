import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { contrastRatio } from "@/lib/design-system/exits-semantic-tones";
import {
  EXITS_2030_PRIMARY_BASE,
  EXITS_2030_PRIMARY_DEFAULT,
  EXITS_2030_PRIMARY_INK,
  EXITS_2030_PRIMARY_KEYS,
  EXITS_2030_PRIMARY_ON_SOLID,
  EXITS_2030_PRIMARY_SOFT,
  EXITS_2030_PRIMARY_SOLID,
  EXITS_2030_SEMANTIC_BASE,
  EXITS_2030_SEMANTIC_BASE_DARK,
  EXITS_2030_SEMANTIC_INK,
  EXITS_2030_SEMANTIC_ON_SOLID,
  EXITS_2030_SEMANTIC_SOFT,
  EXITS_2030_SEMANTIC_SOLID,
  EXITS_2030_TREATMENT_FOREGROUND,
} from "@/lib/design-system/exits-2030-color-palette";

const css = readFileSync(
  resolve(__dirname, "../../styles/exits-2030-design-system.css"),
  "utf8",
);

describe("ExItS 2030 foreground + solid-action palette (LOCKED)", () => {
  it("locks Teal default and exact approved accents", () => {
    expect(EXITS_2030_PRIMARY_DEFAULT).toBe("teal");
    expect(EXITS_2030_PRIMARY_BASE.teal.light).toBe("#00C8B3");
    expect(EXITS_2030_PRIMARY_BASE.blue.light).toBe("#0088FF");
    expect(EXITS_2030_PRIMARY_SOLID.blue.light).toBe("#1E6EF4");
    expect(EXITS_2030_SEMANTIC_BASE.info).toBe("#00C0E8");
    expect(EXITS_2030_SEMANTIC_BASE.info).not.toBe(
      EXITS_2030_PRIMARY_BASE.blue.light,
    );
  });

  it("prefers white on solid / raised / gradient / vibrant", () => {
    expect(EXITS_2030_TREATMENT_FOREGROUND.solid).toBe("on-solid");
    expect(EXITS_2030_TREATMENT_FOREGROUND.gradient).toBe("on-solid");
    expect(EXITS_2030_TREATMENT_FOREGROUND.soft).toBe("ink");
    expect(EXITS_2030_TREATMENT_FOREGROUND.disabled).toBe("muted");
    for (const key of EXITS_2030_PRIMARY_KEYS) {
      expect(EXITS_2030_PRIMARY_ON_SOLID[key].light).toBe("#FFFFFF");
      expect(EXITS_2030_PRIMARY_ON_SOLID[key].dark).toBe("#FFFFFF");
    }
  });

  it("ships accent + solid-action tokens in CSS", () => {
    expect(css.toLowerCase()).toContain("--exs-primary: #00c8b3");
    expect(css.toLowerCase()).toContain("--exs-primary-solid: #048578");
    expect(css.toLowerCase()).toContain("--exs-primary-foreground: #ffffff");
    expect(css.toLowerCase()).toContain("--exs-primary-solid: #1e6ef4");
    expect(css.toLowerCase()).toContain("--exs-info-accent: #00c0e8");
    expect(css.toLowerCase()).toContain("--exs-info-solid: #007a96");
    expect(css.toLowerCase()).toContain("--exs-info-accent: #3cd3fe");
    expect(css.toLowerCase()).toContain("--exs-success-accent: #34c759");
    expect(css.toLowerCase()).toContain("--exs-danger-accent: #ff4245");
    expect(css.toLowerCase()).toContain("--exs-warning-accent: #ff9230");
    expect(css.toLowerCase()).toContain("--exs-success-solid-foreground: #ffffff");
  });

  it("locks approved Apple semantic accents light + dark", () => {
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

  it("keeps Info cyan distinct from Primary Blue with AA solid", () => {
    expect(EXITS_2030_SEMANTIC_BASE.info).toBe("#00C0E8");
    expect(EXITS_2030_SEMANTIC_BASE_DARK.info).toBe("#3CD3FE");
    expect(EXITS_2030_SEMANTIC_SOLID.light.info).toBe("#007A96");
    expect(EXITS_2030_SEMANTIC_SOLID.dark.info).toBe("#007A96");
    expect(EXITS_2030_SEMANTIC_INK.light.info).toBe("#007894");
    expect(EXITS_2030_SEMANTIC_SOFT.light.info).toBe("#E6F9FC");
    expect(contrastRatio("#FFFFFF", "#007A96")).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(
        EXITS_2030_SEMANTIC_INK.light.info,
        EXITS_2030_SEMANTIC_SOFT.light.info,
      ),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(
        EXITS_2030_SEMANTIC_INK.dark.info,
        EXITS_2030_SEMANTIC_SOFT.dark.info,
      ),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it("meets WCAG AA for solid-action + white and soft ink", () => {
    for (const key of EXITS_2030_PRIMARY_KEYS) {
      for (const mode of ["light", "dark"] as const) {
        const solid = EXITS_2030_PRIMARY_SOLID[key][mode];
        const onSolid = EXITS_2030_PRIMARY_ON_SOLID[key][mode];
        const ink = EXITS_2030_PRIMARY_INK[key][mode];
        const soft = EXITS_2030_PRIMARY_SOFT[key][mode];
        expect(
          contrastRatio(onSolid, solid),
          `${key} ${mode} solid`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(ink, soft),
          `${key} ${mode} soft`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("meets WCAG AA for semantic solid-action + white and soft ink", () => {
    for (const tone of Object.keys(EXITS_2030_SEMANTIC_SOLID.light) as Array<
      keyof typeof EXITS_2030_SEMANTIC_SOLID.light
    >) {
      for (const mode of ["light", "dark"] as const) {
        const solid = EXITS_2030_SEMANTIC_SOLID[mode][tone];
        const onSolid = EXITS_2030_SEMANTIC_ON_SOLID[mode][tone];
        const ink = EXITS_2030_SEMANTIC_INK[mode][tone];
        const soft = EXITS_2030_SEMANTIC_SOFT[mode][tone];
        expect(
          contrastRatio(onSolid, solid),
          `${tone} ${mode} solid`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(ink, soft),
          `${tone} ${mode} soft`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps approved accent distinct from darkened blue solid-action", () => {
    expect(EXITS_2030_PRIMARY_BASE.blue.light).toBe("#0088FF");
    expect(EXITS_2030_PRIMARY_SOLID.blue.light).toBe("#1E6EF4");
    expect(EXITS_2030_PRIMARY_BASE.blue.light).not.toBe(
      EXITS_2030_PRIMARY_SOLID.blue.light,
    );
  });
});

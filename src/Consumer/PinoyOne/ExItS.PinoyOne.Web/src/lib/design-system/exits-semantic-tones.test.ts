import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  contrastRatio,
  EXITS_SEMANTIC_TONE_META,
  EXITS_SEMANTIC_TONES,
} from "@/lib/design-system/exits-semantic-tones";

const css = readFileSync(
  resolve(
    __dirname,
    "../../styles/exits-2030-design-system.css",
  ),
  "utf8",
);

describe("ExItS semantic tones", () => {
  it("defines five families", () => {
    expect(EXITS_SEMANTIC_TONES).toEqual([
      "success",
      "warning",
      "danger",
      "info",
      "neutral",
    ]);
    expect(EXITS_SEMANTIC_TONE_META).toHaveLength(5);
  });

  it("ships full token sets in the design-system CSS", () => {
    for (const tone of EXITS_SEMANTIC_TONES) {
      expect(css).toContain(`--exs-${tone}:`);
      expect(css).toContain(`--exs-${tone}-accent:`);
      expect(css).toContain(`--exs-${tone}-bg:`);
      expect(css).toContain(`--exs-${tone}-border:`);
      expect(css).toContain(`--exs-${tone}-foreground:`);
      expect(css).toContain(`--exs-${tone}-solid:`);
      expect(css).toContain(`--exs-${tone}-solid-foreground:`);
    }
  });

  it("documents Accent · Soft · Foreground · Border · Solid in tone meta", () => {
    for (const meta of EXITS_SEMANTIC_TONE_META) {
      expect(meta.light.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(meta.light.border).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(meta.dark.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(meta.dark.border).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(meta.light.accent.toLowerCase()).not.toBe(
        meta.light.foreground.toLowerCase(),
      );
    }
  });

  it("keeps primary palette selectors from rewriting semantic tones", () => {
    const blueBlock = css.slice(
      css.indexOf('[data-exs-primary="blue"]'),
      css.indexOf('[data-exs-primary="violet"]'),
    );
    expect(blueBlock).not.toContain("--exs-success:");
    expect(blueBlock).not.toContain("--exs-warning:");
    expect(blueBlock).not.toContain("--exs-danger:");
  });

  it("meets WCAG AA contrast for soft text and solid fills (documented hexes)", () => {
    for (const meta of EXITS_SEMANTIC_TONE_META) {
      for (const mode of ["light", "dark"] as const) {
        const { foreground, background, solid, solidForeground } = meta[mode];
        const softFg = contrastRatio(foreground, background);
        expect(softFg, `${meta.tone} ${mode} soft text`).toBeGreaterThanOrEqual(4.5);

        const solidPair = contrastRatio(solidForeground, solid);
        expect(solidPair, `${meta.tone} ${mode} solid`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

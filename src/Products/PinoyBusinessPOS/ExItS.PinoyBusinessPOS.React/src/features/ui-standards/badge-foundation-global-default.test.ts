import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/design-system/exits-semantic-tones";
import {
  BADGE_FOUNDATION_BORDER_WIDTH_PX,
  BADGE_FOUNDATION_DEFAULT_APPEARANCE,
  BADGE_FOUNDATION_DEFAULT_SHAPE,
  BADGE_FOUNDATION_DEFAULT_SIZE,
  BADGE_FOUNDATION_ELEVATION,
  BADGE_FOUNDATION_FONT_WEIGHT,
  BADGE_FOUNDATION_GLOBAL_DEFAULT_COMMAND,
  BADGE_FOUNDATION_SIZE_TOKENS,
  BADGE_FOUNDATION_SOLID_CONTRAST_LIMITATIONS,
  BADGE_FOUNDATION_SOLID_DARK,
  BADGE_FOUNDATION_SOLID_FOREGROUND,
  BADGE_FOUNDATION_SOLID_LIGHT,
  BADGE_FOUNDATION_SOLID_USES_ACCENT,
} from "@/features/ui-standards/badge-foundation-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Badge Foundation global default", () => {
  it("locks Soft default · SM 24 · 600 weight · Auto shape", () => {
    expect(BADGE_FOUNDATION_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext badge foundation global-default",
    );
    expect(BADGE_FOUNDATION_DEFAULT_APPEARANCE).toBe("soft");
    expect(BADGE_FOUNDATION_DEFAULT_SIZE).toBe("sm");
    expect(BADGE_FOUNDATION_DEFAULT_SHAPE).toBe("auto");
    expect(BADGE_FOUNDATION_ELEVATION).toBe("none");
    expect(BADGE_FOUNDATION_FONT_WEIGHT).toBe(600);
    expect(BADGE_FOUNDATION_BORDER_WIDTH_PX).toBe(1);
    expect(BADGE_FOUNDATION_SIZE_TOKENS).toEqual({
      xs: { heightPx: 20, fontSizePx: 10, paddingInlinePx: 6, iconPx: 10 },
      sm: { heightPx: 24, fontSizePx: 12, paddingInlinePx: 10, iconPx: 12 },
      md: { heightPx: 28, fontSizePx: 13, paddingInlinePx: 12, iconPx: 14 },
    });
  });

  it("locks Solid to Apple Accent fills (not Button solid-action)", () => {
    expect(BADGE_FOUNDATION_SOLID_USES_ACCENT).toBe(true);
    expect(BADGE_FOUNDATION_SOLID_FOREGROUND).toBe("#FFFFFF");
    expect(BADGE_FOUNDATION_SOLID_LIGHT.success).toBe("#34C759");
    expect(BADGE_FOUNDATION_SOLID_DARK.danger).toBe("#FF4245");
  });

  it("documents Solid Accent + white contrast below AA without darkening", () => {
    for (const mode of ["light", "dark"] as const) {
      const row = BADGE_FOUNDATION_SOLID_CONTRAST_LIMITATIONS[mode];
      for (const tone of Object.keys(row) as Array<keyof typeof row>) {
        const { accent, whiteRatio, aaNormalText } = row[tone];
        expect(aaNormalText).toBe(false);
        const measured = contrastRatio("#FFFFFF", accent);
        expect(measured).toBeLessThan(4.5);
        expect(Math.abs(measured - whiteRatio)).toBeLessThan(0.05);
      }
    }
  });

  it("wires Soft transparent border + Accent Solid + centering CSS", () => {
    const badge = read("components/shadcn/badge.tsx");
    const css = read("components/shadcn/badge-foundation.css");
    expect(badge).toContain("BADGE_FOUNDATION_DEFAULT_APPEARANCE");
    expect(css).toContain("height: 24px");
    expect(css).toContain("font-size: 12px");
    expect(css).toContain("font-weight: 600");
    expect(css).toContain("align-items: center");
    expect(css).toContain("justify-content: center");
    expect(css).toMatch(
      /\[data-appearance="soft"\][\s\S]{0,200}border-color:\s*transparent/,
    );
    expect(css).toMatch(
      /\[data-appearance="solid"\][\s\S]{0,160}--exs-tone-accent/,
    );
  });

  it("Studio uses sentence-case badge labels", () => {
    const studio = read(
      "features/shadcn-standards/design-studio/StudioSections.tsx",
    );
    expect(studio).toContain('["success", "Success"]');
    expect(studio).toContain('["warning", "Warning"]');
    expect(studio).toContain('["xs", "Extra small"]');
    expect(studio).toContain("{caption}");
    expect(studio).not.toContain(">{tone}<");
  });
});

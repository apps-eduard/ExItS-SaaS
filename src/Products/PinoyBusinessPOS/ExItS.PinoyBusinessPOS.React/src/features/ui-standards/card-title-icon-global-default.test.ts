import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CARD_TITLE_ICON_BOX_PX,
  CARD_TITLE_ICON_CONTAINER_PX,
  CARD_TITLE_ICON_DEFAULT_TONE,
  CARD_TITLE_ICON_ELEVATION,
  CARD_TITLE_ICON_FG,
  CARD_TITLE_ICON_GAP_PX,
  CARD_TITLE_ICON_GLOBAL_DEFAULT_COMMAND,
  CARD_TITLE_ICON_GLYPH_PX,
  CARD_TITLE_ICON_RADIUS_PX,
  CARD_TITLE_ICON_SECTION_TONE,
  CARD_TITLE_ICON_STROKE,
  CARD_TITLE_ICON_TONE_FILL,
} from "@/features/ui-standards/card-title-icon-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Card title icon global default", () => {
  it("locks solid vibrant Samsung tile with white glyph", () => {
    expect(CARD_TITLE_ICON_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext card-title-icon solid vibrant 32 global-default",
    );
    expect(CARD_TITLE_ICON_CONTAINER_PX).toBe(32);
    expect(CARD_TITLE_ICON_RADIUS_PX).toBe(12);
    expect(CARD_TITLE_ICON_BOX_PX).toBe(24);
    expect(CARD_TITLE_ICON_GLYPH_PX).toBe(21);
    expect(CARD_TITLE_ICON_STROKE).toBe(2.25);
    expect(CARD_TITLE_ICON_GAP_PX).toBe(12);
    expect(CARD_TITLE_ICON_ELEVATION).toBe("none");
    expect(CARD_TITLE_ICON_FG).toBe("#FFFFFF");
    expect(CARD_TITLE_ICON_DEFAULT_TONE).toBe("teal");
    expect(CARD_TITLE_ICON_SECTION_TONE).toEqual({
      orderStatus: "orange",
      fulfillment: "teal",
      payment: "violet",
      orderSummary: "blue",
    });
    expect(CARD_TITLE_ICON_TONE_FILL.orange.light).toBe("#FF8D28");
    expect(CARD_TITLE_ICON_GLYPH_PX).toBeLessThan(CARD_TITLE_ICON_BOX_PX);
  });

  it("wires shared component + solid tone CSS", () => {
    const component = read("components/exits/ExitsCardTitleIcon.tsx");
    const css = read("components/exits/exits-card-title-icon.css");
    expect(component).toContain("CARD_TITLE_ICON_STROKE");
    expect(component).toContain("data-tone");
    expect(css).toContain("--exits-card-title-icon-size: 2rem");
    expect(css).toContain("--exits-card-title-icon-radius: 0.75rem");
    expect(css).toContain("--exits-card-title-icon-glyph: 1.3125rem");
    expect(css).toContain('data-tone="orange"');
    expect(css).toContain("#ff8d28");
    expect(css).toContain("#ffffff");
    expect(css).toContain("box-shadow: none");
  });
});

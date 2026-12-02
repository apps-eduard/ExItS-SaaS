import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DROPDOWN_HOVER_GLIDE_MS,
  DROPDOWN_OPTION_HEIGHT_PX,
  DROPDOWN_OPTION_RADIUS_PX,
  DROPDOWN_PANEL_GLOBAL_DEFAULT_COMMAND,
  DROPDOWN_PANEL_RADIUS_PX,
  DROPDOWN_PANEL_SIDE_OFFSET_PX,
} from "@/features/ui-standards/dropdown-panel-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("dropdown panel global default (LOCKED)", () => {
  it("locks 2px gap · 12px panel · 8px / 40px options · Hover Glide 160ms", () => {
    expect(DROPDOWN_PANEL_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext dropdown panel opaque 2px global-default",
    );
    expect(DROPDOWN_PANEL_SIDE_OFFSET_PX).toBe(2);
    expect(DROPDOWN_PANEL_RADIUS_PX).toBe(12);
    expect(DROPDOWN_OPTION_RADIUS_PX).toBe(8);
    expect(DROPDOWN_OPTION_HEIGHT_PX).toBe(40);
    expect(DROPDOWN_HOVER_GLIDE_MS).toBe(160);
  });

  it("Select · Combobox · MultiSelect use integrated field search + 2px offset", () => {
    const select = read("components/exits/ExitsSelect.tsx");
    const combo = read("components/exits/ExitsCombobox.tsx");
    const multi = read("components/exits/ExitsMultiSelect.tsx");
    const multiField = read("components/exits/ExitsMultiSelectField.tsx");
    const glide = read("components/exits/ExitsDropdownHoverGlide.tsx");

    for (const src of [select, combo, multi, multiField]) {
      expect(src).toContain("DROPDOWN_PANEL_SIDE_OFFSET_PX");
      expect(src).not.toContain("ExitsEmbeddedSearchInput");
      expect(src).toContain("searchRef");
    }
    expect(select).toContain('type="text"');
    expect(combo).toContain('type="text"');
    expect(multi).toContain('type="text"');
    expect(multiField).toContain('type="text"');
    expect(glide).toContain("h-10");
    expect(glide).toContain("DROPDOWN_HOVER_GLIDE_MS");
  });
});

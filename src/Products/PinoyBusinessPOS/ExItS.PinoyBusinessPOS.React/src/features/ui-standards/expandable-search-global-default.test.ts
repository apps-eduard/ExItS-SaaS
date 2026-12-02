import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EXPANDABLE_SEARCH_GLOBAL_COLLAPSE_MS,
  EXPANDABLE_SEARCH_GLOBAL_COLLAPSED_WIDTH,
  EXPANDABLE_SEARCH_GLOBAL_DEFAULT_COMMAND,
  EXPANDABLE_SEARCH_GLOBAL_EXPAND_MS,
  EXPANDABLE_SEARCH_GLOBAL_EXPAND_ON_FOCUS,
  EXPANDABLE_SEARCH_GLOBAL_EXPANDED_WIDTH,
  EXPANDABLE_SEARCH_GLOBAL_FONT_SIZE,
  EXPANDABLE_SEARCH_GLOBAL_HEIGHT_PX,
  EXPANDABLE_SEARCH_GLOBAL_ICON_SIZE,
  EXPANDABLE_SEARCH_GLOBAL_SHAPE,
} from "@/features/ui-standards/expandable-search-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Expandable Search global default", () => {
  it("locks To-do recipe (auto · morph · focus expand · content→100%)", () => {
    expect(EXPANDABLE_SEARCH_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext expandable-search shared-layout morph auto",
    );
    expect(EXPANDABLE_SEARCH_GLOBAL_SHAPE).toBe("auto");
    expect(EXPANDABLE_SEARCH_GLOBAL_HEIGHT_PX).toBe(40);
    expect(EXPANDABLE_SEARCH_GLOBAL_FONT_SIZE).toBe("0.875rem");
    expect(EXPANDABLE_SEARCH_GLOBAL_ICON_SIZE).toBe("1.125rem");
    expect(EXPANDABLE_SEARCH_GLOBAL_COLLAPSED_WIDTH).toBe("fit-content");
    expect(EXPANDABLE_SEARCH_GLOBAL_EXPANDED_WIDTH).toBe("100%");
    expect(EXPANDABLE_SEARCH_GLOBAL_EXPAND_MS).toBe(240);
    expect(EXPANDABLE_SEARCH_GLOBAL_COLLAPSE_MS).toBe(200);
    expect(EXPANDABLE_SEARCH_GLOBAL_EXPAND_ON_FOCUS).toBe(true);
  });

  it("is the ExitsExpandableSearch component default", () => {
    const component = read("components/exits/ExitsExpandableSearch.tsx");
    const css = read("components/exits/exits-expandable-search.css");
    expect(component).toContain("shape = EXPANDABLE_SEARCH_GLOBAL_SHAPE");
    expect(component).toContain("expandedWidth = EXPANDABLE_SEARCH_GLOBAL_EXPANDED_WIDTH");
    expect(component).toContain("EXPANDABLE_SEARCH_GLOBAL_EXPAND_ON_FOCUS");
    expect(component).toContain("onFocus={onTriggerFocus}");
    expect(css).toContain('[data-shape="pill"]');
    expect(css).toContain("height: 2.5rem");
    expect(css).toContain("font-size: 0.875rem");
    expect(css).toContain("1.125rem");
  });
});

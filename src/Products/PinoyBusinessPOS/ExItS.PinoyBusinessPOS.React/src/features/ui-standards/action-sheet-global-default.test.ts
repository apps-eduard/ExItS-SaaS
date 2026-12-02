import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ACTION_SHEET_GLOBAL_DEFAULT_COMMAND,
  ACTION_SHEET_GLOBAL_HANDLE_HEIGHT_PX,
  ACTION_SHEET_GLOBAL_HANDLE_WIDTH_PX,
  ACTION_SHEET_GLOBAL_ICON_RADIUS_PX,
  ACTION_SHEET_GLOBAL_ICON_SIZE_PX,
  ACTION_SHEET_GLOBAL_RADIUS_PX,
  ACTION_SHEET_GLOBAL_SIDE_MARGIN_PX,
  ACTION_SHEET_GLOBAL_TITLE_SIZE,
  ACTION_SHEET_GLOBAL_TITLE_WEIGHT,
} from "@/features/ui-standards/action-sheet-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("action-sheet-global-default", () => {
  it("locks floating sheet geometry + type", () => {
    expect(ACTION_SHEET_GLOBAL_DEFAULT_COMMAND).toBe("ext action-sheet floating rows global-default");
    expect(ACTION_SHEET_GLOBAL_SIDE_MARGIN_PX).toBe(12);
    expect(ACTION_SHEET_GLOBAL_RADIUS_PX).toBe(24);
    expect(ACTION_SHEET_GLOBAL_HANDLE_WIDTH_PX).toBe(32);
    expect(ACTION_SHEET_GLOBAL_HANDLE_HEIGHT_PX).toBe(4);
    expect(ACTION_SHEET_GLOBAL_TITLE_SIZE).toBe("1.25rem");
    expect(ACTION_SHEET_GLOBAL_TITLE_WEIGHT).toBe(600);
    expect(ACTION_SHEET_GLOBAL_ICON_SIZE_PX).toBe(46);
    expect(ACTION_SHEET_GLOBAL_ICON_RADIUS_PX).toBe(12);
  });

  it("is implemented by ExitsActionSheet", () => {
    const component = read("components/exits/ExitsActionSheet.tsx");
    const css = read("components/exits/exits-action-sheet.css");
    expect(component).toContain("BottomSheet");
    expect(component).toContain("sheet-mobile-dialog-desktop");
    expect(component).toContain("ChevronRight");
    expect(component).toContain("Badge");
    expect(css).toContain("left: 0.75rem");
    expect(css).toContain("border-radius: 1.5rem");
    expect(css).toContain("exits-sheet-header.css");
    expect(css).toContain("width: 2.875rem");
    expect(read("components/exits/exits-sheet-header.css")).toContain(
      "--exits-sheet-header-handle-w: 2rem",
    );
  });
});

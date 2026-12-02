import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  SHEET_HEADER_CLOSE_ICON_PX,
  SHEET_HEADER_CLOSE_SIZE_PX,
  SHEET_HEADER_CLOSE_TOUCH_PX,
  SHEET_HEADER_DIVIDER_TO_CONTENT_GAP_PX,
  SHEET_HEADER_GLOBAL_DEFAULT_COMMAND,
  SHEET_HEADER_HANDLE_HEIGHT_PX,
  SHEET_HEADER_HANDLE_WIDTH_PX,
  SHEET_HEADER_INLINE_INSET_PX,
  SHEET_HEADER_TITLE_SIZE,
  SHEET_HEADER_TITLE_WEIGHT,
  SHEET_HEADER_TO_DIVIDER_GAP_PX,
} from "@/features/ui-standards/sheet-header-global-default";

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("sheet-header-global-default", () => {
  it("locks close inset, type, handle, and gaps", () => {
    expect(SHEET_HEADER_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext sheet-header close-inset global-default",
    );
    expect(SHEET_HEADER_INLINE_INSET_PX).toBe(16);
    expect(SHEET_HEADER_CLOSE_SIZE_PX).toBe(32);
    expect(SHEET_HEADER_CLOSE_ICON_PX).toBe(16);
    expect(SHEET_HEADER_CLOSE_TOUCH_PX).toBe(44);
    expect(SHEET_HEADER_TITLE_SIZE).toBe("1.25rem");
    expect(SHEET_HEADER_TITLE_WEIGHT).toBe(600);
    expect(SHEET_HEADER_HANDLE_WIDTH_PX).toBe(32);
    expect(SHEET_HEADER_HANDLE_HEIGHT_PX).toBe(4);
    expect(SHEET_HEADER_TO_DIVIDER_GAP_PX).toBe(8);
    expect(SHEET_HEADER_DIVIDER_TO_CONTENT_GAP_PX).toBe(12);
  });

  it("is shared by Form, Search, and Action sheets", () => {
    const css = read("components/exits/exits-sheet-header.css");
    expect(css).toContain("--exits-sheet-header-inline: 1rem");
    expect(css).toContain("--exits-sheet-header-close: 2rem");
    expect(css).toContain("--exits-sheet-header-touch: 2.75rem");
    expect(css).toContain("align-items: center");
    expect(css).toContain("overflow-wrap: anywhere");

    expect(read("components/exits/ExitsFormSheet.tsx")).toContain("ExitsSheetCloseButton");
    expect(read("components/exits/ExitsSearchSheet.tsx")).toContain("ExitsSheetCloseButton");
    expect(read("components/exits/ExitsActionSheet.tsx")).toContain("ExitsSheetCloseButton");
    expect(read("components/exits/exits-floating-sheet.css")).toContain(
      'exits-sheet-header.css',
    );
    expect(read("components/exits/exits-action-sheet.css")).toContain(
      'exits-sheet-header.css',
    );
  });
});

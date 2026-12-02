import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FORM_SHEET_GLOBAL_DEFAULT_COMMAND,
  FORM_SHEET_GLOBAL_FOOTER_EQUAL_WIDTH,
  FORM_SHEET_GLOBAL_HEIGHT_MODE,
  FORM_SHEET_GLOBAL_OVERFLOW,
  FORM_SHEET_GLOBAL_RADIUS_PX,
  FORM_SHEET_GLOBAL_RESET_SCROLL_ON_OPEN,
  FORM_SHEET_GLOBAL_SIDE_MARGIN_PX,
  FORM_SHEET_GLOBAL_TITLE_SIZE,
  FORM_SHEET_GLOBAL_TITLE_WEIGHT,
  FORM_SHEET_GLOBAL_TOP_CLEARANCE_PX,
} from "@/features/ui-standards/form-sheet-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("form-sheet-global-default", () => {
  it("locks floating form sheet command and chrome", () => {
    expect(FORM_SHEET_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext form-sheet floating footer global-default",
    );
    expect(FORM_SHEET_GLOBAL_SIDE_MARGIN_PX).toBe(12);
    expect(FORM_SHEET_GLOBAL_RADIUS_PX).toBe(24);
    expect(FORM_SHEET_GLOBAL_TITLE_SIZE).toBe("1.25rem");
    expect(FORM_SHEET_GLOBAL_TITLE_WEIGHT).toBe(600);
    expect(FORM_SHEET_GLOBAL_FOOTER_EQUAL_WIDTH).toBe(true);
  });

  it("locks content-driven height and body-when-max overflow", () => {
    expect(FORM_SHEET_GLOBAL_HEIGHT_MODE).toBe("content");
    expect(FORM_SHEET_GLOBAL_OVERFLOW).toBe("body-when-max");
    expect(FORM_SHEET_GLOBAL_TOP_CLEARANCE_PX).toBe(72);
    expect(FORM_SHEET_GLOBAL_RESET_SCROLL_ON_OPEN).toBe(true);
    const css = read("components/exits/exits-floating-sheet.css");
    expect(css).toContain("height: fit-content !important");
    expect(css).toContain("flex: 0 1 auto");
    const actionCss = read("components/exits/exits-action-sheet.css");
    expect(actionCss).toContain("height: fit-content !important");
  });
});

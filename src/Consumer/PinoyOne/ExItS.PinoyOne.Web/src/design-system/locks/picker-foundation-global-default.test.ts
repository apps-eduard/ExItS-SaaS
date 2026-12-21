import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PICKER_FOUNDATION_BARREL,
  PICKER_FOUNDATION_BY_PURPOSE,
  PICKER_FOUNDATION_CLOSE_DESKTOP_INSET_PX,
  PICKER_FOUNDATION_CLOSE_SIZE_PX,
  PICKER_FOUNDATION_CONTROL_HEIGHT_PX,
  PICKER_FOUNDATION_DEFAULT_COMMAND,
  PICKER_FOUNDATION_DESKTOP_WIDTH_PX,
  PICKER_FOUNDATION_FLOATING_SHEET,
  PICKER_FOUNDATION_MODULE,
  PICKER_FOUNDATION_MONTH_GRID,
  PICKER_FOUNDATION_NESTED_OVERLAY_MODE,
  PICKER_FOUNDATION_NESTED_BACKDROP_Z,
  PICKER_FOUNDATION_NESTED_CONTENT_Z,
  PICKER_FOUNDATION_PRIMITIVES,
  PICKER_FOUNDATION_TIME_WHEEL_MAX_PX,
  PICKER_FOUNDATION_YEAR_GRID,
  resolvePickerFoundationComponent,
} from "@/design-system/locks/picker-foundation-global-default";

/** …/ExItS.PinoyBusinessPOS.React/src */
const srcDir = resolve(__dirname, "../..");
/** Pinoy One Web application root (owns its .cursor/rules and docs/design). */
const repoRoot = resolve(srcDir, "..");
const readSrc = (path: string) => readFileSync(resolve(srcDir, path), "utf8");
const readRepo = (path: string) => readFileSync(resolve(repoRoot, path), "utf8");

describe("Picker Foundation global default (LOCKED)", () => {
  it("locks command + purpose → component map", () => {
    expect(PICKER_FOUNDATION_DEFAULT_COMMAND).toBe(
      "ext picker foundation global-default",
    );
    expect(resolvePickerFoundationComponent("date")).toBe("ExitsDatePicker");
    expect(resolvePickerFoundationComponent("time")).toBe("ExitsTimePicker");
    expect(resolvePickerFoundationComponent("date-range")).toBe(
      "ExitsDateRangePicker",
    );
    expect(resolvePickerFoundationComponent("datetime")).toBe(
      "ExitsDateTimePicker",
    );
    expect(PICKER_FOUNDATION_BY_PURPOSE).toEqual({
      date: "ExitsDatePicker",
      time: "ExitsTimePicker",
      "date-range": "ExitsDateRangePicker",
      datetime: "ExitsDateTimePicker",
    });
  });

  it("locks presentation widths, floating sheet, close, grids, wheel", () => {
    expect(PICKER_FOUNDATION_DESKTOP_WIDTH_PX).toEqual({
      date: 336,
      time: 300,
      "date-range": 360,
      datetime: 360,
    });
    expect(PICKER_FOUNDATION_FLOATING_SHEET).toMatchObject({
      marginPx: 12,
      radiusPx: 24,
      maxWidthPx: 420,
      overlayBlur: false,
    });
    expect(PICKER_FOUNDATION_CLOSE_DESKTOP_INSET_PX).toBe(12);
    expect(PICKER_FOUNDATION_CLOSE_SIZE_PX).toBe(32);
    expect(PICKER_FOUNDATION_CONTROL_HEIGHT_PX).toBe(40);
    expect(PICKER_FOUNDATION_MONTH_GRID).toBe("3×4");
    expect(PICKER_FOUNDATION_YEAR_GRID).toBe("4×4");
    expect(PICKER_FOUNDATION_TIME_WHEEL_MAX_PX).toBe(220);
    expect(PICKER_FOUNDATION_PRIMITIVES.calendar).toBe("ExitsCalendar");
    expect(PICKER_FOUNDATION_PRIMITIVES.timeWheel).toBe("ExitsTimeWheel");
  });

  it("points at real shared modules that exist", () => {
    expect(PICKER_FOUNDATION_MODULE).toBe("components/exits/date");
    expect(PICKER_FOUNDATION_BARREL).toBe("@/components/exits/date");
    const barrel = readSrc("components/exits/date/index.ts");
    for (const name of Object.values(PICKER_FOUNDATION_BY_PURPOSE)) {
      expect(barrel).toContain(name);
    }
    expect(barrel).toContain(PICKER_FOUNDATION_PRIMITIVES.calendar);
    expect(barrel).toContain(PICKER_FOUNDATION_PRIMITIVES.timeWheel);
    expect(
      readSrc("components/exits/date/exits-date-field.css"),
    ).toContain("--exits-picker-close-desktop-inset");
    expect(
      readSrc("components/exits/date/ExitsPickerCloseButton.tsx"),
    ).toContain("exits-picker-close");
  });

  it("locks automatic nested overlay stacking", () => {
    expect(PICKER_FOUNDATION_NESTED_OVERLAY_MODE).toBe("auto");
    expect(PICKER_FOUNDATION_NESTED_BACKDROP_Z).toBe(80);
    expect(PICKER_FOUNDATION_NESTED_CONTENT_Z).toBe(85);
    const nesting = readSrc("components/exits/exits-overlay-nesting.tsx");
    expect(nesting).toContain("usePickerOverlayNesting");
    expect(nesting).toContain("ExitsOverlayHostProvider");
    for (const file of [
      "components/exits/date/ExitsDatePicker.tsx",
      "components/exits/date/ExitsTimePicker.tsx",
      "components/exits/date/ExitsDateRangePicker.tsx",
      "components/exits/date/ExitsDateTimePicker.tsx",
    ]) {
      const src = readSrc(file);
      expect(src).toContain("usePickerOverlayNesting");
      expect(src).toContain('nestedInOverlay = "auto"');
    }
    expect(readSrc("components/exits/SheetDialog.tsx")).toContain(
      "ExitsOverlayHostProvider",
    );
  });

  it("is enforced by always-applied shared-ui Cursor RULE 13", () => {
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");
    expect(rule).toContain("alwaysApply: true");
    expect(rule).toMatch(/RULE 13 — Picker creation/i);
    expect(rule).toContain("picker-foundation-global-default.ts");
    expect(rule).toContain("ExitsDatePicker");
    expect(rule).toContain("ExitsTimePicker");
    expect(rule).toContain("ExitsDateRangePicker");
    expect(rule).toContain("ExitsDateTimePicker");
    expect(rule).toContain("ext picker foundation global-default");
    expect(rule).toContain("usePickerOverlayNesting");
    expect(rule).toContain("useExitsFloatingOverlayNesting");
    expect(rule).toContain("Nested overlays");
  });
});

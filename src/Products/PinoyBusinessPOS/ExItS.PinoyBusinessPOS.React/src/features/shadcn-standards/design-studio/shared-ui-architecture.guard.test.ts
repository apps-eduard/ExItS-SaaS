import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
/** ExItS-Shadcn repository root (…/ExItS.PinoyBusinessPOS.React/src → ../../../../..) */
const repoRoot = resolve(srcDir, "../../../../..");
const readSrc = (path: string) => readFileSync(resolve(srcDir, path), "utf8");
const readRepo = (path: string) => readFileSync(resolve(repoRoot, path), "utf8");

/**
 * Guardrails for ExItS 2030 shared UI architecture.
 * Asserts composition + Studio live imports — not filename formatting trivia.
 */
describe("ExItS 2030 shared UI architecture", () => {
  const datePicker = readSrc("components/exits/date/ExitsDatePicker.tsx");
  const dateRange = readSrc("components/exits/date/ExitsDateRangePicker.tsx");
  const dateTime = readSrc("components/exits/date/ExitsDateTimePicker.tsx");
  const timePicker = readSrc("components/exits/date/ExitsTimePicker.tsx");
  const timeWheel = readSrc("components/exits/date/ExitsTimeWheel.tsx");
  const calendar = readSrc("components/exits/date/ExitsCalendar.tsx");
  const dateIndex = readSrc("components/exits/date/index.ts");
  const tableIndex = readSrc("components/exits/enterprise-table/index.ts");
  const dataTable = readSrc("components/exits/enterprise-table/EnterpriseDataTable.tsx");
  const studioPickers = readSrc(
    "features/shadcn-standards/design-studio/StudioPickersSection.tsx",
  );
  const studioTables = readSrc(
    "features/shadcn-standards/design-studio/StudioTablesSection.tsx",
  );
  const studioControls = readSrc(
    "features/shadcn-standards/design-studio/studio-controls.tsx",
  );

  it("keeps a permanent always-applied shared-ui Cursor rule", () => {
    const rule = readRepo(".cursor/rules/exits-shadcn-shared-ui.mdc");
    expect(rule).toContain("alwaysApply: true");
    expect(rule).toMatch(/RULE 1 — Single source of truth/i);
    expect(rule).toContain("Design Studio");
    expect(rule).toContain("exits-shadcn-live-preview.mdc");
    expect(rule).toContain("exits-2030-shared-ui-dependency-map.md");
    expect(rule).toContain("exits-radix-animate-default.mdc");
    expect(rule).toMatch(/RULE 13 — Picker creation/i);
    expect(rule).toContain("picker-foundation-global-default.ts");
    expect(rule).toContain("ext picker foundation global-default");
  });

  it("locks Shared Picker Foundation source + Studio mounts real pickers", () => {
    const foundation = readSrc(
      "features/ui-standards/picker-foundation-global-default.ts",
    );
    expect(foundation).toContain("PICKER_FOUNDATION_BY_PURPOSE");
    expect(foundation).toContain("ExitsDatePicker");
    expect(foundation).toContain("ExitsTimePicker");
    expect(foundation).toContain("ExitsDateRangePicker");
    expect(foundation).toContain("ExitsDateTimePicker");
    expect(foundation).toContain("ext picker foundation global-default");
    expect(studioPickers).toContain("<ExitsDatePicker");
    expect(studioPickers).toContain("<ExitsTimePicker");
    expect(studioPickers).toContain("<ExitsDateRangePicker");
    expect(studioPickers).toContain("<ExitsDateTimePicker");
  });

  it("keeps always-applied Radix + Animate UI default architecture rule", () => {
    const rule = readRepo(".cursor/rules/exits-radix-animate-default.mdc");
    expect(rule).toContain("alwaysApply: true");
    expect(rule).toMatch(/Animate UI first/i);
    expect(rule).toContain("Check Animate UI support first");
    expect(rule).toContain("Never combine");
    expect(rule).toContain("Do not mix");
    expect(rule).toContain("Base UI");
    expect(rule).toMatch(/reduced motion/i);
    expect(rule).toContain("exits-shadcn-core.mdc");
  });

  it("documents Radix/Animate UI owners without claiming every component uses Animate UI", () => {
    const audit = readRepo("docs/design/exits-2030-radix-animate-component-audit.md");
    expect(audit).toContain("dialog.tsx");
    expect(audit).toContain("sheet.tsx");
    expect(audit).toMatch(/\|\s*\*\*A\*\*/);
    expect(audit).toContain("Defer");
    expect(audit).not.toMatch(/all components use Animate UI/i);
  });

  it("keeps Animate UI only inside shared shadcn wrappers (not feature screens)", () => {
    for (const file of [
      "components/shadcn/dialog.tsx",
      "components/shadcn/drawer.tsx",
      "components/shadcn/tabs.tsx",
      "components/shadcn/select.tsx",
      "components/shadcn/dropdown-menu.tsx",
      "components/shadcn/popover.tsx",
      "components/shadcn/checkbox.tsx",
      "components/shadcn/switch.tsx",
      "components/shadcn/tooltip.tsx",
      "components/shadcn/collapsible.tsx",
    ]) {
      expect(readSrc(file)).toContain("@animate-ui/react/primitives/radix-ui");
    }
    expect(readSrc("components/shadcn/sheet.tsx")).toContain('from "radix-ui"');
    expect(readSrc("components/shadcn/sheet.tsx")).not.toContain("@animate-ui");
    expect(readSrc("components/shadcn/drawer.tsx")).toContain("Drawer");
    expect(readSrc("features/shadcn-standards/design-studio/AppearanceDrawer.tsx")).toContain(
      "@/components/shadcn/drawer",
    );
    expect(readSrc("features/shadcn-standards/design-studio/AppearanceDrawer.tsx")).not.toContain(
      "@animate-ui/",
    );
    expect(readSrc("components/shadcn/dialog.tsx")).not.toMatch(
      /animate-in|animate-out/,
    );
    expect(readSrc("components/shadcn/tooltip.tsx")).not.toMatch(
      /animate-in|animate-out/,
    );
    const studio = readSrc("features/shadcn-standards/design-studio/StudioSections.tsx");
    expect(studio).not.toContain("@animate-ui/react");
    expect(studio).not.toMatch(/from ["']radix-ui["']/);
    expect(studio).toContain("Interactive foundation");
    expect(studio).toContain('from "@/components/shadcn/dialog"');
    expect(studio).toContain('from "@/components/shadcn/sheet"');
    expect(studio).toContain("StudioTooltipSection");
    expect(readSrc("features/shadcn-standards/design-studio/StudioTooltipSection.tsx")).toContain(
      'from "@/components/exits/ExitsTooltip"',
    );
    expect(studio).toContain("StudioToastSection");
    expect(readSrc("features/shadcn-standards/design-studio/StudioToastSection.tsx")).toContain(
      "useExitsToast",
    );
    expect(studio).toContain('from "@/components/shadcn/collapsible"');
  });

  it("documents the shared dependency map with real paths", () => {
    const map = readRepo("docs/design/exits-2030-shared-ui-dependency-map.md");
    expect(map).toContain("ExitsCalendar");
    expect(map).toContain("ExitsTimeWheel");
    expect(map).toContain("ExitsDateTimePicker");
    expect(map).toContain("EnterpriseDataTable");
    expect(map).toContain("EnterpriseTableFooter");
    expect(map).toContain("EnterpriseTableOutputActions");
    expect(map).toContain("components/exits/date/");
    expect(map).toContain("components/exits/enterprise-table/");
  });

  it("composes Date / Range / DateTime from ExitsCalendar (no parallel calendars)", () => {
    expect(calendar).toContain("export function ExitsCalendar");
    expect(calendar).toContain("Choose month");
    expect(calendar).toContain("Choose year");
    expect(calendar).toContain("Back to Calendar");
    expect(calendar).toContain("YEAR_WINDOW_SIZE");
    expect(calendar).toContain("is-current");
    expect(datePicker).toContain("floating");
    expect(datePicker).toContain("ExitsPickerCloseButton");
    expect(datePicker).toContain('appearance={sheetAppearance}');
    for (const source of [datePicker, dateRange, dateTime]) {
      expect(source).toContain('from "@/components/exits/date/ExitsCalendar"');
      expect(source).toContain("<ExitsCalendar");
    }
    expect(studioPickers).not.toContain("function StudioCalendar");
    expect(studioPickers).not.toContain("function FakeCalendar");
  });

  it("composes Time / DateTime from ExitsTimeWheel (no Pick-button list clone)", () => {
    expect(timeWheel).toContain("export function ExitsTimeWheel");
    expect(timeWheel).toContain("exits-time-wheel__scroller");
    expect(timeWheel).toContain("EXITS_DEFAULT_MINUTE_STEP");
    expect(timePicker).toContain('from "@/components/exits/date/ExitsTimeWheel"');
    expect(timePicker).toContain("<ExitsTimeWheel");
    expect(timePicker).toContain("EXITS_DEFAULT_MINUTE_STEP");
    expect(dateTime).toContain('from "@/components/exits/date/ExitsTimeWheel"');
    expect(dateTime).toContain("<ExitsTimeWheel");
    expect(dateTime).toContain("EXITS_DEFAULT_MINUTE_STEP");
    expect(dateTime).toContain("floating");
    expect(dateTime).toContain("ExitsPickerCloseButton");
    expect(dateTime).toContain('appearance="filled-pill"');
    expect(dateTime).toContain("Set date & time");
    expect(dateTime).not.toContain("ExitsTimeLivePreview");
    expect(dateTime).not.toContain("Next: Select time");
    expect(timePicker).not.toMatch(/>\s*Pick\s*</);
    expect(studioPickers).toContain("<ExitsTimeWheel");
    expect(studioPickers).toContain("1-minute default");
    expect(studioPickers).toContain("minuteStep={5}");
    expect(studioPickers).toContain("minuteStep={15}");
    expect(timeWheel).toContain('data-version="v7"');
    expect(timeWheel).toContain("exits-time-wheel__selection");
    expect(timeWheel).toContain("exits-time-wheel__colon");
    expect(timeWheel).toContain("TIME_WHEEL_ITEM_HEIGHT_DESKTOP");
    expect(timeWheel).toContain("TIME_WHEEL_ITEM_HEIGHT_MOBILE");
    expect(timePicker).toContain("ExitsTimeLivePreview");
    expect(timePicker).toContain("Selected time");
    expect(timePicker).toContain("Select a time");
    expect(timePicker).toContain("floating");
    expect(readSrc("components/shadcn/sheet.tsx")).toContain('appearance?: SheetAppearance');
    expect(readSrc("components/shadcn/sheet.tsx")).toContain('"floating"');
  });

  it("exports a stable date barrel for feature consumers", () => {
    expect(dateIndex).toContain("ExitsCalendar");
    expect(dateIndex).toContain("ExitsDatePicker");
    expect(dateIndex).toContain("ExitsDateRangePicker");
    expect(dateIndex).toContain("ExitsDateTimePicker");
    expect(dateIndex).toContain("ExitsTimePicker");
    expect(dateIndex).toContain("ExitsTimeWheel");
    expect(dateIndex).toContain("TimePickerSheet");
  });

  it("exports a stable enterprise-table barrel and composes shared chrome", () => {
    const footer = readSrc("components/exits/enterprise-table/EnterpriseTableFooter.tsx");
    expect(tableIndex).toContain("EnterpriseDataTable");
    expect(tableIndex).toContain("EnterpriseTableFooter");
    expect(tableIndex).toContain("EnterpriseTablePagination");
    expect(tableIndex).toContain("EnterpriseTableOutputActions");
    expect(dataTable).toContain("EnterpriseTableFooter");
    expect(dataTable).toContain("EnterpriseTableOutputActions");
    // Pagination is owned by the shared footer (not reimplemented in DataTable)
    expect(footer).toContain("EnterpriseTablePagination");
  });

  it("Design Studio Pickers mount production shared date/time components", () => {
    expect(studioPickers).toContain(
      'from "@/components/exits/date/ExitsDatePicker"',
    );
    expect(studioPickers).toContain(
      'from "@/components/exits/date/ExitsDateRangePicker"',
    );
    expect(studioPickers).toContain(
      'from "@/components/exits/date/ExitsTimePicker"',
    );
    expect(studioPickers).toContain(
      'from "@/components/exits/date/ExitsTimeWheel"',
    );
    expect(studioPickers).toContain(
      'from "@/components/exits/date/ExitsDateTimePicker"',
    );
    expect(studioPickers).toContain("<ExitsDatePicker");
    expect(studioPickers).toContain("<ExitsTimeWheel");
    expect(studioPickers).toContain("<ExitsDateTimePicker");
  });

  it("Design Studio Tables mount EnterpriseDataTable (not a Studio clone)", () => {
    expect(studioTables).toContain("EnterpriseDataTable");
    expect(studioTables).toContain('from "@/components/exits/enterprise-table"');
    expect(studioTables).not.toContain("studio-shadcn-table__pagination");
  });

  it("isolates Studio Appearance from production UI preferences storage", () => {
    expect(studioControls).toContain("Studio-only persistence");
    expect(studioControls).toContain("exits.design-studio.v1");
    expect(studioControls).not.toContain("exits.ui-preferences");
  });
});

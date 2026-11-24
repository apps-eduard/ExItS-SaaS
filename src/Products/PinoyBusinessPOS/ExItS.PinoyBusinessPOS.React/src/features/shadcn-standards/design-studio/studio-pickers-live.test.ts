import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../../..");

function read(rel: string): string {
  return readFileSync(resolve(root, rel), "utf8");
}

describe("Design Studio pickers / nav live components", () => {
  it("wires real shared pickers (not imitation markup)", () => {
    const section = read(
      "features/shadcn-standards/design-studio/StudioPickersSection.tsx",
    );
    expect(section).toContain("ExitsDatePicker");
    expect(section).toContain("ExitsDateRangePicker");
    expect(section).toContain("ExitsTimePicker");
    expect(section).toContain("ExitsTimeWheel");
    expect(section).toContain("ExitsDateTimePicker");
    expect(section).toContain("TimePickerSheet");
    expect(section).toContain("ExitsBreadcrumb");
    expect(section).toContain("ExitsTimeline");
    expect(section).toContain('from "@/components/shadcn/popover"');
    expect(section).not.toContain(">Pick</");
  });

  it("ships rolling ExitsTimeWheel with scroll-snap (not button-only lists)", () => {
    const wheel = read("components/exits/date/ExitsTimeWheel.tsx");
    const css = read("components/exits/date/exits-date-field.css");
    expect(wheel).toContain("exits-time-wheel__scroller");
    expect(wheel).toContain("AM");
    expect(wheel).toContain("PM");
    expect(css).toContain("scroll-snap-type: y mandatory");
    expect(css).toContain("scroll-snap-align: center");
  });

  it("mounts StudioPickersSection from Components", () => {
    const sections = read(
      "features/shadcn-standards/design-studio/StudioSections.tsx",
    );
    expect(sections).toContain("StudioPickersSection");
    expect(sections).toContain("ExitsBreadcrumb");
  });

  it("ships shared popover with Animate UI motion presets", () => {
    const popover = read("components/shadcn/popover.tsx");
    expect(popover).toContain("@animate-ui/react/primitives/radix-ui");
    expect(popover).toContain("exitsMenuTransition");
    expect(popover).toContain("--exs-radius-menu");
  });
});

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TABS_FAMILY_CONTENT_MOTION_DEFAULT,
  TABS_FAMILY_FILTER_CONTENT_MOTION_DEFAULT,
  TABS_FAMILY_HOVER_MOTION_DEFAULT,
  TABS_FAMILY_SELECTION_MOTION_DEFAULT,
  TABS_FAMILY_SELECTION_MS,
  TABS_FAMILY_HOVER_MS,
  TABS_FAMILY_CONTENT_MS,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import {
  TABS_NAVIGATION_DEFAULT_APPEARANCE,
  TABS_NAVIGATION_DEFAULT_INDICATOR,
  TABS_NAVIGATION_INDICATOR_THICKNESS_PX,
  TABS_NAVIGATION_GLOBAL_DEFAULT_COMMAND,
} from "@/features/ui-standards/tabs-navigation-global-default";
import {
  SEGMENTED_CONTROL_DEFAULT_APPEARANCE,
  SEGMENTED_CONTROL_DEFAULT_EQUAL_WIDTH,
  SEGMENTED_CONTROL_GLOBAL_DEFAULT_COMMAND,
} from "@/features/ui-standards/segmented-control-global-default";
import {
  FILTER_TABS_DEFAULT_APPEARANCE,
  FILTER_TABS_GLOBAL_DEFAULT_COMMAND,
  FILTER_TABS_WIDTH_MODE,
} from "@/features/ui-standards/filter-tabs-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Tabs family foundations (LOCKED)", () => {
  it("locks independent animation defaults", () => {
    expect(TABS_FAMILY_SELECTION_MOTION_DEFAULT).toBe("sliding");
    expect(TABS_FAMILY_HOVER_MOTION_DEFAULT).toBe("hover-glide");
    expect(TABS_FAMILY_CONTENT_MOTION_DEFAULT).toBe("fade");
    expect(TABS_FAMILY_FILTER_CONTENT_MOTION_DEFAULT).toBe("none");
    expect(TABS_FAMILY_SELECTION_MS.sliding).toBe(220);
    expect(TABS_FAMILY_HOVER_MS["hover-glide"]).toBe(160);
    expect(TABS_FAMILY_CONTENT_MS.fade).toBe(180);
  });

  it("locks Tabs · Segmented · Filter defaults", () => {
    expect(TABS_NAVIGATION_GLOBAL_DEFAULT_COMMAND).toContain("underline");
    expect(TABS_NAVIGATION_DEFAULT_APPEARANCE).toBe("underline");
    expect(TABS_NAVIGATION_DEFAULT_INDICATOR).toBe("bottom");
    expect(TABS_NAVIGATION_INDICATOR_THICKNESS_PX).toBe(2);
    expect(SEGMENTED_CONTROL_GLOBAL_DEFAULT_COMMAND).toContain("solid");
    expect(SEGMENTED_CONTROL_DEFAULT_APPEARANCE).toBe("solid");
    expect(SEGMENTED_CONTROL_DEFAULT_EQUAL_WIDTH).toBe(true);
    expect(FILTER_TABS_GLOBAL_DEFAULT_COMMAND).toContain("soft-solid");
    expect(FILTER_TABS_DEFAULT_APPEARANCE).toBe("soft-solid");
    expect(FILTER_TABS_WIDTH_MODE).toBe("content");
  });

  it("ships shared overflow + three Studio playgrounds", () => {
    const overflow = read("components/exits/ExitsTabOverflow.tsx");
    const overflowLock = read(
      "features/ui-standards/tab-overflow-global-default.ts",
    );
    const nav = read(
      "features/shadcn-standards/design-studio/studio-component-nav.ts",
    );
    const sections = read(
      "features/shadcn-standards/design-studio/StudioSections.tsx",
    );
    expect(overflow).toContain("exits-tab-overflow");
    expect(overflow).toContain("Scroll tabs forward");
    expect(overflow).toContain("scrollExitsTabIntoView");
    expect(overflow).toContain("isFirst");
    expect(overflow).toContain("isLast");
    expect(overflowLock).toContain(
      "ext tab-overflow center-fit active-scroll global-default",
    );
    expect(nav).toContain('"segmented-control"');
    expect(nav).toContain('"filter-tabs"');
    expect(sections).toContain("StudioTabsPlayground");
    expect(sections).toContain("StudioSegmentedControlPlayground");
    expect(sections).toContain("StudioFilterTabsPlayground");
  });

  it("wires Filter Tabs Soft Solid to primary-solid + white", () => {
    const css = read("components/exits/exits-filter-tabs.css");
    expect(css).toContain("--exs-primary-solid");
    expect(css).toContain('data-appearance="soft-solid"');
  });

  it("wires Segmented Solid to primary-solid + white", () => {
    const css = read("components/exits/exits-segmented-control.css");
    const comp = read("components/exits/ExitsSegmentedControl.tsx");
    expect(css).toContain("--exs-primary-solid");
    expect(comp).toContain("SEGMENTED_CONTROL_DEFAULT_APPEARANCE");
    expect(comp).toContain("appearance=");
  });

  it("routes Personal commerce Stores/Orders/Requests via Navigation Tabs underline", () => {
    const commerce = read(
      "features/customer-ordering/PersonalCommerceSegmentNav.tsx",
    );
    const navCss = read("components/exits/exits-tabs-navigation.css");
    expect(commerce).toContain('appearance="underline"');
    expect(commerce).toContain('align="equal"');
    expect(commerce).toContain("selectionMotion=\"sliding\"");
    expect(commerce).not.toContain("ExitsSegmentedControl");
    expect(commerce).toContain("navigate(to)");
    expect(navCss).toContain('data-nav-appearance="underline"');
    expect(navCss).toContain("--exs-primary");
  });
});

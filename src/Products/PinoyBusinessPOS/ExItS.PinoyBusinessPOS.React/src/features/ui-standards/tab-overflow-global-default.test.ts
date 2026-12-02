import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TAB_OVERFLOW_ACTIVE_EDGE_PAD_PX,
  TAB_OVERFLOW_ACTIVE_SCROLL,
  TAB_OVERFLOW_CHEVRON_WIDTH,
  TAB_OVERFLOW_FIT_ALIGN,
  TAB_OVERFLOW_GLOBAL_DEFAULT_COMMAND,
  TAB_OVERFLOW_OVERFLOW_ALIGN,
  TAB_OVERFLOW_SHARED_COMPONENT,
} from "@/features/ui-standards/tab-overflow-global-default";

const root = resolve(__dirname, "..", "..");
const read = (rel: string) => readFileSync(resolve(root, rel), "utf8");

describe("tab-overflow-global-default", () => {
  it("locks center-fit + active-scroll contract", () => {
    expect(TAB_OVERFLOW_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext tab-overflow center-fit active-scroll global-default",
    );
    expect(TAB_OVERFLOW_SHARED_COMPONENT).toBe("ExitsTabOverflow");
    expect(TAB_OVERFLOW_FIT_ALIGN).toBe("center");
    expect(TAB_OVERFLOW_OVERFLOW_ALIGN).toBe("start");
    expect(TAB_OVERFLOW_ACTIVE_SCROLL).toBe("first-last-middle");
    expect(TAB_OVERFLOW_ACTIVE_EDGE_PAD_PX).toBe(12);
    expect(TAB_OVERFLOW_CHEVRON_WIDTH).toBe("1.75rem");
  });

  it("centralizes first/last/middle scroll + reduced motion in ExitsTabOverflow", () => {
    const overflow = read("components/exits/ExitsTabOverflow.tsx");
    const css = read("components/exits/exits-tab-overflow.css");
    expect(overflow).toContain("scrollExitsTabIntoView");
    expect(overflow).toContain("prefers-reduced-motion");
    expect(overflow).toContain("isFirst");
    expect(overflow).toContain("isLast");
    expect(overflow).toContain("activeScroll");
    expect(overflow).toContain("data-reserved");
    expect(css).toContain('data-overflowing="false"');
    expect(css).toContain("justify-content: center");
    expect(css).toContain("scroll-snap-type: none");
    expect(css).toContain('data-reserved="true"');
  });

  it("wires Filter · Nav · Segmented fit to the shared foundation", () => {
    const filter = read("components/exits/ExitsFilterTabs.tsx");
    const tabs = read("components/shadcn/tabs.tsx");
    const segmented = read("components/exits/ExitsSegmentedControl.tsx");
    expect(filter).toContain("ExitsTabOverflow");
    expect(filter).toContain("activeScroll={!fitHost}");
    expect(tabs).toContain("ExitsTabOverflow");
    expect(tabs).toContain("activeScroll");
    expect(segmented).toContain("ExitsTabOverflow");
    expect(segmented).toContain("fitContent");
    expect(segmented).toContain('data-slot="segmented-tab"');
  });
});

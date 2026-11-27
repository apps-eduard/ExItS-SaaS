import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("ExitsNavActiveIndicator", () => {
  const component = read("components/exits/ExitsNavActiveIndicator.tsx");
  const css = read("components/exits/exits-nav-active-indicator.css");
  const sidebar = read("features/personal/home-v3/PersonalHomeV3Sidebar.tsx");

  it("exports one shared ring + 16px slot primitive", () => {
    expect(component).toContain("export function ExitsNavActiveIndicator");
    expect(component).toContain("export function ExitsNavIndicatorSlot");
    expect(css).toContain("width: 14px");
    expect(css).toContain("width: 6px");
    expect(css).toContain("inset 0 0 0 1.5px");
    expect(css).toContain("flex: 0 0 16px");
  });

  it("is the only active-ring implementation used by PersonalHomeV3Sidebar", () => {
    expect(sidebar).toContain("ExitsNavActiveIndicator");
    expect(sidebar).toContain("ExitsNavIndicatorSlot");
    expect(sidebar).not.toContain("home-v3-sidebar__active-dot");
    expect(sidebar).toContain('layoutId="home-v3-main-ring"');
    expect(sidebar).toContain("layoutId={`home-v3-sub-ring-${groupId}`}");
  });
});

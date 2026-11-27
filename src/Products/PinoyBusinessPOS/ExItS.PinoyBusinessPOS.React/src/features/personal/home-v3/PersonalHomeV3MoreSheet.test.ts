import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Personal More → shared SideNav drawer", () => {
  it("More sheet hosts PersonalHomeV3Sidebar drawer presentation (not Bottom Sheet)", () => {
    const more = read("features/personal/home-v3/PersonalHomeV3MoreSheet.tsx");
    expect(more).toContain('side="left"');
    expect(more).toContain("PersonalHomeV3Sidebar");
    expect(more).toContain('presentation="drawer"');
    expect(more).toContain('data-testid="home-v3-more-sheet"');
    expect(more).not.toContain('side="bottom"');
    expect(more).not.toContain('side="right"');
  });

  it("PersonalShell toggles More without route change and keeps shell ownership", () => {
    const shell = read("features/personal/PersonalShell.tsx");
    expect(shell).toContain("PersonalHomeV3MoreSheet");
    expect(shell).toContain("PersonalHomeV3Sidebar");
    expect(shell).toContain("moreExpanded={moreOpen}");
    expect(shell).toContain("setMoreOpen((open) => !open)");
  });

  it("Sidebar supports rail + drawer presentations from one component", () => {
    const sidebar = read("features/personal/home-v3/PersonalHomeV3Sidebar.tsx");
    expect(sidebar).toContain('presentation = "rail"');
    expect(sidebar).toContain('presentation === "drawer"');
    expect(sidebar).toContain("onNavigate");
    expect(sidebar).toContain("ExitsNavActiveIndicator");
  });
});

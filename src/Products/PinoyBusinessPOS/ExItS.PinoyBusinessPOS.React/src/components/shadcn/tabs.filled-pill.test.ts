import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("shared Tabs filled-pill appearance", () => {
  const tabs = read("components/shadcn/tabs.tsx");
  const studio = read("features/shadcn-standards/design-studio/StudioSections.tsx");

  it("keeps Animate UI Radix Tabs (no parallel Tabs component)", () => {
    expect(tabs).toContain("@animate-ui/react/primitives/radix-ui");
    expect(tabs).toContain("appearance?: TabsListAppearance");
    expect(tabs).toContain('"filled-pill"');
    expect(tabs).toContain("exitsTween.nav");
    expect(tabs).toContain("data-appearance");
    expect(tabs).toContain("bg-primary");
    expect(tabs).toContain("text-primary-foreground");
    expect(tabs).toContain("exits-tabs-list--filled-pill");
    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toContain("exits-tabs-list--filled-pill");
    expect(ds).toContain("--exs-primary-soft");
  });

  it("does not default the shared Tabs list to filled-pill", () => {
    expect(tabs).toMatch(/appearance:\s*\{\s*default:\s*""/);
    expect(tabs).toContain('appearance = "default"');
  });

  it("Personal Home To-do tabs use shared filled-pill + TabsContent", () => {
    const home = read("features/personal/home-v3/PersonalHomeV3Page.tsx");
    expect(home).toContain('from "@/components/shadcn/tabs"');
    expect(home).toContain("TabsContent");
    expect(home).toContain('appearance="filled-pill"');
    expect(home).not.toContain("@animate-ui/react");
    expect(home).toContain('data-testid="personal-home-v3-todo-view-all"');
    expect(home).not.toContain("todoAgendaTabHref");
  });

  it("Design Studio mounts the real filled-pill Tabs example", () => {
    const playground = read(
      "features/shadcn-standards/design-studio/StudioTabsPlayground.tsx",
    );
    expect(studio).toContain("StudioTabsPlayground");
    expect(playground).toContain('appearance="filled-pill"');
    expect(playground).toContain('data-testid="studio-tabs-filled-pill"');
    expect(playground).toContain('data-testid="studio-tabs-filled-pill-scrollable"');
    expect(playground).toContain("scrollable");
    expect(playground).toContain('from "@/components/shadcn/tabs"');
  });

  it("supports scrollable track+viewport without changing default equal-width pills", () => {
    expect(tabs).toContain("scrollable = false");
    expect(tabs).toContain('data-scrollable="true"');
    expect(tabs).toContain("exits-tabs-scroll-track");
    expect(tabs).toContain("exits-tabs-scroll-viewport");
    expect(tabs).toContain("ExitsTabOverflow");
    expect(tabs).toContain("activeScroll");
    expect(tabs).toContain("[touch-action:pan-x]");
    expect(tabs).toContain("group-data-[scrollable=true]/tabs-list:!flex-none");
    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toContain('data-slot="tabs-scroll-track"');
    expect(ds).toContain("exits-tabs-scroll-viewport");
    expect(ds).toContain("touch-action: pan-x");
    expect(ds).toContain("overflow-x: auto !important");
    expect(ds).toContain("height: 40px");
    expect(ds).toContain("padding: 4px !important");
    expect(ds).toContain("height: 32px !important");
    expect(ds).toContain("height: 100% !important");
  });
});

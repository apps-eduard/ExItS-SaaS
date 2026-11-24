import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("shared Tabs filled-pill appearance", () => {
  const tabs = read("components/shadcn/tabs.tsx");
  const home = read("features/personal/home-v2/PersonalHomeV2Page.tsx");
  const studio = read("features/shadcn-standards/design-studio/StudioSections.tsx");
  const homeCss = read("features/personal/home-v2/personal-home-v2.css");

  it("keeps Animate UI Radix Tabs (no parallel Tabs component)", () => {
    expect(tabs).toContain('@animate-ui/react/primitives/radix-ui');
    expect(tabs).toContain('appearance?: TabsListAppearance');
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

  it("Home V2 To-do tabs use shared filled-pill (not a page-local Tabs)", () => {
    expect(home).toContain('from "@/components/shadcn/tabs"');
    expect(home).toContain('appearance="filled-pill"');
    expect(home).not.toContain("@animate-ui/react");
    expect(homeCss).not.toMatch(
      /todo-tabs \[data-slot="tabs-trigger"\]\[data-state="active"\]/,
    );
  });

  it("Design Studio mounts the real filled-pill Tabs example", () => {
    expect(studio).toContain('appearance="filled-pill"');
    expect(studio).toContain('data-testid="studio-tabs-filled-pill"');
    expect(studio).toContain('from "@/components/shadcn/tabs"');
  });
});

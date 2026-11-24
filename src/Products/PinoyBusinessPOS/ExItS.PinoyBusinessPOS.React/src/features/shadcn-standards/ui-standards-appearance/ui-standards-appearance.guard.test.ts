import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("UI Standards Appearance global host", () => {
  const host = read(
    "features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceHost.tsx",
  );
  const trigger = read(
    "features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceTrigger.tsx",
  );
  const drawer = read("features/shadcn-standards/design-studio/AppearanceDrawer.tsx");
  const shell = read("features/shadcn-standards/design-studio/DesignStudioShell.tsx");
  const topbar = read("features/shadcn-standards/design-studio/DesignStudioTopbar.tsx");
  const home = read("features/personal/home-v2/PersonalHomeV2Page.tsx");
  const concepts = read(
    "features/shadcn-standards/personal-concepts/PersonalConceptsPage.tsx",
  );
  const router = read("app/router.tsx");

  it("keeps one shared trigger icon (sliders-horizontal) and DEV-only host", () => {
    expect(trigger).toContain("SlidersHorizontal");
    expect(trigger).toContain('aria-label="UI Standards"');
    expect(trigger).toContain("import.meta.env.DEV");
    expect(host).toContain("import.meta.env.DEV");
    expect(host).toContain("AppearanceDrawer");
    expect(host).toContain("DesignStudioControlsProvider");
  });

  it("reuses Design Studio AppearanceDrawer and studio controls (no parallel state)", () => {
    expect(drawer).toContain("useDesignStudioControls");
    expect(drawer).toContain("DESIGN_STUDIO_HREF");
    expect(drawer).toContain("Open Design Studio");
    expect(drawer).toContain("<DrawerTitle>UI Standards</DrawerTitle>");
    expect(drawer).toContain("@/components/shadcn/drawer");
    expect(drawer).toContain("appearance-drawer.css");
    expect(drawer).not.toContain("@/components/shadcn/sheet");
    expect(host).toContain('from "@/features/shadcn-standards/design-studio/AppearanceDrawer"');
    expect(topbar).not.toContain("AppearanceDrawer");
    expect(topbar).toContain("UiStandardsAppearanceTrigger");
  });

  it("mounts host once in Design Studio and Shadcn DEV surfaces", () => {
    expect(shell).toContain("UiStandardsAppearanceHost");
    expect(home).toContain("UiStandardsAppearanceHost");
    expect(home).toContain("provideControls");
    expect(home).toContain("floatingTrigger");
    expect(concepts).toContain("UiStandardsAppearanceHost");
    expect(router).toContain("import.meta.env.DEV");
    expect(router).toContain("PersonalHomeV2Page");
  });

  it("strips Personal Home V2 and concepts from production router branches", () => {
    expect(router).toMatch(
      /const PersonalHomeV2Page = import\.meta\.env\.DEV\s*\?\s*lazy/,
    );
    expect(router).toMatch(
      /const PersonalConceptsPage = import\.meta\.env\.DEV\s*\?\s*lazy/,
    );
  });
});

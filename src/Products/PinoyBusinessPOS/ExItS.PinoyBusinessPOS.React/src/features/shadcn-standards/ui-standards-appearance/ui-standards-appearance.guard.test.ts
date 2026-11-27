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
  const home = read("features/personal/home-v3/PersonalHomeV3Page.tsx");
  const personalShell = read("features/personal/PersonalShell.tsx");
  const greetingBar = read("features/personal/PersonalHomeGreetingBar.tsx");
  const concepts = read(
    "features/shadcn-standards/personal-concepts/PersonalConceptsPage.tsx",
  );
  const router = read("app/router.tsx");
  const motionSheet = read("components/exits/ExitsMotionSheet.tsx");

  it("keeps one shared trigger icon (sliders-horizontal) and DEV-only host", () => {
    expect(trigger).toContain("SlidersHorizontal");
    expect(trigger).toContain('aria-label="Preferences"');
    expect(trigger).toContain(">Preferences<");
    expect(trigger).toContain("import.meta.env.DEV");
    expect(host).toContain("import.meta.env.DEV");
    expect(host).toContain("AppearanceDrawer");
    expect(host).toContain("DesignStudioControlsProvider");
  });

  it("reuses Appearance Preferences via ExitsMotionSheet (no parallel state)", () => {
    expect(drawer).toContain("useDesignStudioControls");
    expect(drawer).toContain("DESIGN_STUDIO_HREF");
    expect(drawer).toContain("Open Design Studio");
    expect(drawer).toContain('title="Appearance Preferences"');
    expect(drawer).toContain("ExitsMotionSheet");
    expect(drawer).toContain("appearance-drawer.css");
    expect(drawer).not.toContain("@/components/shadcn/sheet");
    expect(drawer).not.toContain("@/components/shadcn/drawer");
    expect(drawer).not.toContain("Animated theme");
    expect(drawer).not.toContain("ExitsThemeToggler");
    expect(drawer).toContain("AppearancePrimaryColorSelector");
    expect(drawer).toContain("Choose your preferred button, field and badge shapes.");
    expect(drawer).toContain("Preview changes apply temporarily");
    expect(motionSheet).toContain("useDragControls");
    expect(motionSheet).toContain("EXITS_MOTION_SHEET_DISMISS_PX");
    expect(host).toContain('from "@/features/shadcn-standards/design-studio/AppearanceDrawer"');
    expect(topbar).not.toContain("AppearanceDrawer");
    expect(topbar).toContain("UiStandardsAppearanceTrigger");
  });

  it("mounts host once in Design Studio and Shadcn DEV surfaces", () => {
    expect(shell).toContain("UiStandardsAppearanceHost");
    expect(home).not.toContain("UiStandardsAppearanceHost");
    expect(home).not.toContain("floatingTrigger");
    expect(personalShell).toContain("UiStandardsAppearanceHost");
    expect(personalShell).toContain("provideControls");
    expect(personalShell).toContain("seedFromPreferences");
    expect(personalShell).not.toContain("floatingTrigger");
    expect(greetingBar).toContain("UiStandardsAppearanceTrigger");
    expect(concepts).toContain("UiStandardsAppearanceHost");
    expect(router).toContain("import.meta.env.DEV");
  });

  it("keeps Design Studio / concepts DEV-only while Personal Home ships in production", () => {
    expect(router).toMatch(
      /const PersonalConceptsPage = import\.meta\.env\.DEV\s*\?\s*lazy/,
    );
    expect(router).toContain('path: "home", element: <PersonalHomePage />');
    expect(router).not.toContain("PersonalHomeV2Page");
  });
});

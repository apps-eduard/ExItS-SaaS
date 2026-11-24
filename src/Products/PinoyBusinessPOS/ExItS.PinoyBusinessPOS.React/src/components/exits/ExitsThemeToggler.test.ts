import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("ExitsThemeToggler", () => {
  it("uses Animate UI ThemeToggler through a shared ExItS wrapper", () => {
    const src = read("components/exits/ExitsThemeToggler.tsx");
    expect(src).toContain("@animate-ui/react/primitives/effects/theme-toggler");
    expect(src).toContain("ThemeToggler");
    expect(src).toContain("data-exs-theme");
    expect(src).toContain("exitsTween.normal");
  });

  it("Home V2 and Design Studio mount the shared toggler", () => {
    const home = read("features/personal/home-v2/PersonalHomeV2Page.tsx");
    const drawer = read("features/shadcn-standards/design-studio/AppearanceDrawer.tsx");
    expect(home).toContain("ExitsThemeToggler");
    expect(home).toContain('data-testid="personal-home-v2-theme-toggler"');
    expect(home).toContain("usePreferences");
    expect(drawer).toContain("ExitsThemeToggler");
    expect(drawer).toContain('data-testid="studio-theme-toggler"');
  });
});

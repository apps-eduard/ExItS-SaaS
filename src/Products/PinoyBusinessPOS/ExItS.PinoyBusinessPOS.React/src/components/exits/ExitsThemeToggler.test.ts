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
    expect(src).toContain('cycle = "light-dark-system"');
    expect(src).toContain("CYCLE_LIGHT_DARK");
  });

  it("Personal Home greeting uses light/dark only; Appearance Preferences uses Theme segmented control", () => {
    const greeting = read("features/personal/PersonalHomeGreetingBar.tsx");
    const drawer = read("features/shadcn-standards/design-studio/AppearanceDrawer.tsx");
    expect(greeting).toContain("ExitsThemeToggler");
    expect(greeting).toContain('cycle="light-dark"');
    expect(greeting).toContain('data-testid="personal-home-v3-theme-toggler"');
    expect(drawer).not.toContain("ExitsThemeToggler");
    expect(drawer).not.toContain("Animated theme");
    expect(drawer).toContain('label="Theme"');
    expect(drawer).toContain("StudioSegmentedControl");
  });
});

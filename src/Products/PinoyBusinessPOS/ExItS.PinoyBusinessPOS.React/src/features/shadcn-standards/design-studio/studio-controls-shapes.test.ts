import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { STUDIO_CONTROLS_DEFAULTS } from "@/features/shadcn-standards/design-studio/studio-controls";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Design Studio shape controls persistence", () => {
  it("defaults match Reset Defaults contract", () => {
    expect(STUDIO_CONTROLS_DEFAULTS.buttonShape).toBe("soft");
    expect(STUDIO_CONTROLS_DEFAULTS.fieldShape).toBe("soft");
    expect(STUDIO_CONTROLS_DEFAULTS.badgeShape).toBe("pill");
    expect(STUDIO_CONTROLS_DEFAULTS.cardShape).toBe("soft");
    expect(STUDIO_CONTROLS_DEFAULTS.overlayShape).toBe("soft");
  });

  it("replaces the global corner-radius slider with five shape settings", () => {
    const drawer = read("features/shadcn-standards/design-studio/AppearanceDrawer.tsx");
    expect(drawer).toContain("Component Shapes");
    expect(drawer).toContain("Buttons");
    expect(drawer).toContain("Inputs & Selects");
    expect(drawer).toContain("Badges");
    expect(drawer).toContain("Cards");
    expect(drawer).toContain("Dialogs & Sheets");
    expect(drawer).not.toContain("Corner radius");
    expect(drawer).not.toContain("Slider");
    expect(drawer).not.toContain("setRadiusRem");
  });

  it("migrates legacy radiusRem without competing systems", () => {
    const controls = read("features/shadcn-standards/design-studio/studio-controls.tsx");
    expect(controls).toContain("radiusRem");
    expect(controls).toContain("buttonShape");
    expect(controls).toContain("fieldShape");
    expect(controls).toContain("badgeShape");
    expect(controls).toContain("cardShape");
    expect(controls).toContain("overlayShape");
    expect(controls).not.toContain("setRadiusRem");
    expect(controls).not.toContain("applyPrimaryColor");
    expect(controls).not.toContain("applyStudioTheme");
  });

  it("applies centralized shape tokens in the Design Studio shell", () => {
    const shell = read("features/shadcn-standards/design-studio/DesignStudioShell.tsx");
    expect(shell).toContain("buildStudioShapeCssVars");
    expect(shell).toContain("applyStudioDesignSystemDocument");
    expect(shell).toContain("data-exits-design-system");
    expect(shell).toContain("data-exs-theme");
    expect(shell).toContain("data-exs-primary");
    expect(shell).toContain("data-button-shape");
    expect(shell).toContain("data-overlay-shape");

    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toContain("--exs-radius-button");
    expect(ds).toContain("--exs-radius-field");
    expect(ds).toContain("--exs-radius-badge");
    expect(ds).toContain("--exs-radius-card");
    expect(ds).toContain("--exs-radius-overlay");
    expect(ds).toContain('data-side="bottom"');
  });
});

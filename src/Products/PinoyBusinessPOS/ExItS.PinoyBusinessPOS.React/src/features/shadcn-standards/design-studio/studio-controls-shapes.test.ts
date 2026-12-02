import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { STUDIO_CONTROLS_DEFAULTS } from "@/features/shadcn-standards/design-studio/studio-controls";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Design Studio shape controls persistence", () => {
  it("defaults match Reset Defaults contract (global shapes only)", () => {
    expect(STUDIO_CONTROLS_DEFAULTS.buttonShape).toBe("soft");
    expect(STUDIO_CONTROLS_DEFAULTS.fieldShape).toBe("soft");
    expect(STUDIO_CONTROLS_DEFAULTS.badgeShape).toBe("pill");
    expect(STUDIO_CONTROLS_DEFAULTS.size).toBe("md");
    expect(STUDIO_CONTROLS_DEFAULTS.density).toBe("comfortable");
    expect(STUDIO_CONTROLS_DEFAULTS).not.toHaveProperty("cardShape");
    expect(STUDIO_CONTROLS_DEFAULTS).not.toHaveProperty("overlayShape");
  });

  it("Appearance exposes only Button / Field / Badge global shapes (no size/density)", () => {
    const drawer = read("features/shadcn-standards/design-studio/AppearanceDrawer.tsx");
    expect(drawer).toContain("Component Shapes");
    expect(drawer).toContain("Buttons");
    expect(drawer).toContain("Inputs & Selects");
    expect(drawer).toContain("Badges");
    expect(drawer).not.toContain('label="Component size"');
    expect(drawer).not.toContain('label="Density"');
    expect(drawer).toContain("Choose your preferred button, field and badge shapes.");
    expect(drawer).not.toContain('label="Cards"');
    expect(drawer).not.toContain("Dialogs & Sheets");
    expect(drawer).not.toContain("setCardShape");
    expect(drawer).not.toContain("setOverlayShape");
    expect(drawer).not.toContain("setSize");
    expect(drawer).not.toContain("setDensity");
    expect(drawer).not.toContain("Corner radius");
    expect(drawer).not.toContain("Slider");
    expect(drawer).not.toContain("setRadiusRem");
  });

  it("migrates legacy radiusRem and ignores retired size/density/Card/Overlay globals", () => {
    const controls = read("features/shadcn-standards/design-studio/studio-controls.tsx");
    expect(controls).toContain("radiusRem");
    expect(controls).toContain("buttonShape");
    expect(controls).toContain("fieldShape");
    expect(controls).toContain("badgeShape");
    expect(controls).toContain("_retiredCardShape");
    expect(controls).toContain("_retiredOverlayShape");
    expect(controls).toContain("_retiredSize");
    expect(controls).toContain("_retiredDensity");
    expect(controls).toContain("DESIGN_SYSTEM_STUDIO_SIZE");
    expect(controls).toContain("DESIGN_SYSTEM_STUDIO_DENSITY");
    expect(controls).not.toContain("setCardShape");
    expect(controls).not.toContain("setOverlayShape");
    expect(controls).not.toContain("setSize:");
    expect(controls).not.toContain("setDensity:");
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
    expect(shell).not.toContain("data-card-shape");
    expect(shell).not.toContain("data-overlay-shape");

    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toContain("--exs-radius-button");
    expect(ds).toContain("--exs-radius-field");
    expect(ds).toContain("--exs-radius-badge");
    expect(ds).toContain("--exs-radius-card");
    expect(ds).toContain("--exs-radius-container");
    expect(ds).toContain("--exs-radius-overlay");
    expect(ds).toContain('data-side="bottom"');
    expect(ds).toContain('[data-control-shape="pill"]');
  });

  it("Home V3 cards use container/card tokens — not Button radius", () => {
    const css = read("features/personal/home-v3/personal-home-v3-page.css");
    const qaCss = read("components/exits/exits-quick-actions.css");
    expect(css).toContain("--hv3-radius: var(--exs-radius-card");
    expect(css).toContain("--hv3-radius-sm: var(--exs-radius-container");
    expect(css).not.toMatch(/--hv3-radius-sm:\s*var\(--exs-radius-button/);
    expect(qaCss).toContain(
      "border-radius: var(--exs-radius-button, 0.75rem);",
    );
    expect(qaCss).toMatch(
      /\.exits-quick-actions__icon[^}]*border-radius:\s*var\(--exs-radius-button/s,
    );
    expect(css).toMatch(
      /\.home-v3-finance-card\s*\{[^}]*border-radius:\s*var\(--hv3-radius\)/s,
    );
  });
});

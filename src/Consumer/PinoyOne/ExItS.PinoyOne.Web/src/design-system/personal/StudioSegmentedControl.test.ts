import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  buildStudioShapeCssVars,
  STUDIO_SHAPE_DEFAULTS,
  STUDIO_SHAPE_PX,
  studioShapeCssValue,
} from "@/design-system/personal/studio-shapes";

const root = join(dirname(fileURLToPath(import.meta.url)));

function read(name: string) {
  return readFileSync(join(root, name), "utf8");
}

describe("StudioSegmentedControl primary selected state", () => {
  it("uses shared component from AppearanceDrawer", () => {
    const drawer = read("../../design-studio/design-studio/AppearanceDrawer.tsx");
    expect(drawer).toContain("StudioSegmentedControl");
    expect(drawer).not.toContain("exitsSpring");
    expect(drawer).not.toContain("layoutId={`exits-appearance-seg-");
  });

  it("locks selected pill to --exs-primary tokens (not hardcoded palette hex)", () => {
    const css = read("appearance-drawer.css");
    expect(css).toContain("background: var(--exs-primary, var(--primary))");
    expect(css).toContain("color: var(--exs-primary-foreground, var(--primary-foreground))");
    expect(css).not.toMatch(/\.exits-appearance__segment-pill[^{]*\{[^}]*#1d4ed8/);
  });

  it("re-exports shared ExitsSegmentedControl with sliding selection + reduced motion", () => {
    const reexport = read("StudioSegmentedControl.tsx");
    expect(reexport).toContain("ExitsSegmentedControl");
    const shared = readFileSync(
      join(root, "../../components/exits/ExitsSegmentedControl.tsx"),
      "utf8",
    );
    expect(shared).toContain("tabsFamilySelectionTween");
    expect(shared).toContain("useReducedMotion");
    expect(shared).toContain('role="radiogroup"');
  });
});

describe("StudioSegmentedControl Button shape binding", () => {
  it("authoritative Standard / Soft / Pill control radii come from studio-shapes", () => {
    expect(STUDIO_SHAPE_PX.control.standard).toBe(6);
    expect(STUDIO_SHAPE_PX.control.soft).toBe(12);
    expect(STUDIO_SHAPE_PX.control.pill).toBe(9999);
    expect(studioShapeCssValue("button", "standard")).toBe("0.375rem");
    expect(studioShapeCssValue("button", "soft")).toBe("0.75rem");
    expect(studioShapeCssValue("button", "pill")).toBe("9999px");
  });

  it("segment track, button, and pill use --exs-radius-button only (not field)", () => {
    const css = read("appearance-drawer.css");
    const segmentBlock = css.slice(
      css.indexOf(".exits-appearance__segment {"),
      css.indexOf(".exits-appearance__segment-label"),
    );
    expect(segmentBlock).toContain("border-radius: var(--exs-radius-button");
    expect(segmentBlock).not.toContain("--exs-radius-field");
    expect(segmentBlock).not.toContain("rounded-full");
    expect(segmentBlock).not.toContain("9999px");
    expect((segmentBlock.match(/--exs-radius-button/g) ?? []).length).toBeGreaterThanOrEqual(3);
  });

  it("buttonShape updates --exs-radius-button while Card/Container/Overlay stay semantic Soft", () => {
    const soft = buildStudioShapeCssVars({
      buttonShape: "soft",
      fieldShape: "standard",
      badgeShape: "pill",
    });
    const pill = buildStudioShapeCssVars({
      buttonShape: "pill",
      fieldShape: "standard",
      badgeShape: "pill",
      cardShape: "pill",
      overlayShape: "pill",
    });
    const standard = buildStudioShapeCssVars({
      buttonShape: "standard",
      fieldShape: "standard",
      badgeShape: "pill",
    });
    expect(soft["--exs-radius-button"]).toBe("0.75rem");
    expect(pill["--exs-radius-button"]).toBe("9999px");
    expect(standard["--exs-radius-button"]).toBe("0.375rem");
    expect(soft["--exs-radius-field"]).toBe(standard["--exs-radius-field"]);
    expect(soft["--exs-radius-field"]).not.toBe(soft["--exs-radius-button"]);
    expect(pill["--exs-radius-card"]).toBe(soft["--exs-radius-card"]);
    expect(pill["--exs-radius-container"]).toBe(soft["--exs-radius-container"]);
    expect(pill["--exs-radius-container"]).toBe("0.75rem");
    expect(pill["--exs-radius-overlay"]).toBe(soft["--exs-radius-overlay"]);
  });

  it("Reset Defaults restores button Soft so segments follow Soft radius", () => {
    expect(STUDIO_SHAPE_DEFAULTS.button).toBe("soft");
    const vars = buildStudioShapeCssVars({
      buttonShape: STUDIO_SHAPE_DEFAULTS.button,
      fieldShape: STUDIO_SHAPE_DEFAULTS.field,
      badgeShape: STUDIO_SHAPE_DEFAULTS.badge,
    });
    expect(vars["--exs-radius-button"]).toBe(studioShapeCssValue("button", "soft"));
  });
});

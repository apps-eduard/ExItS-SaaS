import { describe, expect, it } from "vitest";
import {
  buildStudioShapeCssVars,
  EXS_RADIUS_MENU,
  isStudioShape,
  STUDIO_SHAPE_DEFAULTS,
  STUDIO_SHAPE_PX,
  studioShapeCssValue,
} from "@/features/shadcn-standards/design-studio/studio-shapes";

describe("studio component shapes", () => {
  it("locks independent Standard / Soft / Pill ladders", () => {
    expect(STUDIO_SHAPE_PX.control.standard).toBe(6);
    expect(STUDIO_SHAPE_PX.control.soft).toBe(12);
    expect(STUDIO_SHAPE_PX.control.pill).toBe(9999);
    expect(STUDIO_SHAPE_PX.card.pill).toBe(28);
    expect(STUDIO_SHAPE_PX.overlay.soft).toBe(20);
    expect(STUDIO_SHAPE_PX.overlay.pill).toBe(32);
  });

  it("defaults match Appearance Reset contract", () => {
    expect(STUDIO_SHAPE_DEFAULTS).toEqual({
      button: "soft",
      field: "soft",
      badge: "pill",
      card: "soft",
      overlay: "soft",
    });
  });

  it("maps categories to independent CSS values", () => {
    expect(studioShapeCssValue("button", "standard")).toBe("0.375rem");
    expect(studioShapeCssValue("field", "soft")).toBe("0.75rem");
    expect(studioShapeCssValue("badge", "pill")).toBe("9999px");
    expect(studioShapeCssValue("card", "pill")).toBe("1.75rem");
    expect(studioShapeCssValue("overlay", "soft")).toBe("1.25rem");
  });

  it("builds centralized --exs-radius-* CSS variables", () => {
    const vars = buildStudioShapeCssVars({
      buttonShape: "pill",
      fieldShape: "standard",
      badgeShape: "soft",
      cardShape: "pill",
      overlayShape: "standard",
    });
    expect(vars["--exs-radius-button"]).toBe("9999px");
    expect(vars["--exs-radius-field"]).toBe("0.375rem");
    expect(vars["--exs-radius-badge"]).toBe("0.75rem");
    expect(vars["--exs-radius-card"]).toBe("1.75rem");
    expect(vars["--exs-radius-overlay"]).toBe("0.5rem");
    expect(vars["--exs-radius-menu"]).toBe(EXS_RADIUS_MENU);
    expect(vars["--studio-radius"]).toBe(vars["--exs-radius-card"]);
    expect(vars["--radius"]).toBe(vars["--exs-radius-field"]);
  });

  it("keeps button and card shapes independent", () => {
    const vars = buildStudioShapeCssVars({
      buttonShape: "pill",
      fieldShape: "soft",
      badgeShape: "pill",
      cardShape: "standard",
      overlayShape: "soft",
    });
    expect(vars["--exs-radius-button"]).not.toBe(vars["--exs-radius-card"]);
    expect(isStudioShape("pill")).toBe(true);
    expect(isStudioShape("round")).toBe(false);
  });

  it("keeps select menu radius Soft when Field is Pill", () => {
    const vars = buildStudioShapeCssVars({
      buttonShape: "soft",
      fieldShape: "pill",
      badgeShape: "pill",
      cardShape: "soft",
      overlayShape: "soft",
    });
    expect(vars["--exs-radius-field"]).toBe("9999px");
    expect(vars["--exs-radius-menu"]).toBe("0.6875rem");
    expect(vars["--exs-radius-menu"]).not.toBe(vars["--exs-radius-field"]);
  });
});

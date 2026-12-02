import { describe, expect, it } from "vitest";
import {
  buildStudioShapeCssVars,
  EXS_RADIUS_CONTAINER,
  EXS_RADIUS_FINANCIAL,
  EXS_RADIUS_MENU,
  EXS_RADIUS_OPTION,
  EXS_RADIUS_SIDENAV,
  isStudioShape,
  SEMANTIC_CARD_SHAPE,
  SEMANTIC_OVERLAY_SHAPE,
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
    expect(STUDIO_SHAPE_PX.overlay.soft).toBe(24);
    expect(STUDIO_SHAPE_PX.overlay.pill).toBe(32);
  });

  it("defaults match Appearance Reset contract", () => {
    expect(STUDIO_SHAPE_DEFAULTS).toEqual({
      button: "soft",
      field: "soft",
      badge: "pill",
      card: SEMANTIC_CARD_SHAPE,
      overlay: SEMANTIC_OVERLAY_SHAPE,
    });
  });

  it("maps categories to independent CSS values", () => {
    expect(studioShapeCssValue("button", "standard")).toBe("0.375rem");
    expect(studioShapeCssValue("field", "soft")).toBe("0.75rem");
    expect(studioShapeCssValue("badge", "pill")).toBe("9999px");
    expect(studioShapeCssValue("card", "pill")).toBe("1.75rem");
    expect(studioShapeCssValue("overlay", "soft")).toBe("1.5rem");
  });

  it("builds global Button/Field/Badge vars and keeps Card/Overlay semantic Soft", () => {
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
    expect(vars["--exs-radius-card"]).toBe(studioShapeCssValue("card", SEMANTIC_CARD_SHAPE));
    expect(vars["--exs-radius-container"]).toBe(EXS_RADIUS_CONTAINER);
    expect(vars["--exs-radius-container"]).toBe("0.75rem");
    expect(vars["--exs-radius-overlay"]).toBe(
      studioShapeCssValue("overlay", SEMANTIC_OVERLAY_SHAPE),
    );
    expect(vars["--exs-radius-menu"]).toBe(EXS_RADIUS_MENU);
    expect(vars["--exs-radius-option"]).toBe(EXS_RADIUS_OPTION);
    expect(vars["--exs-radius-financial"]).toBe(EXS_RADIUS_FINANCIAL);
    expect(vars["--exs-radius-sidenav"]).toBe(EXS_RADIUS_SIDENAV);
    expect(vars["--studio-radius"]).toBe(vars["--exs-radius-card"]);
    expect(vars["--radius"]).toBe(vars["--exs-radius-field"]);
  });

  it("Button Pill never changes Card, Container, or Overlay semantic radii", () => {
    const soft = buildStudioShapeCssVars({
      buttonShape: "soft",
      fieldShape: "soft",
      badgeShape: "pill",
    });
    const pill = buildStudioShapeCssVars({
      buttonShape: "pill",
      fieldShape: "soft",
      badgeShape: "pill",
    });
    expect(pill["--exs-radius-button"]).toBe("9999px");
    expect(pill["--exs-radius-card"]).toBe(soft["--exs-radius-card"]);
    expect(pill["--exs-radius-container"]).toBe(soft["--exs-radius-container"]);
    expect(pill["--exs-radius-container"]).toBe("0.75rem");
    expect(pill["--exs-radius-overlay"]).toBe(soft["--exs-radius-overlay"]);
    expect(isStudioShape("pill")).toBe(true);
    expect(isStudioShape("round")).toBe(false);
  });

  it("keeps select menu / option radii structural when Field is Pill", () => {
    const vars = buildStudioShapeCssVars({
      buttonShape: "soft",
      fieldShape: "pill",
      badgeShape: "pill",
    });
    expect(vars["--exs-radius-field"]).toBe("9999px");
    expect(vars["--exs-radius-menu"]).toBe("0.75rem");
    expect(vars["--exs-radius-option"]).toBe("0.5rem");
    expect(vars["--exs-radius-menu"]).not.toBe(vars["--exs-radius-field"]);
  });
});

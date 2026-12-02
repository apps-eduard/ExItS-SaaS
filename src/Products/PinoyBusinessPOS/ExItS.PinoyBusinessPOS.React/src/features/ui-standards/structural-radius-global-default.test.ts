import { describe, expect, it } from "vitest";
import {
  STRUCTURAL_RADIUS_BOTTOM_NAV,
  STRUCTURAL_RADIUS_CARD,
  STRUCTURAL_RADIUS_CARD_PX,
  STRUCTURAL_RADIUS_FINANCIAL,
  STRUCTURAL_RADIUS_FINANCIAL_PX,
  STRUCTURAL_RADIUS_GLOBAL_DEFAULT_COMMAND,
  STRUCTURAL_RADIUS_MENU,
  STRUCTURAL_RADIUS_MENU_PX,
  STRUCTURAL_RADIUS_OPTION,
  STRUCTURAL_RADIUS_OPTION_PX,
  STRUCTURAL_RADIUS_OVERLAY,
  STRUCTURAL_RADIUS_OVERLAY_PX,
  STRUCTURAL_RADIUS_SIDENAV,
  STRUCTURAL_RADIUS_SIDENAV_PX,
} from "@/features/ui-standards/structural-radius-global-default";
import {
  EXS_RADIUS_FINANCIAL,
  EXS_RADIUS_MENU,
  EXS_RADIUS_OPTION,
  EXS_RADIUS_SIDENAV,
  buildStudioShapeCssVars,
  studioShapeCssValue,
  SEMANTIC_OVERLAY_SHAPE,
} from "@/features/shadcn-standards/design-studio/studio-shapes";

describe("structural radius global default", () => {
  it("locks approved px ladder", () => {
    expect(STRUCTURAL_RADIUS_MENU_PX).toBe(12);
    expect(STRUCTURAL_RADIUS_OPTION_PX).toBe(8);
    expect(STRUCTURAL_RADIUS_CARD_PX).toBe(16);
    expect(STRUCTURAL_RADIUS_FINANCIAL_PX).toBe(22);
    expect(STRUCTURAL_RADIUS_OVERLAY_PX).toBe(24);
    expect(STRUCTURAL_RADIUS_SIDENAV_PX).toBe(20);
    expect(STRUCTURAL_RADIUS_BOTTOM_NAV).toBe("9999px");
    expect(STRUCTURAL_RADIUS_GLOBAL_DEFAULT_COMMAND).toContain("menu-12");
  });

  it("aligns rem tokens with studio-shapes structural exports", () => {
    expect(STRUCTURAL_RADIUS_MENU).toBe(EXS_RADIUS_MENU);
    expect(STRUCTURAL_RADIUS_OPTION).toBe(EXS_RADIUS_OPTION);
    expect(STRUCTURAL_RADIUS_FINANCIAL).toBe(EXS_RADIUS_FINANCIAL);
    expect(STRUCTURAL_RADIUS_SIDENAV).toBe(EXS_RADIUS_SIDENAV);
    expect(STRUCTURAL_RADIUS_CARD).toBe("1rem");
    expect(STRUCTURAL_RADIUS_OVERLAY).toBe(
      studioShapeCssValue("overlay", SEMANTIC_OVERLAY_SHAPE),
    );
  });

  it("keeps structural radii when Button/Field are Pill", () => {
    const vars = buildStudioShapeCssVars({
      buttonShape: "pill",
      fieldShape: "pill",
      badgeShape: "pill",
    });
    expect(vars["--exs-radius-menu"]).toBe(STRUCTURAL_RADIUS_MENU);
    expect(vars["--exs-radius-option"]).toBe(STRUCTURAL_RADIUS_OPTION);
    expect(vars["--exs-radius-financial"]).toBe(STRUCTURAL_RADIUS_FINANCIAL);
    expect(vars["--exs-radius-sidenav"]).toBe(STRUCTURAL_RADIUS_SIDENAV);
    expect(vars["--exs-radius-overlay"]).toBe(STRUCTURAL_RADIUS_OVERLAY);
    expect(vars["--exs-radius-menu"]).not.toBe(vars["--exs-radius-field"]);
  });
});

import { describe, expect, it } from "vitest";
import {
  BUTTON_GRADIENT_ANGLE_DEG,
  BUTTON_GRADIENT_DEFAULT_COMMAND,
  BUTTON_GRADIENT_DIRECTION_DEFAULT,
  BUTTON_GRADIENT_DIRECTIONS,
  BUTTON_GRADIENT_PRIMARY_PALETTES,
  resolveButtonGradientDirection,
} from "@/features/ui-standards/button-gradient-global-default";

describe("button-gradient-global-default (LOCKED)", () => {
  it("locks five directions; default diagonal 135°", () => {
    expect(BUTTON_GRADIENT_DIRECTIONS).toEqual([
      "horizontal",
      "vertical",
      "reverse-vertical",
      "diagonal",
      "reverse-diagonal",
    ]);
    expect(BUTTON_GRADIENT_DIRECTION_DEFAULT).toBe("diagonal");
    expect(BUTTON_GRADIENT_ANGLE_DEG.diagonal).toBe(135);
    expect(BUTTON_GRADIENT_ANGLE_DEG.horizontal).toBe(90);
    expect(BUTTON_GRADIENT_ANGLE_DEG.vertical).toBe(180);
    expect(BUTTON_GRADIENT_ANGLE_DEG["reverse-vertical"]).toBe(0);
    expect(BUTTON_GRADIENT_ANGLE_DEG["reverse-diagonal"]).toBe(45);
  });

  it("supports Teal · Blue · Violet · Orange · Rose palettes", () => {
    expect(BUTTON_GRADIENT_PRIMARY_PALETTES).toEqual([
      "teal",
      "blue",
      "violet",
      "orange",
      "rose",
    ]);
  });

  it("resolves Auto → diagonal", () => {
    expect(resolveButtonGradientDirection("auto")).toBe("diagonal");
    expect(resolveButtonGradientDirection(undefined)).toBe("diagonal");
    expect(resolveButtonGradientDirection("horizontal")).toBe("horizontal");
    expect(BUTTON_GRADIENT_DEFAULT_COMMAND).toBe("ext button gradient diagonal");
  });
});

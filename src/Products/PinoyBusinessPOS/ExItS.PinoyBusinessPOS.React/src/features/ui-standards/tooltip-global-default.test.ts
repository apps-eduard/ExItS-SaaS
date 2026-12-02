import { describe, expect, it } from "vitest";
import {
  TOOLTIP_GLOBAL_DEFAULT_COMMAND,
  TOOLTIP_GLOBAL_DEFAULT_PLACEMENT,
  TOOLTIP_GLOBAL_DEFAULT_SHELL,
  TOOLTIP_GLOBAL_EXIT_DURATION_MS,
  TOOLTIP_GLOBAL_FOCUS_DELAY_MS,
  TOOLTIP_GLOBAL_FONT_SIZE,
  TOOLTIP_GLOBAL_FONT_WEIGHT,
  TOOLTIP_GLOBAL_GAP_PX,
  TOOLTIP_GLOBAL_HOVER_DELAY_MS,
  TOOLTIP_GLOBAL_PADDING_X_PX,
  TOOLTIP_GLOBAL_PADDING_Y_PX,
  TOOLTIP_GLOBAL_RADIUS_PX,
  TOOLTIP_GLOBAL_SHOW_ARROW,
} from "@/features/ui-standards/tooltip-global-default";

describe("Tooltip global default", () => {
  it("locks Animate UI solid top command", () => {
    expect(TOOLTIP_GLOBAL_DEFAULT_COMMAND).toBe("ext tooltip solid top");
  });

  it("locks solid Preferences surface, arrow, timing, and typography", () => {
    expect(TOOLTIP_GLOBAL_DEFAULT_SHELL).toBe("solid");
    expect(TOOLTIP_GLOBAL_SHOW_ARROW).toBe(true);
    expect(TOOLTIP_GLOBAL_DEFAULT_PLACEMENT).toBe("top");
    expect(TOOLTIP_GLOBAL_HOVER_DELAY_MS).toBe(400);
    expect(TOOLTIP_GLOBAL_FOCUS_DELAY_MS).toBe(40);
    expect(TOOLTIP_GLOBAL_EXIT_DURATION_MS).toBe(120);
    expect(TOOLTIP_GLOBAL_GAP_PX).toBe(8);
    expect(TOOLTIP_GLOBAL_RADIUS_PX).toBe(8);
    expect(TOOLTIP_GLOBAL_PADDING_Y_PX).toBe(6);
    expect(TOOLTIP_GLOBAL_PADDING_X_PX).toBe(10);
    expect(TOOLTIP_GLOBAL_FONT_SIZE).toBe("0.75rem");
    expect(TOOLTIP_GLOBAL_FONT_WEIGHT).toBe(500);
  });
});
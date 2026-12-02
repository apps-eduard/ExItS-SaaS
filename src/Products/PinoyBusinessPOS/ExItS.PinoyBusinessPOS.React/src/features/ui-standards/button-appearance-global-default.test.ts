import { describe, expect, it } from "vitest";
import {
  BUTTON_APPEARANCE_DEFAULT,
  BUTTON_APPEARANCE_DEFAULT_COMMAND,
  BUTTON_APPEARANCES,
  BUTTON_ELEVATION_DEFAULT,
  BUTTON_ELEVATIONS,
  BUTTON_FOUNDATION_SHAPES,
  BUTTON_LEGACY_VARIANT_MAP,
  BUTTON_SIZE_DEFAULT,
  BUTTON_SIZE_LADDER,
  BUTTON_TONES,
} from "@/features/ui-standards/button-appearance-global-default";
import { FIELD_APPEARANCE_HEIGHT_PX } from "@/features/ui-standards/field-appearance-global-default";

describe("button-appearance-global-default (LOCKED)", () => {
  it("locks eight appearances and Soft|Pill shapes", () => {
    expect(BUTTON_APPEARANCES).toEqual([
      "solid",
      "raised",
      "soft",
      "outline",
      "soft-outline",
      "neutral",
      "ghost",
      "gradient",
    ]);
    expect(BUTTON_FOUNDATION_SHAPES).toEqual(["soft", "pill"]);
    expect(BUTTON_APPEARANCE_DEFAULT).toBe("solid");
  });

  it("locks size ladder; MD matches Unified Field height", () => {
    expect(BUTTON_SIZE_LADDER.xs).toEqual({
      heightPx: 28,
      fontPx: 12,
      iconPx: 14,
      paddingInlinePx: 10,
    });
    expect(BUTTON_SIZE_LADDER.sm).toEqual({
      heightPx: 32,
      fontPx: 13,
      iconPx: 16,
      paddingInlinePx: 12,
    });
    expect(BUTTON_SIZE_LADDER.md).toEqual({
      heightPx: 40,
      fontPx: 14,
      iconPx: 18,
      paddingInlinePx: 16,
    });
    expect(BUTTON_SIZE_LADDER.lg).toEqual({
      heightPx: 48,
      fontPx: 16,
      iconPx: 20,
      paddingInlinePx: 24,
    });
    expect(BUTTON_SIZE_LADDER.xl).toEqual({
      heightPx: 56,
      fontPx: 16,
      iconPx: 24,
      paddingInlinePx: 28,
    });
    expect(BUTTON_SIZE_DEFAULT).toBe("md");
    expect(BUTTON_SIZE_LADDER.md.heightPx).toBe(FIELD_APPEARANCE_HEIGHT_PX);
  });

  it("locks tones, elevation none default, and legacy maps", () => {
    expect(BUTTON_TONES).toContain("primary");
    expect(BUTTON_TONES).toContain("danger");
    expect(BUTTON_ELEVATIONS).toContain("auto");
    expect(BUTTON_ELEVATION_DEFAULT).toBe("none");
    expect(BUTTON_LEGACY_VARIANT_MAP.default.appearance).toBe("solid");
    expect(BUTTON_LEGACY_VARIANT_MAP.destructive.tone).toBe("danger");
    expect(BUTTON_APPEARANCE_DEFAULT_COMMAND).toBe(
      "ext button appearance global-default",
    );
  });
});

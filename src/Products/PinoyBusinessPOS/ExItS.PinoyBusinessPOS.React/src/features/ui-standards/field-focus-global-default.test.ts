import { describe, expect, it } from "vitest";
import {
  FIELD_FOCUS_ACCENT_EDGE_PX,
  FIELD_FOCUS_MOTION_DEFAULT,
  FIELD_FOCUS_MOTION_DEFAULT_COMMAND,
  FIELD_FOCUS_REVEAL_MS,
  resolveFieldFocusMotion,
} from "@/features/ui-standards/field-focus-global-default";
import { INPUT_FOCUS_MOTION_DEFAULT } from "@/components/shadcn/input-focus-motion";
import { FIELD_APPEARANCE_HEIGHT_PX } from "@/features/ui-standards/field-appearance-global-default";
import { BUTTON_SIZE_LADDER } from "@/features/ui-standards/button-appearance-global-default";

describe("field-focus-global-default (LOCKED)", () => {
  it("locks Signature Accent Edge as the global default", () => {
    expect(FIELD_FOCUS_MOTION_DEFAULT).toBe("signature-accent-edge");
    expect(INPUT_FOCUS_MOTION_DEFAULT).toBe(FIELD_FOCUS_MOTION_DEFAULT);
    expect(FIELD_FOCUS_MOTION_DEFAULT_COMMAND).toBe(
      "ext field focus signature-accent-edge",
    );
    expect(FIELD_FOCUS_REVEAL_MS).toBe(180);
    expect(FIELD_FOCUS_ACCENT_EDGE_PX).toBe(4);
  });

  it("resolves Auto → inherited → locked default", () => {
    expect(resolveFieldFocusMotion("auto", null)).toBe("signature-accent-edge");
    expect(resolveFieldFocusMotion(undefined, "glow")).toBe("glow");
    expect(resolveFieldFocusMotion("auto", "underline")).toBe("underline");
    expect(resolveFieldFocusMotion("running", "glow")).toBe("running");
    expect(resolveFieldFocusMotion("none", "glow")).toBe("none");
  });

  it("keeps field MD height aligned with Button MD", () => {
    expect(FIELD_APPEARANCE_HEIGHT_PX).toBe(BUTTON_SIZE_LADDER.md.heightPx);
  });
});

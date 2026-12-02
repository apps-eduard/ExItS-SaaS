import { describe, expect, it } from "vitest";
import {
  FIELD_APPEARANCE_BORDER_WIDTH_PX,
  FIELD_APPEARANCE_CSS_VARS,
  FIELD_APPEARANCE_DEFAULT_COMMAND,
  FIELD_APPEARANCE_ELEVATION,
  FIELD_APPEARANCE_ERROR_FONT_SIZE_PX,
  FIELD_APPEARANCE_FONT_SIZE_PX,
  FIELD_APPEARANCE_FONT_WEIGHT,
  FIELD_APPEARANCE_HEIGHT_PX,
  FIELD_APPEARANCE_ICON_GAP_PX,
  FIELD_APPEARANCE_ICON_SIZE_PX,
  FIELD_APPEARANCE_LABEL_FONT_SIZE_PX,
  FIELD_APPEARANCE_LABEL_FONT_WEIGHT,
  FIELD_APPEARANCE_PADDING_INLINE_PX,
  FIELD_APPEARANCE_REQUIRED_GAP_PX,
  FIELD_APPEARANCE_REQUIRED_MARK_SIZE_PX,
  FIELD_APPEARANCE_MENU_RADIUS_PX,
  FIELD_APPEARANCE_MENU_SIDE_OFFSET_PX,
  FIELD_APPEARANCE_OPTION_HEIGHT_PX,
  FIELD_APPEARANCE_OPTION_RADIUS_PX,
  FIELD_APPEARANCE_SURFACE,
  FIELD_APPEARANCE_SURFACE_LIGHT,
  FIELD_APPEARANCE_SURFACE_TOKEN,
  FIELD_APPEARANCE_TEXTAREA_MIN_HEIGHT_PX,
} from "@/features/ui-standards/field-appearance-global-default";
import { EXITS_FIELD_SURFACE_CLASS } from "@/components/exits/exits-field-appearance";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  LABEL_REQUIRED_GAP_PX,
  LABEL_REQUIRED_MARK_SIZE_PX,
} from "@/components/shadcn/label";
import {
  STRUCTURAL_RADIUS_MENU_PX,
  STRUCTURAL_RADIUS_OPTION_PX,
} from "@/features/ui-standards/structural-radius-global-default";
import { BUTTON_SIZE_LADDER } from "@/features/ui-standards/button-appearance-global-default";

describe("field-appearance-global-default (LOCKED)", () => {
  it("locks 40px · 14/400 · 12px pad · icon 18/gap 8 · required mark", () => {
    expect(FIELD_APPEARANCE_HEIGHT_PX).toBe(40);
    expect(FIELD_APPEARANCE_HEIGHT_PX).toBe(BUTTON_SIZE_LADDER.md.heightPx);
    expect(FIELD_APPEARANCE_FONT_SIZE_PX).toBe(14);
    expect(FIELD_APPEARANCE_FONT_WEIGHT).toBe(400);
    expect(FIELD_APPEARANCE_PADDING_INLINE_PX).toBe(12);
    expect(FIELD_APPEARANCE_BORDER_WIDTH_PX).toBe(1);
    expect(FIELD_APPEARANCE_ELEVATION).toBe("none");
    expect(FIELD_APPEARANCE_ICON_SIZE_PX).toBe(18);
    expect(FIELD_APPEARANCE_ICON_GAP_PX).toBe(8);
    expect(FIELD_APPEARANCE_LABEL_FONT_SIZE_PX).toBe(14);
    expect(FIELD_APPEARANCE_LABEL_FONT_WEIGHT).toBe(500);
    expect(FIELD_APPEARANCE_REQUIRED_GAP_PX).toBe(3);
    expect(FIELD_APPEARANCE_REQUIRED_MARK_SIZE_PX).toBe(12);
    expect(FIELD_APPEARANCE_ERROR_FONT_SIZE_PX).toBe(12);
    expect(LABEL_REQUIRED_GAP_PX).toBe(FIELD_APPEARANCE_REQUIRED_GAP_PX);
    expect(LABEL_REQUIRED_MARK_SIZE_PX).toBe(
      FIELD_APPEARANCE_REQUIRED_MARK_SIZE_PX,
    );
  });

  it("keeps structural menu/option radii aligned", () => {
    expect(FIELD_APPEARANCE_MENU_RADIUS_PX).toBe(STRUCTURAL_RADIUS_MENU_PX);
    expect(FIELD_APPEARANCE_OPTION_RADIUS_PX).toBe(STRUCTURAL_RADIUS_OPTION_PX);
    expect(FIELD_APPEARANCE_OPTION_HEIGHT_PX).toBe(40);
    expect(FIELD_APPEARANCE_MENU_SIDE_OFFSET_PX).toBe(2);
  });

  it("exports the locked command", () => {
    expect(FIELD_APPEARANCE_DEFAULT_COMMAND).toBe(
      "ext field appearance global-default",
    );
  });

  it("locks opaque solid surface · textarea min 64 · no elevation", () => {
    expect(FIELD_APPEARANCE_SURFACE).toBe("opaque-solid");
    expect(FIELD_APPEARANCE_SURFACE_LIGHT).toBe("#ffffff");
    expect(FIELD_APPEARANCE_SURFACE_TOKEN).toBe("var(--exs-field-surface)");
    expect(FIELD_APPEARANCE_CSS_VARS.surface).toBe("--exs-field-surface");
    expect(FIELD_APPEARANCE_TEXTAREA_MIN_HEIGHT_PX).toBe(64);
    expect(FIELD_APPEARANCE_ELEVATION).toBe("none");
    expect(EXITS_FIELD_SURFACE_CLASS).toContain("--exs-field-surface");
    expect(EXITS_FIELD_SURFACE_CLASS).toContain("shadow-none");
    expect(EXITS_FIELD_SURFACE_CLASS).not.toContain("bg-transparent");
    expect(EXITS_FIELD_SURFACE_CLASS).not.toContain("dark:bg-input/30");
    expect(EXITS_FIELD_SURFACE_CLASS).not.toContain("shadow-xs");
  });

  it("keeps design-system CSS on opaque field surface (not transparent wash)", () => {
    const css = readFileSync(
      resolve(__dirname, "../../styles/exits-2030-design-system.css"),
      "utf8",
    );
    expect(css).toContain("--exs-field-surface: #ffffff");
    expect(css).toContain("--exs-field-surface: var(--exs-card)");
    expect(css).toContain(
      "background: var(--exs-field-surface, var(--exs-card, #ffffff))",
    );
    expect(css).not.toMatch(
      /\[data-slot="input"\]\.exits-input[\s\S]{0,200}background:\s*transparent/,
    );
  });
});

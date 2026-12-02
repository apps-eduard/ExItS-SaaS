/**
 * Locked Form Sheet global default — floating sheet with content-driven height.
 * Command: `ext form-sheet floating footer global-default`
 * Header chrome: `sheet-header-global-default.ts` (RULE 17b).
 * Height / overflow: shared `exits-floating-sheet.css` (Search Sheet inherits).
 */

import {
  SHEET_HEADER_TITLE_SIZE,
  SHEET_HEADER_TITLE_WEIGHT,
} from "@/features/ui-standards/sheet-header-global-default";

export const FORM_SHEET_GLOBAL_DEFAULT_COMMAND =
  "ext form-sheet floating footer global-default" as const;

export const FORM_SHEET_GLOBAL_SIDE_MARGIN_PX = 12 as const;
export const FORM_SHEET_GLOBAL_RADIUS_PX = 24 as const;
export const FORM_SHEET_GLOBAL_TITLE_SIZE = SHEET_HEADER_TITLE_SIZE;
export const FORM_SHEET_GLOBAL_TITLE_WEIGHT = SHEET_HEADER_TITLE_WEIGHT;
export const FORM_SHEET_GLOBAL_FOOTER_EQUAL_WIDTH = true as const;

/** Content hugs intrinsic height; expands upward until viewport max. */
export const FORM_SHEET_GLOBAL_HEIGHT_MODE = "content" as const;

/**
 * Top clearance above a floating bottom sheet (px) so the panel never fills the viewport.
 * Used with side/bottom margins and safe-area / keyboard insets.
 */
export const FORM_SHEET_GLOBAL_TOP_CLEARANCE_PX = 72 as const;

/**
 * Body scrolls only after the panel reaches max available height.
 * Header and footer stay stationary (no nested scroll owners).
 */
export const FORM_SHEET_GLOBAL_OVERFLOW = "body-when-max" as const;

/** Opening a sheet resets the body scroll position to the top. */
export const FORM_SHEET_GLOBAL_RESET_SCROLL_ON_OPEN = true as const;

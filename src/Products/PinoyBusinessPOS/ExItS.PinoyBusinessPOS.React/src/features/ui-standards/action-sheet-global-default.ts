/**
 * Locked Action Sheet global default — floating sheet with action rows.
 * Command: `ext action-sheet floating rows global-default`
 * Header chrome: `sheet-header-global-default.ts` (RULE 17b).
 */

import {
  SHEET_HEADER_HANDLE_HEIGHT_PX,
  SHEET_HEADER_HANDLE_WIDTH_PX,
  SHEET_HEADER_TITLE_SIZE,
  SHEET_HEADER_TITLE_WEIGHT,
} from "@/features/ui-standards/sheet-header-global-default";

export const ACTION_SHEET_GLOBAL_DEFAULT_COMMAND =
  "ext action-sheet floating rows global-default" as const;

export const ACTION_SHEET_GLOBAL_SIDE_MARGIN_PX = 12 as const;
export const ACTION_SHEET_GLOBAL_RADIUS_PX = 24 as const;
export const ACTION_SHEET_GLOBAL_HANDLE_WIDTH_PX = SHEET_HEADER_HANDLE_WIDTH_PX;
export const ACTION_SHEET_GLOBAL_HANDLE_HEIGHT_PX = SHEET_HEADER_HANDLE_HEIGHT_PX;
export const ACTION_SHEET_GLOBAL_TITLE_SIZE = SHEET_HEADER_TITLE_SIZE;
export const ACTION_SHEET_GLOBAL_TITLE_WEIGHT = SHEET_HEADER_TITLE_WEIGHT;
export const ACTION_SHEET_GLOBAL_ACTION_TITLE_SIZE = "0.875rem" as const; // 14px
export const ACTION_SHEET_GLOBAL_ACTION_DESC_SIZE = "0.75rem" as const; // 12px
export const ACTION_SHEET_GLOBAL_ICON_SIZE_PX = 46 as const;
export const ACTION_SHEET_GLOBAL_ICON_RADIUS_PX = 12 as const;

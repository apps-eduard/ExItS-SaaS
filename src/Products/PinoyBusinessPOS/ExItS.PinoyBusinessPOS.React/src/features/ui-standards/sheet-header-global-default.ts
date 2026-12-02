/**
 * ExItS 2030 — Shared Sheet Header foundation (LOCKED).
 * Command: `ext sheet-header close-inset global-default`
 *
 * Inherited by Form Sheet, Search Sheet, and Action Sheet.
 * Do not restyle headers in page CSS — edit this lock + exits-sheet-header.css once.
 */

export const SHEET_HEADER_GLOBAL_DEFAULT_COMMAND =
  "ext sheet-header close-inset global-default" as const;

/** Close / title side inset from the sheet panel edge. */
export const SHEET_HEADER_INLINE_INSET_PX = 16 as const;

/** Close circle size (visible control). */
export const SHEET_HEADER_CLOSE_SIZE_PX = 32 as const;

/** Lucide X glyph inside the close circle. */
export const SHEET_HEADER_CLOSE_ICON_PX = 16 as const;

/** Accessible hit area around the close circle (via ::before). */
export const SHEET_HEADER_CLOSE_TOUCH_PX = 44 as const;

/** Title type. */
export const SHEET_HEADER_TITLE_SIZE = "1.25rem" as const; // 20px
export const SHEET_HEADER_TITLE_WEIGHT = 600 as const;

/** Drag handle. */
export const SHEET_HEADER_HANDLE_WIDTH_PX = 32 as const;
export const SHEET_HEADER_HANDLE_HEIGHT_PX = 4 as const;

/** Space from header content bottom to the divider. */
export const SHEET_HEADER_TO_DIVIDER_GAP_PX = 8 as const;

/** Space from divider to scrollable body content. */
export const SHEET_HEADER_DIVIDER_TO_CONTENT_GAP_PX = 12 as const;

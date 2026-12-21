/**
 * ExItS 2030 — Unified global field appearance (LOCKED).
 *
 * One neutral outlined chrome for Input · Select family · Combobox · Date/Time · Textarea.
 * Functional chrome (chevron, calendar, clear, password visibility) may differ;
 * dimensions, surface, border, elevation, and Field shape/size inheritance must not.
 *
 * Command: `ext field appearance global-default`
 *
 * Focus animation: see `field-focus-global-default.ts` (Signature Accent Edge).
 * Icons: see `exits-field-icon-defaults.ts`.
 */

/** Locked command for docs / Studio. */
export const FIELD_APPEARANCE_DEFAULT_COMMAND =
  "ext field appearance global-default" as const;

/** Default single-line field height — aligns with Button Foundation MD. */
export const FIELD_APPEARANCE_HEIGHT_PX = 40 as const;
export const FIELD_APPEARANCE_HEIGHT_SM_PX = 36 as const;
export const FIELD_APPEARANCE_HEIGHT_LG_PX = 48 as const;

/** Locked field type size / weight. */
export const FIELD_APPEARANCE_FONT_SIZE_PX = 14 as const;
export const FIELD_APPEARANCE_FONT_WEIGHT = 400 as const;

/** Horizontal padding (start/end). */
export const FIELD_APPEARANCE_PADDING_INLINE_PX = 12 as const;

/** Border — 1px neutral outlined. */
export const FIELD_APPEARANCE_BORDER_WIDTH_PX = 1 as const;

/** Elevation — none (no raised shadow on closed fields). */
export const FIELD_APPEARANCE_ELEVATION = "none" as const;

/**
 * Opaque closed-field fill (LOCKED).
 * Light: solid white. Dark: solid card surface (`--exs-card` / `--exs-field-surface`).
 * Never transparent / washed `bg-input/30`.
 */
export const FIELD_APPEARANCE_SURFACE = "opaque-solid" as const;
export const FIELD_APPEARANCE_SURFACE_LIGHT = "#ffffff" as const;
export const FIELD_APPEARANCE_SURFACE_TOKEN = "var(--exs-field-surface)" as const;

/** Functional icon ladder at MD. */
export const FIELD_APPEARANCE_ICON_SIZE_PX = 18 as const;
export const FIELD_APPEARANCE_ICON_GAP_PX = 8 as const;

/** Label — 14px / 500; required asterisk follows. */
export const FIELD_APPEARANCE_LABEL_FONT_SIZE_PX = 14 as const;
export const FIELD_APPEARANCE_LABEL_FONT_WEIGHT = 500 as const;

/** Label → required asterisk gap / mark size (see Label / LABEL_REQUIRED_*). */
export const FIELD_APPEARANCE_REQUIRED_GAP_PX = 3 as const;
export const FIELD_APPEARANCE_REQUIRED_MARK_SIZE_PX = 12 as const;

/** Validation error message type. */
export const FIELD_APPEARANCE_ERROR_FONT_SIZE_PX = 12 as const;

/** Textarea keeps multiline min-height (not single-line 40px). */
export const FIELD_APPEARANCE_TEXTAREA_MIN_HEIGHT_PX = 64 as const;

/** Structural menu radius stays independent (see structural-radius lock). */
export const FIELD_APPEARANCE_MENU_RADIUS_PX = 12 as const;
export const FIELD_APPEARANCE_OPTION_RADIUS_PX = 8 as const;
/** Option row height — field-aligned 40px. */
export const FIELD_APPEARANCE_OPTION_HEIGHT_PX = 40 as const;
/** Panel gap from trigger border — 2px (see dropdown-panel-global-default). */
export const FIELD_APPEARANCE_MENU_SIDE_OFFSET_PX = 2 as const;

/** CSS custom properties mirrored in exits-2030-design-system.css */
export const FIELD_APPEARANCE_CSS_VARS = {
  height: "--exs-field-height",
  heightSm: "--exs-field-height-sm",
  heightLg: "--exs-field-height-lg",
  fontSize: "--exs-field-font-size",
  paddingInline: "--exs-field-padding-inline",
  requiredGap: "--exs-field-required-gap",
  textareaMinHeight: "--exs-field-textarea-min-height",
  iconSize: "--exs-field-icon-size",
  iconGap: "--exs-field-icon-gap",
  errorFontSize: "--exs-field-error-font-size",
  surface: "--exs-field-surface",
} as const;

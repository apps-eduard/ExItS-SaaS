/**
 * ExItS 2030 — Global dropdown / select panel chrome (LOCKED).
 * Command: `ext dropdown panel opaque 2px global-default`
 *
 * Used by ExitsSelect · ExitsCombobox · ExitsMultiSelect field menus.
 * Input/panel: opaque solid (light white · dark card). Gap: 2px from trigger.
 */

export const DROPDOWN_PANEL_GLOBAL_DEFAULT_COMMAND =
  "ext dropdown panel opaque 2px global-default" as const;

/** Gap between trigger border and panel (px). */
export const DROPDOWN_PANEL_SIDE_OFFSET_PX = 2 as const;

/** Panel structural radius — 12px (`--exs-radius-menu`). */
export const DROPDOWN_PANEL_RADIUS_PX = 12 as const;

/** Option row radius — 8px (`--exs-radius-option`). */
export const DROPDOWN_OPTION_RADIUS_PX = 8 as const;

/** Option row height — 40px (field-aligned). */
export const DROPDOWN_OPTION_HEIGHT_PX = 40 as const;

/** Default side — below; collision flips above. */
export const DROPDOWN_PANEL_DEFAULT_SIDE = "bottom" as const;

/** Match trigger width + start align. */
export const DROPDOWN_PANEL_WIDTH_MODE = "trigger" as const;
export const DROPDOWN_PANEL_ALIGN = "start" as const;

/** Soft Primary hover · Hover Glide 160ms. */
export const DROPDOWN_HOVER_GLIDE_MS = 160 as const;
export const DROPDOWN_HOVER_SOFT_PRIMARY_PCT = 12 as const;

/** Selected: slightly stronger Soft Primary + animated primary check. */
export const DROPDOWN_SELECTED_SOFT_PRIMARY_PCT = 18 as const;

/** Opaque panel fill tokens. */
export const DROPDOWN_PANEL_SURFACE = "opaque-solid" as const;

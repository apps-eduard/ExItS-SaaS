/**
 * Locked More button · Soft Primary circular trigger (LOCKED).
 * Command: `ext more-button soft-primary pill global-default`
 *
 * Fixed Pill circle · Soft Primary · 32×32 visual · 18px ellipsis · Press · no elevation.
 * 44px touch target. Shape ignores Preferences Soft/Pill/Standard for the circle.
 * Responsive record actions: Action Sheet (mobile) · Dropdown Menu (desktop).
 */

export const MORE_BUTTON_GLOBAL_DEFAULT_COMMAND =
  "ext more-button soft-primary pill global-default" as const;

export const MORE_BUTTON_APPEARANCE = "soft" as const;
export const MORE_BUTTON_TONE = "primary" as const;
export const MORE_BUTTON_SHAPE = "pill" as const;
export const MORE_BUTTON_SIZE_PX = 32 as const;
export const MORE_BUTTON_ICON_PX = 18 as const;
export const MORE_BUTTON_ICON_STROKE = 2 as const;
export const MORE_BUTTON_MOTION = "press" as const;
export const MORE_BUTTON_ELEVATION = "none" as const;
export const MORE_BUTTON_TOUCH_TARGET_PX = 44 as const;
export const MORE_BUTTON_TOOLTIP = "More actions" as const;
/** Lucide mark — horizontal ellipsis. */
export const MORE_BUTTON_ICON = "MoreHorizontal" as const;

/** Soft Primary tokens (dynamic Preferences primary). */
export const MORE_BUTTON_SOFT_BG = "var(--exs-primary-soft)" as const;
export const MORE_BUTTON_SOFT_FG =
  "var(--exs-primary-ink, var(--exs-primary))" as const;

/**
 * Presentation switch for record More menus.
 * Mobile / coarse or narrow → Action Sheet. Desktop fine pointer → Dropdown.
 */
export const MORE_ACTIONS_MOBILE_PRESENTATION = "action-sheet" as const;
export const MORE_ACTIONS_DESKTOP_PRESENTATION = "dropdown" as const;
/** Match sheet / shell desktop breakpoint. */
export const MORE_ACTIONS_DESKTOP_MIN_PX = 768 as const;

export const MORE_ACTIONS_SHARED_COMPONENTS = {
  trigger: "ExitsMoreButton",
  responsive: "ExitsRecordMoreActions",
  sheet: "ExitsActionSheet",
  menu: "DropdownMenu",
} as const;

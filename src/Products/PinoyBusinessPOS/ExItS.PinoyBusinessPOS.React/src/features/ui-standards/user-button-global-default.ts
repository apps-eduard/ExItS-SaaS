/**
 * Locked ExItS User Button — avatar→panel shared-layout morph.
 * Command: `ext user-button morph top-end global-default`
 *
 * Animation authority: Motion Clerk User Button pattern
 * (layoutId on shell + avatar, AnimatePresence content fade).
 * Product: Personal TopBar via `ExitsUserButton` / AccountMenu home.
 */
export const USER_BUTTON_GLOBAL_DEFAULT_COMMAND =
  "ext user-button morph top-end global-default" as const;

export const USER_BUTTON_GLOBAL_OWNER = "ExitsUserButton" as const;

/** Closed avatar diameter (matches Home TopBar circular avatar). */
export const USER_BUTTON_GLOBAL_AVATAR_SIZE_PX = 36 as const;

/** Open panel width. */
export const USER_BUTTON_GLOBAL_PANEL_WIDTH_PX = 240 as const;

/** Structural overlay radius — 16px. */
export const USER_BUTTON_GLOBAL_RADIUS = "1rem" as const;

/** Solid theme surface token. */
export const USER_BUTTON_GLOBAL_SURFACE =
  "var(--exs-card, var(--card))" as const;

export const USER_BUTTON_GLOBAL_ELEVATION =
  "var(--exs-elev-subtle)" as const;

/** Expand from TopBar end (top-right in LTR). */
export const USER_BUTTON_GLOBAL_EXPAND_FROM = "top-end" as const;

/**
 * Open panel anchors to the avatar’s **right** edge and expands **down + left**.
 * Viewport clearance on every edge (12–16px band; locked mid value).
 */
export const USER_BUTTON_GLOBAL_EXPAND_DIRECTION = "down-start" as const;

export const USER_BUTTON_GLOBAL_VIEWPORT_CLEARANCE_PX = 12 as const;

/** No backdrop dimming. */
export const USER_BUTTON_GLOBAL_BACKDROP = "none" as const;

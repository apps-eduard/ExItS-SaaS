/**
 * Locked Sticky Toolbar global default — Personal record page chrome.
 * Command: `ext sticky-toolbar silk-to-solid global-default`
 *
 * Search + actions + filter tabs stick as one band below the centralized TopBar.
 * At rest: transparent (Silk Ribbon / shell canvas shows through).
 * Scrolled: opaque solid theme surface + subtle bottom divider.
 * 180ms background transition · reduced-motion → 0 · no blur / shadow / gradients.
 * Sticky offset derived from measured TopBar height (0 when TopBar is outside the
 * primary scrollport — PersonalShell fixed header behavior).
 */
import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";

export const STICKY_TOOLBAR_GLOBAL_DEFAULT_COMMAND =
  "ext sticky-toolbar silk-to-solid global-default" as const;

/** Rest: inherit PersonalShell Silk / canvas (transparent shell). */
export const STICKY_TOOLBAR_GLOBAL_REST_SURFACE = "transparent" as const;

/** Scrolled: opaque solid theme page surface. */
export const STICKY_TOOLBAR_GLOBAL_SCROLLED_SURFACE =
  "var(--exs-background, var(--background))" as const;

export const STICKY_TOOLBAR_GLOBAL_DIVIDER =
  "color-mix(in srgb, var(--exs-border, var(--border)) 72%, transparent)" as const;

/** Background / divider transition — Motion Normal. */
export const STICKY_TOOLBAR_GLOBAL_TRANSITION_MS = EXITS_MOTION_MS.normal;

/**
 * Stacking below Personal TopBar (30) and above page records.
 * Dock remains 50.
 */
export const STICKY_TOOLBAR_GLOBAL_Z_INDEX = 20 as const;

/** CSS custom property written from measured TopBar height. */
export const STICKY_TOOLBAR_TOPBAR_HEIGHT_VAR =
  "--exits-personal-topbar-height" as const;

/** Sticky `top` offset (0px when TopBar is outside the primary scrollport). */
export const STICKY_TOOLBAR_OFFSET_VAR = "--exits-sticky-toolbar-offset" as const;

/** Primary scroll root attribute — PersonalShell sole vertical scroller. */
export const STICKY_TOOLBAR_SCROLL_ROOT_ATTR = "data-primary-scroll" as const;

/** TopBar host test id — used to measure height / containment. */
export const STICKY_TOOLBAR_TOPBAR_TEST_ID = "personal-top-bar" as const;

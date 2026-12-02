/**
 * ExItS 2030 — Floating Cart Bar (LOCKED).
 * Command: `ext floating-cart-bar scroll-minimize soft-pill global-default`
 *
 * Reuses PersonalShell primary-scroll minimize (`useExitsDockMinimize`) + dock Motion timing.
 * Expanded Soft solid · shrunk Solid Primary Pill · hide when empty.
 */

export const FLOATING_CART_BAR_GLOBAL_DEFAULT_COMMAND =
  "ext floating-cart-bar scroll-minimize soft-pill global-default" as const;

export const FLOATING_CART_BAR_SHARED_COMPONENT = "ExitsFloatingCartBar" as const;

/** Expanded height — 64px. */
export const FLOATING_CART_BAR_EXPANDED_HEIGHT_PX = 64 as const;
/** Shrunk height — 44px. */
export const FLOATING_CART_BAR_SHRUNK_HEIGHT_PX = 44 as const;

/** Available width minus 24px when expanded (12px each side). */
export const FLOATING_CART_BAR_EXPANDED_INLINE_INSET_PX = 12 as const;

/** Bottom clearance — 12px + safe-area. */
export const FLOATING_CART_BAR_BOTTOM_CLEARANCE_PX = 12 as const;

/** Fixed Soft radius on expanded bar (independent of Button Soft/Pill). */
export const FLOATING_CART_BAR_EXPANDED_RADIUS_PX = 12 as const;
/** Fixed Pill on shrunk Solid Primary. */
export const FLOATING_CART_BAR_SHRUNK_RADIUS = "999px" as const;

/**
 * Scroll-end content clearance — always expanded chrome so layout does not jump.
 * 64 + 12 bottom + 12 breathing = 88px.
 */
export const FLOATING_CART_BAR_CONTENT_CLEARANCE = "5.5rem" as const;

/** Expanded by default · shrink on scroll down · expand on scroll up. */
export const FLOATING_CART_BAR_DEFAULT_EXPANDED = true as const;

export const FLOATING_CART_BAR_SURFACE_EXPANDED = "solid-theme" as const;
export const FLOATING_CART_BAR_SURFACE_SHRUNK = "solid-primary" as const;

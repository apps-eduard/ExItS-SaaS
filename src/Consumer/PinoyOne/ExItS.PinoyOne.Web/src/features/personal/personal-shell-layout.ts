/**
 * PersonalShell layout configuration (Phase 4).
 * Typed route-level chrome / scroll behavior — pages do not own the shell.
 */

export type PersonalHeaderScrollBehavior = "fixed" | "scrolling" | "collapsing";

/**
 * `standard` — Bottom Nav + More + dock clearance.
 * `focused` — hide Bottom Nav (incl. More); remove dock clearance.
 *   Used by Shopping Catalog · Cart sheet host · Checkout.
 */
export type PersonalShellNavigationMode = "standard" | "focused";

export type PersonalShellLayoutConfig = {
  /** Top Bar scroll behavior. Default remains `fixed` (approved). */
  headerBehavior: PersonalHeaderScrollBehavior;
  /** Navigation chrome mode. `focused` hides Bottom Nav + More. */
  navigationMode: PersonalShellNavigationMode;
  /** Hide mobile bottom dock (fullscreen forms / focused shopping). Default false. */
  hideBottomNav: boolean;
  /** Hide Top Bar (rare fullscreen). Default false. */
  hideTopBar: boolean;
};

export const PERSONAL_SHELL_LAYOUT_DEFAULT: PersonalShellLayoutConfig = {
  headerBehavior: "fixed",
  navigationMode: "standard",
  hideBottomNav: false,
  hideTopBar: false,
};

const FOCUSED_SHOPPING: Partial<PersonalShellLayoutConfig> = {
  navigationMode: "focused",
  hideBottomNav: true,
};

/**
 * Personal shopping focus surfaces — Catalog, Cart page, Checkout.
 * Restoring Stores / other Personal routes returns `standard` automatically.
 */
export function isPersonalFocusedShoppingPath(pathname: string): boolean {
  return /^\/personal\/linked-merchants\/[^/]+\/shop(?:\/(?:cart|checkout))?\/?$/.test(
    pathname,
  );
}

/** My QR — focused chrome (Back · title · Home · Info; no BottomNav). */
export function isPersonalMyQrPath(pathname: string): boolean {
  return /^\/personal\/my-qr\/?$/.test(pathname);
}

/**
 * Route overrides. Keep defaults unless a surface explicitly needs fullscreen chrome.
 * Do not activate collapsing animations here — architecture only.
 */
const LAYOUT_OVERRIDES: ReadonlyArray<{
  test: (pathname: string) => boolean;
  config: Partial<PersonalShellLayoutConfig>;
}> = [
  {
    test: isPersonalFocusedShoppingPath,
    config: FOCUSED_SHOPPING,
  },
  {
    test: isPersonalMyQrPath,
    config: FOCUSED_SHOPPING,
  },
];

export function resolvePersonalShellLayout(pathname: string): PersonalShellLayoutConfig {
  let config: PersonalShellLayoutConfig = { ...PERSONAL_SHELL_LAYOUT_DEFAULT };
  for (const entry of LAYOUT_OVERRIDES) {
    if (entry.test(pathname)) {
      config = { ...config, ...entry.config };
    }
  }
  // Focused mode always implies hideBottomNav (single source).
  if (config.navigationMode === "focused") {
    config = { ...config, hideBottomNav: true };
  }
  return config;
}

/**
 * Scroll-end clearance under true floating dock (expanded chrome only).
 * Max expanded height (60px) + bottom offset (6px) + content gap (12px) = 78px.
 * Safe-area applied separately once on the scroll content. Fixed value —
 * does not change when the dock minimizes (no layout jump).
 */
/** Expanded dock chrome height (matches `.exits-mobile-nav__dock` 3.75rem) */
export const PERSONAL_MOBILE_DOCK_HEIGHT = "3.75rem";
/** Gap between dock bottom edge and viewport / safe-area edge */
export const PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE = "6px";
/** Breathing room between last content and the top of the expanded dock */
export const PERSONAL_MOBILE_DOCK_CONTENT_GAP = "12px";
/** 60 + 6 + 12 = 78px — applied as scroll-end clearance (not a reserved layout row) */
export const PERSONAL_MOBILE_DOCK_OFFSET = "4.875rem";

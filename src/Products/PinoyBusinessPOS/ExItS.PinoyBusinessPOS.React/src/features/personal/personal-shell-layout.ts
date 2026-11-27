/**
 * PersonalShell layout configuration (Phase 4).
 * Typed route-level chrome / scroll behavior — pages do not own the shell.
 */

export type PersonalHeaderScrollBehavior = "fixed" | "scrolling" | "collapsing";

export type PersonalShellLayoutConfig = {
  /** Top Bar scroll behavior. Default remains `fixed` (approved). */
  headerBehavior: PersonalHeaderScrollBehavior;
  /** Hide mobile bottom dock (fullscreen forms / checkout). Default false. */
  hideBottomNav: boolean;
  /** Hide Top Bar (rare fullscreen). Default false. */
  hideTopBar: boolean;
};

export const PERSONAL_SHELL_LAYOUT_DEFAULT: PersonalShellLayoutConfig = {
  headerBehavior: "fixed",
  hideBottomNav: false,
  hideTopBar: false,
};

/**
 * Route overrides. Keep defaults unless a surface explicitly needs fullscreen chrome.
 * Do not activate collapsing animations here — architecture only.
 */
const LAYOUT_OVERRIDES: ReadonlyArray<{
  test: (pathname: string) => boolean;
  config: Partial<PersonalShellLayoutConfig>;
}> = [
  // Prepared hooks — no production route forces collapsing/scrolling yet.
  // Example future: checkout fullscreen
  // { test: (p) => p.startsWith("/personal/checkout"), config: { hideBottomNav: true } },
];

export function resolvePersonalShellLayout(pathname: string): PersonalShellLayoutConfig {
  let config: PersonalShellLayoutConfig = { ...PERSONAL_SHELL_LAYOUT_DEFAULT };
  for (const entry of LAYOUT_OVERRIDES) {
    if (entry.test(pathname)) {
      config = { ...config, ...entry.config };
    }
  }
  return config;
}

/**
 * Scroll-end clearance under true floating dock (expanded chrome only).
 * 60px dock + 6px bottom clearance + 8px breathing room = 74px.
 * Safe-area applied separately once on the scroll content. Fixed value —
 * does not change when the dock minimizes (no layout jump).
 */
export const PERSONAL_MOBILE_DOCK_OFFSET = "4.625rem";
/** Bottom clearance between dock and viewport / safe-area edge */
export const PERSONAL_MOBILE_DOCK_BOTTOM_CLEARANCE = "6px";

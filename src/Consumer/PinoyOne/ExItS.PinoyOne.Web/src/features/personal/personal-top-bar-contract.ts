/**
 * Personal Top Bar contract (LOCKED) — single source of truth for Personal chrome.
 *
 * Owner: `PersonalTopBar` inside `PersonalShell` (+ `PersonalPageChromeProvider`).
 * Pages declare configuration only — never mount a second Top Bar or own shared styles.
 *
 * Declaration APIs:
 * - Home greeting → `setHomeGreeting(...)` from `usePersonalPageChrome`
 * - Page / contextual → `<PageHeader ... />` (hosts into the shell; returns null inline)
 * - Extension (Search / tools / filters) → `<PersonalTopBarExtension>` (optional band)
 * - Route hide → `resolvePersonalShellLayout` `hideTopBar` (fullscreen) or
 *   `PageHeader topBarVisible={false}`
 * - Leave guard (Home) → `setNavigationLeaveGuard` (unsaved / submitting)
 *
 * ## Global action visibility matrix (LOCKED)
 *
 * | Surface | Connection & Sync | Notifications | Preferences | Avatar | Home icon |
 * |---------|-------------------|---------------|-------------|--------|-----------|
 * | Home (greeting) | yes | yes | yes | yes | no |
 * | Standard module (BottomNav) | no | yes | no | no | no |
 * | Record detail + BottomNav (contextual) | no | no | no | no | no |
 * | Focused (no BottomNav) | no | no | no | no | yes |
 * | Authentication | — no PersonalTopBar — | | | | |
 *
 * Avatar, Connection & Sync, and Preferences are **Home-only**.
 * Home icon visibility is derived from shell `navigationMode === "focused"`
 * (`resolvePersonalShellLayout`), not per-page flags.
 *
 * Appearance CSS: `personal-top-bar-contextual.css` + `personal-top-bar-extension.css`
 * + shell / home greeting styles.
 * Do not put shared Top Bar height / back-circle / title layout in page CSS.
 * Do not invent a second sticky toolbar inside the scrollport for Personal records.
 */

import type { PageHeaderProps } from "@/components/exits/PageHeader";
import type { PersonalShellNavigationMode } from "@/features/personal/personal-shell-layout";

/** Entire Top Bar chrome visibility. */
export type PersonalTopBarVisibility = "show" | "hide";

/**
 * Rendering mode for the shell Top Bar.
 * - `greeting` — Home approved greeting band
 * - `contextual` — Back | centered title | trailing actions (no global Home/theme/bell row)
 * - `standard` — global actions row + optional hosted PageHeader below
 */
export type PersonalTopBarMode = "greeting" | "contextual" | "standard";

/** Stable command string for docs / Studio (mirrors other ExItS locks). */
export const PERSONAL_TOP_BAR_DEFAULT_COMMAND =
  "ext personal-topbar shell greeting|contextual|standard";

/** Optional extension band (Search / tools / filters) under the main header. */
export const PERSONAL_TOP_BAR_EXTENSION_COMMAND =
  "ext personal-topbar extension silk-stationary global-default";

export const PERSONAL_TOP_BAR_CONTRACT = {
  command: PERSONAL_TOP_BAR_DEFAULT_COMMAND,
  extensionCommand: PERSONAL_TOP_BAR_EXTENSION_COMMAND,
  owner: "PersonalTopBar",
  chromeProvider: "PersonalPageChromeProvider",
  declaration: {
    greeting: "setHomeGreeting",
    page: "PageHeader",
    extension: "PersonalTopBarExtension",
    hideRoute: "resolvePersonalShellLayout.hideTopBar",
    hidePage: "PageHeader.topBarVisible=false",
    leaveGuard: "setNavigationLeaveGuard",
  },
  modes: ["greeting", "contextual", "standard"] as const satisfies readonly PersonalTopBarMode[],
  visibility: ["show", "hide"] as const satisfies readonly PersonalTopBarVisibility[],
  /** Shared layout tokens (CSS). */
  chromeInline: "12px",
  contextualMinHeight: "56px",
  /**
   * Contextual drill-down pages (Utang, People, Contact Details, To-do): compact
   * PageHeader + back control `data-testid` prefix `page-header-back-` for shell CSS.
   */
  contextualPageHeader: {
    variant: "compact" as const,
    contextual: true as const,
    backTestIdPrefix: "page-header-back-",
  },
  /**
   * Optional extension under the main header (To-do now; People / Utang / Orders later).
   * Entire Top Bar keeps seamless Silk Ribbon at every scroll position (synchronized
   * opaque cover); pages without an extension stay compact.
   */
  extension: {
    declaration: "PersonalTopBarExtension",
    restSurface: "transparent",
    scrolledSurface: "transparent",
    silkCover: "synchronized",
    transitionMs: 0,
    inline: "12px",
  },
  /**
   * Global actions — Home-only vs module vs focused.
   * Auth routes never mount PersonalShell / PersonalTopBar.
   */
  globalActions: {
    homeOnly: ["connectionSync", "preferences", "avatar"] as const,
    homeAndStandard: ["notifications"] as const,
    focusedOnly: ["home"] as const,
  },
} as const;

export type ResolvePersonalTopBarModeArgs = {
  isHome: boolean;
  pageHeader: Pick<PageHeaderProps, "contextual"> | null;
};

export function resolvePersonalTopBarMode(
  args: ResolvePersonalTopBarModeArgs,
): PersonalTopBarMode {
  if (args.isHome) {
    return "greeting";
  }
  if (args.pageHeader?.contextual) {
    return "contextual";
  }
  return "standard";
}

export type ResolvePersonalTopBarVisibilityArgs = {
  /** Route-level fullscreen hide from `resolvePersonalShellLayout`. */
  hideTopBarRoute?: boolean;
  /** Page-level hide from hosted `PageHeader.topBarVisible === false`. */
  pageHeader?: Pick<PageHeaderProps, "topBarVisible"> | null;
};

export function resolvePersonalTopBarVisibility(
  args: ResolvePersonalTopBarVisibilityArgs,
): PersonalTopBarVisibility {
  if (args.hideTopBarRoute) {
    return "hide";
  }
  if (args.pageHeader?.topBarVisible === false) {
    return "hide";
  }
  return "show";
}

/** Which shell-owned global actions the Top Bar may render. */
export type PersonalTopBarGlobalActions = {
  connectionSync: boolean;
  notifications: boolean;
  preferences: boolean;
  avatar: boolean;
  /** Derived from focused navigation — never per-page boolean sprawl. */
  home: boolean;
};

export type ResolvePersonalTopBarGlobalActionsArgs = {
  mode: PersonalTopBarMode;
  /** From `resolvePersonalShellLayout(...).navigationMode`. */
  navigationMode: PersonalShellNavigationMode;
};

/**
 * Central visibility for Connection / Notifications / Preferences / Avatar / Home.
 * Home icon follows focused navigation only.
 */
export function resolvePersonalTopBarGlobalActions(
  args: ResolvePersonalTopBarGlobalActionsArgs,
): PersonalTopBarGlobalActions {
  const focused = args.navigationMode === "focused";

  if (args.mode === "greeting") {
    return {
      connectionSync: true,
      notifications: true,
      preferences: true,
      avatar: true,
      home: false,
    };
  }

  if (args.mode === "contextual") {
    return {
      connectionSync: false,
      notifications: false,
      preferences: false,
      avatar: false,
      home: focused,
    };
  }

  // standard module pages (BottomNav present unless focused shopping without contextual header)
  return {
    connectionSync: false,
    notifications: true,
    preferences: false,
    avatar: false,
    home: focused,
  };
}

/**
 * Fields pages may declare via `PageHeader` / greeting — PersonalTopBar owns the rest.
 * Documented for Studio + Cursor rules (not a runtime schema).
 */
export const PERSONAL_TOP_BAR_PAGE_DECLARATION_FIELDS = [
  "visibility (topBarVisible / hideTopBar)",
  "mode (greeting via setHomeGreeting | contextual | standard)",
  "title / titleIcon / titleLeading / titleTrailing / subtitle",
  "description (info popover; ignored for compact)",
  "backTo / backLabel / backTestId / onBack",
  "actions / trailing (icons, tooltips, disabled, loading via Button props)",
  "variant (default | compact)",
  "contextual",
  "extension (PersonalTopBarExtension — Search / Filter / Sort / Group / Tabs)",
  "navigationLeaveGuard (unsaved / submitting — Home icon)",
] as const;

/**
 * Locked Personal Top Bar extension — record-page Search / tools / filters.
 * Command: `ext personal-topbar extension silk-stationary global-default`
 *
 * Owner: `PersonalTopBar` (+ `PersonalPageChromeProvider`).
 * Pages declare content via `PersonalTopBarExtension` only — never a second sticky band.
 *
 * Seamless Silk Ribbon: TopBar + extension stay visually identical at every scroll
 * position. PersonalShell owns the decorative silk; TopBar uses a synchronized
 * clipped cover for opaque coverage (records never show through). No solid/tint
 * switch, blur, or elevation shadow.
 * Subtle 1px theme-border hairline under the extension (Search / Filter band).
 * Full-width edge-to-edge · 12px chrome inline.
 */
import { PERSONAL_TOP_BAR_CONTRACT } from "@/features/personal/personal-top-bar-contract";

export const PERSONAL_TOP_BAR_EXTENSION_DEFAULT_COMMAND =
  "ext personal-topbar extension silk-stationary global-default" as const;

export const PERSONAL_TOP_BAR_EXTENSION_OWNER = "PersonalTopBar" as const;
export const PERSONAL_TOP_BAR_EXTENSION_DECLARATION =
  "PersonalTopBarExtension" as const;

/** Rest and scrolled surfaces are identical — continuous Silk Ribbon. */
export const PERSONAL_TOP_BAR_EXTENSION_REST_SURFACE = "transparent" as const;
export const PERSONAL_TOP_BAR_EXTENSION_SCROLLED_SURFACE = "transparent" as const;
/** No scroll-driven chrome transition (appearance stays stationary). */
export const PERSONAL_TOP_BAR_EXTENSION_TRANSITION_MS = 0 as const;
export const PERSONAL_TOP_BAR_EXTENSION_INLINE =
  PERSONAL_TOP_BAR_CONTRACT.chromeInline;

/** Scroll-top sentinel inside PersonalShell `[data-primary-scroll]` (dock / observers). */
export const PERSONAL_TOP_BAR_SCROLL_TOP_SENTINEL_TEST_ID =
  "personal-shell-scroll-top-sentinel" as const;

/** Opaque coverage via synchronized shell silk clone clipped to TopBar. */
export const PERSONAL_TOP_BAR_EXTENSION_SILK_COVER = "synchronized" as const;

/** Subtle hairline under extension tools — theme border mix, not a white wash. */
export const PERSONAL_TOP_BAR_EXTENSION_SEPARATOR =
  "1px solid color-mix(in srgb, var(--exs-border, var(--border)) 55%, transparent)" as const;

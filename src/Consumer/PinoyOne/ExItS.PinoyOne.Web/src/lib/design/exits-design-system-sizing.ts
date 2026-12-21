/**
 * ExItS 2030 locked structural sizing (not user preferences).
 *
 * Users personalize theme, accent, button/field/badge shape, motion, and a11y.
 * Component size and density are design-system governed — never global prefs.
 */

/** Production document density attribute (`data-density`). */
export const DESIGN_SYSTEM_DENSITY = "balance" as const;

/** Design Studio / 2030 appearance density token. */
export const DESIGN_SYSTEM_STUDIO_DENSITY = "comfortable" as const;

/** Design Studio / 2030 appearance size token (maps to default control height). */
export const DESIGN_SYSTEM_STUDIO_SIZE = "md" as const;

/** Appearance context size used by Button / Input Auto resolution. */
export const DESIGN_SYSTEM_APPEARANCE_SIZE = "md" as const;

/**
 * ExItS 2030 — Global Auto appearance contract (LOCKED).
 *
 * Command: `ext appearance auto global-default`
 *
 * Unspecified shape = Auto. Auto inherits Preferences / Studio tokens
 * (`--exs-radius-button` · `--exs-radius-field` · `--exs-radius-badge`) reactively.
 * Soft / Pill / Standard are Custom overrides only when the user asks.
 *
 * Structural shells (card · dialog · sheet · menu · toast) keep fixed semantic radii.
 */

export const APPEARANCE_AUTO_GLOBAL_DEFAULT_COMMAND =
  "ext appearance auto global-default" as const;

/** Component default when `shape` is omitted. */
export const APPEARANCE_SHAPE_DEFAULT = "auto" as const;

/** Families that Auto inherits from global Preferences / Studio. */
export const APPEARANCE_AUTO_FAMILIES = [
  "button",
  "field",
  "badge",
] as const;

export type AppearanceAutoFamily = (typeof APPEARANCE_AUTO_FAMILIES)[number];

/** CSS custom properties Auto reads (document / Studio host). */
export const APPEARANCE_AUTO_CSS_VARS = {
  button: "--exs-radius-button",
  field: "--exs-radius-field",
  badge: "--exs-radius-badge",
} as const;

/**
 * Structural radii — never follow Soft/Pill Preferences.
 * Keep independent of Button / Field / Badge Auto.
 */
export const APPEARANCE_STRUCTURAL_CSS_VARS = [
  "--exs-radius-card",
  "--exs-radius-container",
  "--exs-radius-overlay",
  "--exs-radius-menu",
  "--exs-radius-option",
] as const;

/**
 * Intentional Custom Soft/Pill exceptions (circular icon chrome, etc.).
 * Do not expand this list without an explicit user request.
 */
export const APPEARANCE_INTENTIONAL_CUSTOM_SHAPES = [
  "ExitsSortToggle → shape pill (circular 40px icon)",
  "ExitsActionSheet / ExitsFormSheet / ExitsSearchSheet close → shape pill",
  "ExitsPickerCloseButton → shape pill",
  "ExitsCalendar month/year nav icon buttons → shape pill",
  "TabsList appearance=filled-pill → Soft-neutral Pill track + solid Preferences primary (Home To-do · DateTime · Studio)",
  "CountBadge / notification counters → dedicated circular chrome",
] as const;

/**
 * Personal filter / list Tabs stay Auto (omit appearance).
 * Approved exception: Home To-do widget uses filled-pill (`tabs-filled-pill-global-default.ts`).
 */
export const APPEARANCE_PERSONAL_TABS_POLICY =
  "Personal TabsList: omit appearance (default Auto), except Home To-do → filled-pill." as const;

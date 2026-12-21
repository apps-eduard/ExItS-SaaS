/**
 * Org Enterprise Hybrid Glass — Select glass global default (LOCKED).
 * Use when creating a select. UI Standards Select glass playground seed.
 *
 * Keep `.cursor/rules/exits-org-ehg-select-glass.mdc`,
 * `.cursor/rules/exits-select-default.mdc`,
 * `OrgEhgQaSelectGlassPlayground.tsx`, and select-glass CSS in
 * `org-enterprise-hybrid-glass.css` aligned.
 *
 * Command: ext org-ehg select-glass qa primary stacked md icon-none shape-auto no-shadow
 *
 * Product size + border shape adopt Preferences live:
 * - Density → `--exits-control-height` (compact / balance / comfort)
 * - Control Shape → `--exits-control-radius` (square / standard / soft / pill)
 */

export const ORG_EHG_SELECT_GLASS_DEFAULT_COMMAND =
  "ext org-ehg select-glass qa primary stacked md icon-none shape-auto no-shadow" as const;

export const ORG_EHG_SELECT_GLASS_TITLE = "Select glass · Primary stacked" as const;

/** Preferences / QA tone. */
export const ORG_EHG_SELECT_GLASS_DEFAULT_TONE = "primary" as const;

/** Label above (stacked) appearance. */
export const ORG_EHG_SELECT_GLASS_DEFAULT_APPEARANCE = "stacked" as const;

/**
 * Recipe size token (sm / md / lg width ladder).
 * Product field height follows Preferences Density via `--exits-control-height`.
 */
export const ORG_EHG_SELECT_GLASS_DEFAULT_SIZE = "md" as const;

/** No leading icon. */
export const ORG_EHG_SELECT_GLASS_DEFAULT_ICON = "icon-none" as const;

/**
 * Border shape — Auto follows Preferences Control Shape (`--exits-control-radius`).
 */
export const ORG_EHG_SELECT_GLASS_DEFAULT_SHAPE = "auto" as const;

/** No elevation shadow on the field shell. */
export const ORG_EHG_SELECT_GLASS_DEFAULT_SHADOW = "no-shadow" as const;

/**
 * Field / trigger radius — Preferences Control Shape token (not a frozen rem).
 * Resolves live from `data-control-shape` on the document (square / standard / soft / pill).
 */
export const ORG_EHG_SELECT_GLASS_RADIUS = "var(--exits-control-radius)" as const;

/**
 * Portaled menu panel radius — Soft control only.
 * Never use `--exits-control-radius` here: Pill Preferences resolves to ~9999px and
 * turns the menu into a circle that clips options.
 */
export const ORG_EHG_SELECT_GLASS_MENU_RADIUS =
  "var(--exits-radius-soft, 0.6875rem)" as const;

/** Menu option row radius — matches Soft Glass primary select option lock. */
export const ORG_EHG_SELECT_GLASS_OPTION_RADIUS = "3px" as const;

/** Default menu transition (Scale) — omitted from the locked command when default. */
export const ORG_EHG_SELECT_GLASS_DEFAULT_MENU_TRANSITION = "scale" as const;

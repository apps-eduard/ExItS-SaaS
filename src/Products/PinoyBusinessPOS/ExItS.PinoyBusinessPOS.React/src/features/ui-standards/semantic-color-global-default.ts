/**
 * ExItS 2030 — Semantic color roles (LOCKED).
 * Command: `ext semantic-color apple roles global-default`
 *
 * Apple-inspired accents · Atlassian-style role architecture.
 * Runtime CSS: `exits-2030-design-system.css` (`--exs-{tone}-*`).
 * Hex authority: `exits-2030-color-palette.ts`.
 *
 * Preserve: Preferences primary · financial card gradients · Toast soft washes
 * (`toast-global-default.ts` keeps its own approved surfaces).
 * Legacy POS/Org `INTENT_GLOBAL_*` stays unchanged.
 */

import {
  EXITS_2030_SEMANTIC_BASE,
  EXITS_2030_SEMANTIC_BASE_DARK,
} from "@/lib/design-system/exits-2030-color-palette";

export const SEMANTIC_COLOR_GLOBAL_DEFAULT_COMMAND =
  "ext semantic-color apple roles global-default" as const;

export const SEMANTIC_COLOR_GLOBAL_OWNER = "exits-2030-design-system.css" as const;

/** Role ladder every status family must expose. */
export const SEMANTIC_COLOR_ROLES = [
  "accent",
  "solid",
  "soft",
  "foreground",
  "border",
] as const;

export type SemanticColorRole = (typeof SEMANTIC_COLOR_ROLES)[number];

export const SEMANTIC_COLOR_TONES = [
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
] as const;

export type SemanticColorTone = (typeof SEMANTIC_COLOR_TONES)[number];

/** Approved Accent role (light). */
export const SEMANTIC_COLOR_ACCENT_LIGHT = EXITS_2030_SEMANTIC_BASE;

/** Approved Accent role (dark). */
export const SEMANTIC_COLOR_ACCENT_DARK = EXITS_2030_SEMANTIC_BASE_DARK;

/**
 * CSS custom properties per tone × role.
 * `--exs-{tone}` remains ink/foreground alias for bridges; Accent is `-accent`.
 */
export const SEMANTIC_COLOR_CSS_VARS = {
  accent: (tone: SemanticColorTone) => `--exs-${tone}-accent`,
  solid: (tone: SemanticColorTone) => `--exs-${tone}-solid`,
  soft: (tone: SemanticColorTone) => `--exs-${tone}-bg`,
  foreground: (tone: SemanticColorTone) => `--exs-${tone}-foreground`,
  border: (tone: SemanticColorTone) => `--exs-${tone}-border`,
  /** Legacy alias — readable ink, not Accent chrome. */
  inkAlias: (tone: SemanticColorTone) => `--exs-${tone}`,
} as const;

/** Usage contract for shared consumers. */
export const SEMANTIC_COLOR_ROLE_USAGE = {
  accent: "Vibrant indicators, decorative icons, status dots, chart series chrome.",
  solid: "Accessible action fills (buttons, solid badges) with white FG.",
  soft: "Subtle tinted surfaces (soft badges, alert wash, icon tiles).",
  foreground: "Readable semantic text and meaningful icons on soft/theme surfaces.",
  border: "Subtle semantic outlines (outline badges, alert borders).",
} as const;

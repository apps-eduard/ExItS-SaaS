/**
 * ExItS 2030 semantic status tones — independent of primary palette.
 * Token CSS lives in exits-2030-design-system.css (--exs-{tone}-*).
 * Approved bases: see exits-2030-color-palette.ts.
 * Lock: semantic-color-global-default.ts (`ext semantic-color apple roles global-default`).
 */

import {
  EXITS_2030_SEMANTIC_BASE,
  EXITS_2030_SEMANTIC_BASE_DARK,
  EXITS_2030_SEMANTIC_BORDER,
  EXITS_2030_SEMANTIC_INK,
  EXITS_2030_SEMANTIC_ON_SOLID,
  EXITS_2030_SEMANTIC_SOFT,
  EXITS_2030_SEMANTIC_SOLID,
} from "@/lib/design-system/exits-2030-color-palette";

export const EXITS_SEMANTIC_TONES = [
  "success",
  "warning",
  "danger",
  "info",
  "neutral",
] as const;

export type ExitsSemanticTone = (typeof EXITS_SEMANTIC_TONES)[number];

export const EXITS_SEMANTIC_APPEARANCES = ["solid", "soft", "outline"] as const;

export type ExitsSemanticAppearance = (typeof EXITS_SEMANTIC_APPEARANCES)[number];

export type ExitsSemanticToneMeta = {
  tone: ExitsSemanticTone;
  label: string;
  usage: string;
  /** Documented light reference hexes (CSS is source of truth at runtime). */
  light: {
    /** Exact approved accent (decorative / chrome) — may differ from solid-action. */
    accent: string;
    foreground: string;
    background: string;
    border: string;
    /** Accessible solid-action fill (white FG). */
    solid: string;
    solidForeground: string;
  };
  dark: {
    accent: string;
    foreground: string;
    background: string;
    border: string;
    solid: string;
    solidForeground: string;
  };
};

function toneMeta(
  tone: ExitsSemanticTone,
  label: string,
  usage: string,
): ExitsSemanticToneMeta {
  return {
    tone,
    label,
    usage,
    light: {
      accent: EXITS_2030_SEMANTIC_BASE[tone],
      foreground: EXITS_2030_SEMANTIC_INK.light[tone],
      background: EXITS_2030_SEMANTIC_SOFT.light[tone],
      border: EXITS_2030_SEMANTIC_BORDER.light[tone],
      solid: EXITS_2030_SEMANTIC_SOLID.light[tone],
      solidForeground: EXITS_2030_SEMANTIC_ON_SOLID.light[tone],
    },
    dark: {
      accent: EXITS_2030_SEMANTIC_BASE_DARK[tone],
      foreground: EXITS_2030_SEMANTIC_INK.dark[tone],
      background: EXITS_2030_SEMANTIC_SOFT.dark[tone],
      border: EXITS_2030_SEMANTIC_BORDER.dark[tone],
      solid: EXITS_2030_SEMANTIC_SOLID.dark[tone],
      solidForeground: EXITS_2030_SEMANTIC_ON_SOLID.dark[tone],
    },
  };
}

export const EXITS_SEMANTIC_TONE_META: readonly ExitsSemanticToneMeta[] = [
  toneMeta("success", "Success", "Paid, completed, approved."),
  toneMeta("warning", "Warning", "Attention required, pending review."),
  toneMeta("danger", "Danger", "Failed, overdue, destructive."),
  toneMeta(
    "info",
    "Info",
    "Informational, open, processing — cyan, distinct from Primary Blue.",
  ),
  toneMeta("neutral", "Neutral", "Draft, inactive, secondary."),
] as const;

/** Relative luminance (sRGB) for WCAG contrast checks. */
export function relativeLuminance(hex: string): number {
  const raw = hex.replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  const lin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * ExItS 2030 semantic status tones — independent of primary palette.
 * Token CSS lives in exits-2030-design-system.css (--exs-{tone}-*).
 */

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
    foreground: string;
    background: string;
    solid: string;
    solidForeground: string;
  };
  dark: {
    foreground: string;
    background: string;
    solid: string;
    solidForeground: string;
  };
};

export const EXITS_SEMANTIC_TONE_META: readonly ExitsSemanticToneMeta[] = [
  {
    tone: "success",
    label: "Success",
    usage: "Paid, completed, approved.",
    light: {
      foreground: "#15803D",
      background: "#F0FDF4",
      solid: "#15803D",
      solidForeground: "#FFFFFF",
    },
    dark: {
      foreground: "#4ADE80",
      background: "#10271B",
      solid: "#4ADE80",
      solidForeground: "#10271B",
    },
  },
  {
    tone: "warning",
    label: "Warning",
    usage: "Attention required, pending review.",
    light: {
      foreground: "#B45309",
      background: "#FFFBEB",
      solid: "#B45309",
      solidForeground: "#FFFFFF",
    },
    dark: {
      foreground: "#FBBF24",
      background: "#2C2210",
      solid: "#FBBF24",
      solidForeground: "#2C2210",
    },
  },
  {
    tone: "danger",
    label: "Danger",
    usage: "Failed, overdue, destructive.",
    light: {
      foreground: "#B91C1C",
      background: "#FEF2F2",
      solid: "#B91C1C",
      solidForeground: "#FFFFFF",
    },
    dark: {
      foreground: "#F87171",
      background: "#301617",
      solid: "#F87171",
      solidForeground: "#301617",
    },
  },
  {
    tone: "info",
    label: "Info",
    usage: "Informational, open, processing.",
    light: {
      foreground: "#1D4ED8",
      background: "#EFF6FF",
      solid: "#1D4ED8",
      solidForeground: "#FFFFFF",
    },
    dark: {
      foreground: "#60A5FA",
      background: "#14233B",
      solid: "#60A5FA",
      solidForeground: "#14233B",
    },
  },
  {
    tone: "neutral",
    label: "Neutral",
    usage: "Draft, inactive, secondary.",
    light: {
      foreground: "#475569",
      background: "#F1F5F9",
      solid: "#475569",
      solidForeground: "#FFFFFF",
    },
    dark: {
      foreground: "#CBD5E1",
      background: "#1E293B",
      solid: "#94A3B8",
      solidForeground: "#0F172A",
    },
  },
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

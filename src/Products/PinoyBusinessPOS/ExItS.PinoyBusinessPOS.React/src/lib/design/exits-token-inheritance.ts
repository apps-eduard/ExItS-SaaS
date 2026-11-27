/**
 * ExItS 2030 property-level token inheritance (Auto / Custom / Hybrid).
 *
 * Priority: explicit prop → appearance context → family CSS token / default.
 * Shape Auto = inherit --exs-radius-* (no local override).
 * Shape Custom = inline border-radius from the Standard/Soft/Pill ladder.
 */

import {
  studioShapeCssValue,
  type StudioShape,
  type StudioShapeCategory,
} from "@/features/shadcn-standards/design-studio/studio-shapes";
import type { CSSProperties } from "react";

export type ExitsShapeProp = "auto" | StudioShape;
export type ExitsDensityProp = "auto" | "compact" | "comfortable" | "spacious";
export type ExitsSizeToken = "sm" | "default" | "md" | "lg";
export type ExitsSizeProp = "auto" | ExitsSizeToken;

export type ExitsAppearanceTokens = {
  /** Design-system locked size (not a user preference). */
  size: "sm" | "md" | "lg";
  /** Design-system locked density (not a user preference). */
  density: "compact" | "comfortable" | "spacious";
  /** Global Appearance — Button shape. */
  buttonShape: StudioShape;
  /** Global Appearance — Field shape (Input / Select / Textarea). */
  fieldShape: StudioShape;
  /** Global Appearance — Badge shape. */
  badgeShape: StudioShape;
  /**
   * @deprecated Card shape is not globally inherited.
   * Auto cards use --exs-radius-card (semantic Soft). Local `shape` prop for Custom.
   */
  cardShape?: StudioShape;
  /**
   * @deprecated Overlay shape is not globally inherited.
   * Auto dialogs/sheets use --exs-radius-overlay (semantic Soft). Local `shape` prop for Custom.
   */
  overlayShape?: StudioShape;
};

export function isExitsShapeProp(value: unknown): value is ExitsShapeProp {
  return (
    value === "auto" ||
    value === "standard" ||
    value === "soft" ||
    value === "pill"
  );
}

/** Map Studio size / density → control size token. */
export function mapAppearanceToControlSize(
  appearance: Pick<ExitsAppearanceTokens, "size" | "density"> | null | undefined,
): ExitsSizeToken {
  if (!appearance) return "default";
  if (appearance.size === "sm") return "sm";
  if (appearance.size === "lg") return "lg";
  if (appearance.density === "compact") return "sm";
  if (appearance.density === "spacious") return "lg";
  return "default";
}

export function densityToControlSize(
  density: Exclude<ExitsDensityProp, "auto">,
): ExitsSizeToken {
  if (density === "compact") return "sm";
  if (density === "spacious") return "lg";
  return "default";
}

/**
 * Resolve control size for Button / Input.
 * Explicit non-auto size wins; else density; else appearance context; else default.
 */
export function resolveControlSize(options: {
  size?: ExitsSizeProp | null;
  density?: ExitsDensityProp | null;
  appearance?: ExitsAppearanceTokens | null;
  fallback?: ExitsSizeToken;
}): ExitsSizeToken {
  const { size, density, appearance, fallback = "default" } = options;
  if (size && size !== "auto") {
    return size === "md" ? "default" : size;
  }
  if (density && density !== "auto") {
    return densityToControlSize(density);
  }
  if (size === "auto" || density === "auto") {
    return mapAppearanceToControlSize(appearance);
  }
  return fallback;
}

/** Resolved CSS radius for a custom shape; null means inherit family token (Auto). */
export function resolveShapeRadius(
  category: StudioShapeCategory,
  shape: ExitsShapeProp | undefined,
): string | null {
  if (!shape || shape === "auto") return null;
  return studioShapeCssValue(category, shape);
}

export function mergeShapeStyle(
  category: StudioShapeCategory,
  shape: ExitsShapeProp | undefined,
  style?: CSSProperties,
): CSSProperties | undefined {
  const radius = resolveShapeRadius(category, shape);
  if (!radius) return style;
  return { ...style, borderRadius: radius };
}

export function shapeDataAttr(
  shape: ExitsShapeProp | undefined,
): "auto" | StudioShape {
  return !shape || shape === "auto" ? "auto" : shape;
}

export function labelStudioShape(shape: StudioShape): string {
  if (shape === "standard") return "Standard";
  if (shape === "pill") return "Pill";
  return "Soft";
}

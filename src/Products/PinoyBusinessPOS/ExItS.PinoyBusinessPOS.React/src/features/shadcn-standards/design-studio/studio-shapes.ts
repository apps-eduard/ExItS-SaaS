/**
 * Design Studio component-shape tokens (Standard / Soft / Pill).
 * Writes --exs-radius-* into the 2030 design-system scope only.
 */

export type StudioShape = "standard" | "soft" | "pill";

export type StudioShapeCategory =
  | "button"
  | "field"
  | "badge"
  | "card"
  | "overlay";

/** Pixel values for the locked Standard / Soft / Pill ladders. */
export const STUDIO_SHAPE_PX = {
  control: {
    standard: 6,
    soft: 12,
    pill: 9999,
  },
  card: {
    standard: 8,
    soft: 16,
    /** Capped — not a literal capsule. */
    pill: 28,
  },
  overlay: {
    standard: 8,
    soft: 20,
    /** Capped for dialog / sheet usability. */
    pill: 32,
  },
} as const;

export const STUDIO_SHAPE_DEFAULTS: Record<StudioShapeCategory, StudioShape> = {
  button: "soft",
  field: "soft",
  badge: "pill",
  card: "soft",
  overlay: "soft",
};

export const STUDIO_SHAPE_OPTIONS: { value: StudioShape; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "soft", label: "Soft" },
  { value: "pill", label: "Pill" },
];

export function isStudioShape(value: unknown): value is StudioShape {
  return value === "standard" || value === "soft" || value === "pill";
}

function pxToCss(px: number): string {
  if (px >= 9999) {
    return "9999px";
  }
  return `${px / 16}rem`;
}

export function studioShapeCssValue(category: StudioShapeCategory, shape: StudioShape): string {
  if (category === "card") {
    return pxToCss(STUDIO_SHAPE_PX.card[shape]);
  }
  if (category === "overlay") {
    return pxToCss(STUDIO_SHAPE_PX.overlay[shape]);
  }
  return pxToCss(STUDIO_SHAPE_PX.control[shape]);
}

/** Soft-control menu radius — never Pill, independent of Field shape. */
export const EXS_RADIUS_MENU = "0.6875rem";

export type StudioShapeCssVars = {
  "--exs-radius-button": string;
  "--exs-radius-field": string;
  "--exs-radius-badge": string;
  "--exs-radius-card": string;
  "--exs-radius-overlay": string;
  /** Select / dropdown menus — Soft rectangular only. */
  "--exs-radius-menu": string;
  /** Studio chrome fallback (cards / panels). */
  "--studio-radius": string;
  /** Field radius for shadcn --radius consumers inside the scope. */
  "--radius": string;
};

export function buildStudioShapeCssVars(shapes: {
  buttonShape: StudioShape;
  fieldShape: StudioShape;
  badgeShape: StudioShape;
  cardShape: StudioShape;
  overlayShape: StudioShape;
}): StudioShapeCssVars {
  const button = studioShapeCssValue("button", shapes.buttonShape);
  const field = studioShapeCssValue("field", shapes.fieldShape);
  const badge = studioShapeCssValue("badge", shapes.badgeShape);
  const card = studioShapeCssValue("card", shapes.cardShape);
  const overlay = studioShapeCssValue("overlay", shapes.overlayShape);
  return {
    "--exs-radius-button": button,
    "--exs-radius-field": field,
    "--exs-radius-badge": badge,
    "--exs-radius-card": card,
    "--exs-radius-overlay": overlay,
    "--exs-radius-menu": EXS_RADIUS_MENU,
    "--studio-radius": card,
    "--radius": field,
  };
}

const SHAPE_STYLE_KEYS: (keyof StudioShapeCssVars)[] = [
  "--exs-radius-button",
  "--exs-radius-field",
  "--exs-radius-badge",
  "--exs-radius-card",
  "--exs-radius-overlay",
  "--exs-radius-menu",
  "--studio-radius",
  "--radius",
];

/** Apply shape vars on the design-system host (studio root + html for portals). */
export function applyStudioShapeVars(host: HTMLElement, vars: StudioShapeCssVars): void {
  for (const [key, value] of Object.entries(vars)) {
    host.style.setProperty(key, value);
  }
}

export function clearStudioShapeVars(host: HTMLElement): void {
  for (const key of SHAPE_STYLE_KEYS) {
    host.style.removeProperty(key);
  }
}

/** @deprecated Prefer applyStudioShapeVars on scoped hosts. */
export function applyStudioShapeDocumentVars(vars: StudioShapeCssVars): void {
  applyStudioShapeVars(document.documentElement, vars);
}

/** @deprecated Prefer clearStudioDesignSystemDocument. */
export function clearStudioShapeDocumentVars(): void {
  clearStudioShapeVars(document.documentElement);
  document.documentElement.removeAttribute("data-exits-design-studio");
}

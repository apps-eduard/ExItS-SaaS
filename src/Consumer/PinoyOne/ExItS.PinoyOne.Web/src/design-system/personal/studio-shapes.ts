/**
 * Design Studio component-shape tokens (Standard / Soft / Pill).
 * Global Appearance writes only Button / Field / Badge radii.
 * Card and Overlay use semantic defaults (or local component overrides).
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
    /** Capped — not a literal capsule. Local override only. */
    pill: 28,
  },
  overlay: {
    standard: 8,
    /** Structural dialog / bottom-sheet radius (24px). */
    soft: 24,
    /** Capped for dialog / sheet usability. Local override only. */
    pill: 32,
  },
} as const;

/**
 * Semantic defaults for Card / Overlay (match exits-2030-design-system.css).
 * Not globally configurable — Soft ladder values (= CSS --exs-radius-*).
 */
export const SEMANTIC_CARD_SHAPE: StudioShape = "soft";
export const SEMANTIC_OVERLAY_SHAPE: StudioShape = "soft";

export const STUDIO_SHAPE_DEFAULTS: Record<StudioShapeCategory, StudioShape> = {
  button: "soft",
  field: "soft",
  badge: "pill",
  card: SEMANTIC_CARD_SHAPE,
  overlay: SEMANTIC_OVERLAY_SHAPE,
};

/** Categories that Appearance drawer may change globally. */
export const GLOBAL_STUDIO_SHAPE_CATEGORIES = [
  "button",
  "field",
  "badge",
] as const satisfies readonly StudioShapeCategory[];

export type GlobalStudioShapeCategory =
  (typeof GLOBAL_STUDIO_SHAPE_CATEGORIES)[number];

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

export function studioShapeCssValue(
  category: StudioShapeCategory,
  shape: StudioShape,
): string {
  if (category === "card") {
    return pxToCss(STUDIO_SHAPE_PX.card[shape]);
  }
  if (category === "overlay") {
    return pxToCss(STUDIO_SHAPE_PX.overlay[shape]);
  }
  return pxToCss(STUDIO_SHAPE_PX.control[shape]);
}

/** Dropdown / popover shell — 12px; never Pill; independent of Field shape. */
export const EXS_RADIUS_MENU = "0.75rem";

/** Option row / hover glide / embedded search — 8px. */
export const EXS_RADIUS_OPTION = "0.5rem";

/** Signature Financial cards — 22px locked. */
export const EXS_RADIUS_FINANCIAL = "1.375rem";

/** Mobile SideNav exposed corners — 20px. */
export const EXS_RADIUS_SIDENAV = "1.25rem";

/** Soft nested-container radius — fixed Soft control; never follows Button Pill. */
export const EXS_RADIUS_CONTAINER = studioShapeCssValue("button", "soft");

export type StudioShapeCssVars = {
  "--exs-radius-button": string;
  "--exs-radius-field": string;
  "--exs-radius-badge": string;
  "--exs-radius-card": string;
  /** Nested panels / list shells — semantic Soft, independent of Button. */
  "--exs-radius-container": string;
  "--exs-radius-overlay": string;
  /** Select / dropdown / popover shells — 12px structural. */
  "--exs-radius-menu": string;
  /** Option / glide / embedded search — 8px structural. */
  "--exs-radius-option": string;
  /** Signature Financial — 22px locked. */
  "--exs-radius-financial": string;
  /** Mobile SideNav exposed corners — 20px. */
  "--exs-radius-sidenav": string;
  /** Studio chrome fallback (cards / panels). */
  "--studio-radius": string;
  /** Field radius for shadcn --radius consumers inside the scope. */
  "--radius": string;
};

export type GlobalStudioShapeInputs = {
  buttonShape: StudioShape;
  fieldShape: StudioShape;
  badgeShape: StudioShape;
  /**
   * @deprecated Ignored — Card uses semantic Soft. Accepted for older call sites.
   */
  cardShape?: StudioShape;
  /**
   * @deprecated Ignored — Overlay uses semantic Soft. Accepted for older call sites.
   */
  overlayShape?: StudioShape;
};

/**
 * Build scoped radius vars.
 * Button / Field / Badge follow Appearance; Card / Container / Overlay always
 * semantic Soft so global Button Pill never capsules financial cards, nested
 * panels, or dialogs.
 */
export function buildStudioShapeCssVars(
  shapes: GlobalStudioShapeInputs,
): StudioShapeCssVars {
  const button = studioShapeCssValue("button", shapes.buttonShape);
  const field = studioShapeCssValue("field", shapes.fieldShape);
  const badge = studioShapeCssValue("badge", shapes.badgeShape);
  const card = studioShapeCssValue("card", SEMANTIC_CARD_SHAPE);
  const overlay = studioShapeCssValue("overlay", SEMANTIC_OVERLAY_SHAPE);
  return {
    "--exs-radius-button": button,
    "--exs-radius-field": field,
    "--exs-radius-badge": badge,
    "--exs-radius-card": card,
    "--exs-radius-container": EXS_RADIUS_CONTAINER,
    "--exs-radius-overlay": overlay,
    "--exs-radius-menu": EXS_RADIUS_MENU,
    "--exs-radius-option": EXS_RADIUS_OPTION,
    "--exs-radius-financial": EXS_RADIUS_FINANCIAL,
    "--exs-radius-sidenav": EXS_RADIUS_SIDENAV,
    "--studio-radius": card,
    "--radius": field,
  };
}

const SHAPE_STYLE_KEYS: (keyof StudioShapeCssVars)[] = [
  "--exs-radius-button",
  "--exs-radius-field",
  "--exs-radius-badge",
  "--exs-radius-card",
  "--exs-radius-container",
  "--exs-radius-overlay",
  "--exs-radius-menu",
  "--exs-radius-option",
  "--exs-radius-financial",
  "--exs-radius-sidenav",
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

/**
 * Design Studio — Components section submenu.
 * URL: `?section=components&component=buttons` filters the canvas to that page.
 *
 * Rule: one component = one sidebar entry = one comprehensive playground.
 * Motion / focus / appearance variants live inside the page — not as sidenav items.
 */

import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";

export const STUDIO_COMPONENT_QUERY = "component";
/** Optional deep-link panel within a unified component page. */
export const STUDIO_PANEL_QUERY = "panel";

/** Canonical sidenav + filter ids (no animation duplicates). */
export const STUDIO_COMPONENT_IDS = [
  "buttons",
  "inputs",
  "quantity-weight",
  "selects",
  "badges",
  "quick-actions",
  "controls",
  "cards",
  "order-commerce",
  "credit-availability",
  "overlays",
  "tabs",
  "segmented-control",
  "filter-tabs",
  "fab",
  "empty",
  "pickers",
] as const;

export type StudioComponentId = (typeof STUDIO_COMPONENT_IDS)[number];

export type StudioComponentPanel = "gallery" | "playground" | "motion";

/** Legacy bookmarks → canonical component (+ optional panel). */
export const STUDIO_COMPONENT_ALIASES: Record<
  string,
  { component: StudioComponentId; panel?: StudioComponentPanel }
> = {
  "button-animations": { component: "buttons", panel: "motion" },
  "btn-motion": { component: "buttons", panel: "motion" },
  "input-focus-animations": { component: "inputs", panel: "motion" },
  "input-focus": { component: "inputs", panel: "motion" },
  "card-animations": { component: "cards", panel: "motion" },
  "card-motion": { component: "cards", panel: "motion" },
  "tabs-filled-pill": { component: "tabs", panel: "playground" },
};

/** Shared navigate handler for section + optional component filter. */
export type StudioNavigateHandler = (
  id: StudioSectionId,
  component?: StudioComponentId | null,
) => void;

export type StudioComponentNavItem = {
  id: StudioComponentId;
  label: string;
  /** Short sidenav label */
  shortLabel: string;
};

export const STUDIO_COMPONENT_NAV: readonly StudioComponentNavItem[] = [
  { id: "buttons", label: "Button", shortLabel: "Button" },
  { id: "inputs", label: "Input", shortLabel: "Input" },
  {
    id: "quantity-weight",
    label: "Quantity & Weight",
    shortLabel: "Qty · Weight",
  },
  { id: "selects", label: "Select", shortLabel: "Select" },
  { id: "badges", label: "Badge", shortLabel: "Badge" },
  { id: "quick-actions", label: "Quick Actions", shortLabel: "Quick Actions" },
  { id: "controls", label: "Controls", shortLabel: "Controls" },
  { id: "cards", label: "Card", shortLabel: "Card" },
  {
    id: "order-commerce",
    label: "Order Commerce",
    shortLabel: "Order",
  },
  {
    id: "credit-availability",
    label: "Credit Availability",
    shortLabel: "Credit",
  },
  { id: "overlays", label: "Overlay", shortLabel: "Overlay" },
  { id: "tabs", label: "Tabs", shortLabel: "Tabs" },
  { id: "segmented-control", label: "Segmented Control", shortLabel: "Segmented" },
  { id: "filter-tabs", label: "Filter Tabs", shortLabel: "Filter Tabs" },
  { id: "fab", label: "FAB · Speed Dial", shortLabel: "FAB" },
  { id: "empty", label: "Empty States", shortLabel: "Empty" },
  { id: "pickers", label: "Pickers", shortLabel: "Pickers" },
] as const;

const COMPONENT_ID_SET = new Set<string>(STUDIO_COMPONENT_IDS);

export function resolveStudioComponentAlias(value: string | null | undefined): {
  component: StudioComponentId | null;
  panel?: StudioComponentPanel;
  /** True when the raw URL id was a legacy alias that should be rewritten. */
  wasAlias: boolean;
  raw: string | null;
} {
  if (!value) {
    return { component: null, wasAlias: false, raw: null };
  }
  if (COMPONENT_ID_SET.has(value)) {
    return { component: value as StudioComponentId, wasAlias: false, raw: value };
  }
  const alias = STUDIO_COMPONENT_ALIASES[value];
  if (alias) {
    return {
      component: alias.component,
      panel: alias.panel,
      wasAlias: true,
      raw: value,
    };
  }
  return { component: null, wasAlias: false, raw: value };
}

export function parseStudioComponentParam(
  value: string | null | undefined,
): StudioComponentId | null {
  return resolveStudioComponentAlias(value).component;
}

export function parseStudioPanelParam(
  value: string | null | undefined,
): StudioComponentPanel | null {
  if (value === "gallery" || value === "playground" || value === "motion") {
    return value;
  }
  return null;
}

export function studioComponentLabel(id: StudioComponentId): string {
  return STUDIO_COMPONENT_NAV.find((item) => item.id === id)?.label ?? id;
}

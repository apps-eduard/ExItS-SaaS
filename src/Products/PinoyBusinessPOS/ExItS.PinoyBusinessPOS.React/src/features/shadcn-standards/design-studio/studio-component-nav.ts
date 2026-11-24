/**
 * Design Studio — Components section submenu.
 * URL: `?section=components&component=buttons` filters the canvas to that card.
 */

import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";

export const STUDIO_COMPONENT_QUERY = "component";

export const STUDIO_COMPONENT_IDS = [
  "buttons",
  "button-animations",
  "inputs",
  "badges",
  "controls",
  "cards",
  "overlays",
  "tabs",
  "tabs-filled-pill",
  "empty",
  "pickers",
] as const;

export type StudioComponentId = (typeof STUDIO_COMPONENT_IDS)[number];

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
  { id: "buttons", label: "Buttons", shortLabel: "Button" },
  { id: "button-animations", label: "Button Animations", shortLabel: "Btn motion" },
  { id: "inputs", label: "Inputs · select", shortLabel: "Input" },
  { id: "badges", label: "Badges", shortLabel: "Badge" },
  { id: "controls", label: "Checkbox · switch · tooltip", shortLabel: "Controls" },
  { id: "cards", label: "Cards", shortLabel: "Card" },
  { id: "overlays", label: "Overlays", shortLabel: "Overlay" },
  { id: "tabs", label: "Tabs · skeleton", shortLabel: "Tabs" },
  { id: "tabs-filled-pill", label: "Tabs · filled-pill", shortLabel: "Tabs pill" },
  { id: "empty", label: "Empty · loading", shortLabel: "Empty" },
  { id: "pickers", label: "Date · time pickers", shortLabel: "Pickers" },
] as const;

const COMPONENT_ID_SET = new Set<string>(STUDIO_COMPONENT_IDS);

export function parseStudioComponentParam(
  value: string | null | undefined,
): StudioComponentId | null {
  if (!value) return null;
  return COMPONENT_ID_SET.has(value) ? (value as StudioComponentId) : null;
}

export function studioComponentLabel(id: StudioComponentId): string {
  return STUDIO_COMPONENT_NAV.find((item) => item.id === id)?.label ?? id;
}

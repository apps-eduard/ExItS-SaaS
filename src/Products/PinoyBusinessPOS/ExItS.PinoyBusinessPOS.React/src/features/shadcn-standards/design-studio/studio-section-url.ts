import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import { STUDIO_NAV } from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  parseStudioComponentParam,
  parseStudioPanelParam,
  resolveStudioComponentAlias,
  STUDIO_COMPONENT_QUERY,
  STUDIO_PANEL_QUERY,
  type StudioComponentId,
  type StudioComponentPanel,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";

const SECTION_IDS = new Set(STUDIO_NAV.map((item) => item.id));

export const STUDIO_SECTION_QUERY = "section";
export { STUDIO_COMPONENT_QUERY, STUDIO_PANEL_QUERY };

export function parseStudioSectionParam(
  value: string | null | undefined,
): StudioSectionId | null {
  if (!value) return null;
  return SECTION_IDS.has(value as StudioSectionId)
    ? (value as StudioSectionId)
    : null;
}

/** Canonical Studio deep-link for a section (optional component + panel). */
export function studioSectionHref(
  id: StudioSectionId,
  component?: StudioComponentId | null,
  panel?: StudioComponentPanel | null,
): string {
  const params = new URLSearchParams();
  params.set(STUDIO_SECTION_QUERY, id);
  if (id === "components" && component) {
    params.set(STUDIO_COMPONENT_QUERY, component);
    if (panel) params.set(STUDIO_PANEL_QUERY, panel);
  }
  return `/ui-standards/shadcn?${params.toString()}`;
}

export function parseStudioComponentFromSearch(
  value: string | null | undefined,
): StudioComponentId | null {
  return parseStudioComponentParam(value);
}

export function parseStudioPanelFromSearch(
  value: string | null | undefined,
): StudioComponentPanel | null {
  return parseStudioPanelParam(value);
}

export { resolveStudioComponentAlias };

import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import { STUDIO_NAV } from "@/features/shadcn-standards/design-studio/studio-nav";
import {
  parseStudioComponentParam,
  STUDIO_COMPONENT_QUERY,
  type StudioComponentId,
} from "@/features/shadcn-standards/design-studio/studio-component-nav";

const SECTION_IDS = new Set(STUDIO_NAV.map((item) => item.id));

export const STUDIO_SECTION_QUERY = "section";
export { STUDIO_COMPONENT_QUERY };

export function parseStudioSectionParam(
  value: string | null | undefined,
): StudioSectionId | null {
  if (!value) return null;
  return SECTION_IDS.has(value as StudioSectionId)
    ? (value as StudioSectionId)
    : null;
}

/** Canonical Studio deep-link for a section (optional component filter). */
export function studioSectionHref(
  id: StudioSectionId,
  component?: StudioComponentId | null,
): string {
  const params = new URLSearchParams();
  params.set(STUDIO_SECTION_QUERY, id);
  if (id === "components" && component) {
    params.set(STUDIO_COMPONENT_QUERY, component);
  }
  return `/ui-standards/shadcn?${params.toString()}`;
}

export function parseStudioComponentFromSearch(
  value: string | null | undefined,
): StudioComponentId | null {
  return parseStudioComponentParam(value);
}

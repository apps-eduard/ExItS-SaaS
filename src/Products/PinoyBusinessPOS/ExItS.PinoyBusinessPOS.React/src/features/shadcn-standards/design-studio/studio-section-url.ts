import type { StudioSectionId } from "@/features/shadcn-standards/design-studio/studio-nav";
import { STUDIO_NAV } from "@/features/shadcn-standards/design-studio/studio-nav";

const SECTION_IDS = new Set(STUDIO_NAV.map((item) => item.id));

export const STUDIO_SECTION_QUERY = "section";

export function parseStudioSectionParam(
  value: string | null | undefined,
): StudioSectionId | null {
  if (!value) return null;
  return SECTION_IDS.has(value as StudioSectionId)
    ? (value as StudioSectionId)
    : null;
}

/** Canonical Studio deep-link for a section. */
export function studioSectionHref(id: StudioSectionId): string {
  const params = new URLSearchParams();
  params.set(STUDIO_SECTION_QUERY, id);
  return `/ui-standards/shadcn?${params.toString()}`;
}

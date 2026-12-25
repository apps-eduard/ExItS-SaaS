/**
 * ExItS experience visual scope (Stage 1).
 * Personal and Business own independent visual systems; Admin + POS share Business.
 */

export const EXITS_EXPERIENCE_ATTR = "data-exits-experience" as const;

export type ExitsExperience = "personal" | "business";

export function isExitsExperience(value: unknown): value is ExitsExperience {
  return value === "personal" || value === "business";
}

/**
 * Classes that give a page root, or something portaled out of it, the Business theme:
 * the color values of the design system, and the older --exits-* names mapped to them (business-theme.css).
 */
export function experienceThemeClass(experience: ExitsExperience | null | undefined): string | undefined {
  return experience === "business" ? "ds-tokens bs-theme" : undefined;
}

/** Read experience from an element or its ancestors. */
export function readExitsExperience(
  from: Element | null | undefined,
): ExitsExperience | null {
  if (!from || typeof from.closest !== "function") {
    return null;
  }
  const host = from.closest(`[${EXITS_EXPERIENCE_ATTR}]`);
  const raw = host?.getAttribute(EXITS_EXPERIENCE_ATTR);
  return isExitsExperience(raw) ? raw : null;
}

/** Apply experience attribute for portaled roots (modals, menus, sheets). */
export function applyExitsExperienceAttr(
  el: Element | null | undefined,
  experience: ExitsExperience | null | undefined,
): void {
  if (!el || !experience) {
    return;
  }
  el.setAttribute(EXITS_EXPERIENCE_ATTR, experience);
}

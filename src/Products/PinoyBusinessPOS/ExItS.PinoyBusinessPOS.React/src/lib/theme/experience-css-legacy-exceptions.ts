/**
 * Stage 1.2 documented legacy CSS exceptions.
 * These keep current rendering. They are not a license for new unscoped rules.
 */

export const GLOBALS_CSS_EXPERIENCE_BASELINE_NOTE =
  "globals.css still contains mixed Personal/Business selectors from before Stage 1 extraction. New unscoped experience selectors in globals.css are forbidden.";

/** Personal commerce reuses sell-floor class names under Personal hosts. */
export function isPersonalCommerceSellReuse(file: string, selector: string): boolean {
  if (!file.replace(/\\/g, "/").endsWith("personal/personal-commerce.css")) return false;
  const personalHost =
    /\.(?:pc-|merchant-|personal-)/.test(selector) || selector.includes(".personal-shell");
  return personalHost && /\.sell-/.test(selector);
}

export function isPersonalSidebarAdminLeftover(_file: string, _selector: string): boolean {
  return false;
}

export function isBusinessQaPersonalClassNames(_file: string): boolean {
  return false;
}

export function allowPersonalOppositeOwner(file: string, selector: string): boolean {
  return (
    isPersonalCommerceSellReuse(file, selector) || isPersonalSidebarAdminLeftover(file, selector)
  );
}

export function allowBusinessOppositeOwner(file: string): boolean {
  return isBusinessQaPersonalClassNames(file);
}

/** Product field chrome imported by production components, not playground-only CSS. */
export const PRODUCT_UI_STANDARDS_LOCK_CSS = [
  "features/ui-standards/exits-qfield.css",
  "features/ui-standards/exits-datetime-roll.css",
  "features/ui-standards/org-enterprise-hybrid-glass/org-ehg-product.css",
] as const;

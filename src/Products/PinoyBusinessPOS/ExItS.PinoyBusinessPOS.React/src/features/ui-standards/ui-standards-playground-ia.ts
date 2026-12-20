import {
  isUiStandardNavGroup,
  isUiStandardNavSubgroup,
  UI_STANDARD_CARD_GLASS_NAV,
  UI_STANDARD_ORG_DEFAULT_CATEGORY,
  UI_STANDARD_ORG_NAV,
  UI_STANDARD_PERSONAL_DEFAULT_CATEGORY,
  type UiStandardFilterCategory,
  type UiStandardNavChild,
  type UiStandardNavEntry,
  type UiStandardsProduct,
} from "@/features/ui-standards/ui-standard-catalog";

/** Playground v2 experience. Kept separate from Personal/Business production surfaces. */
export type UiStandardsExperience = "foundation" | "personal" | "business" | "legacy";

export type UiStandardsWorkspaceTab = "playground" | "usage" | "tokens";

export const UI_STANDARDS_EXPERIENCES: ReadonlyArray<{
  id: UiStandardsExperience;
  label: string;
}> = [
  { id: "foundation", label: "Shared Foundation" },
  { id: "personal", label: "Personal" },
  { id: "business", label: "Business" },
  { id: "legacy", label: "Legacy Reference" },
];

export const UI_STANDARDS_WORKSPACE_TABS: ReadonlyArray<{
  id: UiStandardsWorkspaceTab;
  label: string;
}> = [
  { id: "playground", label: "Playground" },
  { id: "usage", label: "Usage" },
  { id: "tokens", label: "Tokens" },
];

const PERSONAL_GLASS_CATEGORIES = new Set<string>([
  "button-glass",
  "fab-glass",
  "input-glass",
  "select-glass",
  "date-glass",
  "quick-action-glass",
  "glass-card",
  "card-glass-menu",
  "card-glass-soft-kpi",
  "card-glass-hybrid-kpi",
  "card-glass-solid",
  "card-glass-timeline",
  "card-glass-table",
  "card-glass-settings",
]);

export const UI_STANDARD_FOUNDATION_NAV: readonly UiStandardNavEntry[] = [
  { id: "all", label: "Global preview" },
  {
    id: "foundations",
    label: "Foundations",
    children: [
      { id: "typography", label: "Typography" },
      { id: "shadow", label: "Shadow" },
      { id: "states", label: "States" },
      {
        id: "icons",
        label: "Icons",
        children: [
          { id: "lucide", label: "Lucide" },
          { id: "icon", label: "Icon" },
          { id: "google-icons", label: "Google icons", href: "https://fonts.google.com/icons" },
        ],
      },
    ],
  },
];

const COMPONENT_GALLERY_NAV: readonly UiStandardNavEntry[] = [
  { id: "all", label: "Global preview" },
  {
    id: "foundations",
    label: "Foundations",
    children: [
      { id: "typography", label: "Typography" },
      { id: "shadow", label: "Shadow" },
      { id: "states", label: "States" },
      {
        id: "icons",
        label: "Icons",
        children: [
          { id: "lucide", label: "Lucide" },
          { id: "icon", label: "Icon" },
          { id: "google-icons", label: "Google icons", href: "https://fonts.google.com/icons" },
        ],
      },
    ],
  },
  {
    id: "button-components",
    label: "Buttons",
    children: [
      { id: "buttons", label: "Button" },
      { id: "button-stepper", label: "Button stepper" },
      { id: "button-group", label: "Button group" },
      { id: "button-dropdown", label: "Button dropdown" },
    ],
  },
  {
    id: "form-components",
    label: "Form Controls",
    children: [
      { id: "inputs", label: "Input" },
      { id: "radio", label: "Radio" },
      { id: "checkbox", label: "Checkbox" },
      { id: "toggle", label: "Toggle" },
      {
        id: "select-components",
        label: "Selects",
        children: [
          { id: "dropdown", label: "Select" },
          { id: "tabs-select", label: "Tabs select" },
        ],
      },
      { id: "slider", label: "Slider" },
      { id: "range", label: "Range" },
      { id: "date", label: "Date picker" },
      { id: "time", label: "Time picker" },
      { id: "upload", label: "Upload" },
    ],
  },
  {
    id: "data-display",
    label: "Data Display",
    children: [
      {
        id: "cards",
        label: "Cards",
        children: [
          { id: "card", label: "Card" },
          { id: "card-receipt", label: "Card receipt" },
        ],
      },
    ],
  },
  {
    id: "navigation-components",
    label: "Navigation",
    children: [
      { id: "breadcrumbs", label: "Breadcrumbs" },
      { id: "navigation", label: "Navigation" },
    ],
  },
  {
    id: "overlays-components",
    label: "Overlays",
    children: [
      { id: "overlays", label: "Overlays" },
      { id: "dialog", label: "Dialog" },
    ],
  },
  {
    id: "feedback-components",
    label: "Feedback",
    children: [
      { id: "messages", label: "Messages" },
      { id: "feedback", label: "Feedback" },
    ],
  },
];

const RETAIL_NAV: UiStandardNavEntry = {
  id: "retail",
  label: "Retail",
  children: [
    { id: "tables", label: "Table" },
    { id: "data", label: "Data" },
  ],
};

export const UI_STANDARD_PERSONAL_V2_NAV: readonly UiStandardNavEntry[] = [
  ...COMPONENT_GALLERY_NAV,
  RETAIL_NAV,
];

/** Business reuses the same live galleries and Retail table/data references. */
export const UI_STANDARD_BUSINESS_V2_NAV: readonly UiStandardNavEntry[] = [
  ...COMPONENT_GALLERY_NAV,
  RETAIL_NAV,
];

export const UI_STANDARD_LEGACY_PERSONAL_NAV: readonly UiStandardNavEntry[] = [
  {
    id: "glass-components",
    label: "Glass components",
    children: [
      { id: "button-glass", label: "Button glass" },
      { id: "fab-glass", label: "Speed dial button glass" },
      { id: "input-glass", label: "Input glass" },
      { id: "select-glass", label: "Select glass" },
      { id: "date-glass", label: "Date glass" },
      { id: "quick-action-glass", label: "Quick Action glass" },
      {
        id: "card-glass",
        label: "Glass card",
        children: UI_STANDARD_CARD_GLASS_NAV,
      },
    ],
  },
  {
    id: "legacy-organization",
    label: "Organization Hybrid Glass",
    children: [{ id: "org-ehg-dashboard", label: "Organization Dashboard" }],
  },
];

export function isPersonalGlassCategory(category: string): boolean {
  return PERSONAL_GLASS_CATEGORIES.has(category);
}

export function isOrgEhgFilterCategory(category: string): boolean {
  return category.startsWith("org-ehg-");
}

export function parseUiStandardsExperienceParam(
  raw: string | null,
  product: UiStandardsProduct,
  categoryRaw: string | null,
): UiStandardsExperience {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "foundation" || value === "shared" || value === "shared-foundation") {
    return "foundation";
  }
  if (value === "personal") return "personal";
  if (value === "business") return "business";
  if (value === "legacy" || value === "legacy-reference") return "legacy";

  if (product === "organization") return "legacy";
  const category = (categoryRaw ?? "").trim().toLowerCase();
  if (isPersonalGlassCategory(category) || isOrgEhgFilterCategory(category)) {
    return "legacy";
  }
  return "personal";
}

export function parseUiStandardsWorkspaceTab(raw: string | null): UiStandardsWorkspaceTab {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "usage" || value === "tokens") return value;
  return "playground";
}

export function uiStandardsNavForExperience(
  experience: UiStandardsExperience,
  product: UiStandardsProduct,
): readonly UiStandardNavEntry[] {
  if (experience === "foundation") return UI_STANDARD_FOUNDATION_NAV;
  if (experience === "business") return UI_STANDARD_BUSINESS_V2_NAV;
  if (experience === "legacy") {
    return product === "organization" ? UI_STANDARD_ORG_NAV : UI_STANDARD_LEGACY_PERSONAL_NAV;
  }
  return UI_STANDARD_PERSONAL_V2_NAV;
}

export function uiStandardsDefaultCategory(
  experience: UiStandardsExperience,
  product: UiStandardsProduct,
): UiStandardFilterCategory {
  if (experience === "legacy") {
    return product === "organization" ? UI_STANDARD_ORG_DEFAULT_CATEGORY : "button-glass";
  }
  if (experience === "foundation") return "typography";
  return UI_STANDARD_PERSONAL_DEFAULT_CATEGORY;
}

export function uiStandardsExperienceLabel(experience: UiStandardsExperience): string {
  return UI_STANDARDS_EXPERIENCES.find((item) => item.id === experience)?.label ?? "Personal";
}

function childLabel(child: UiStandardNavChild, category: UiStandardFilterCategory): string | null {
  if (isUiStandardNavSubgroup(child)) {
    for (const nested of child.children) {
      const label = childLabel(nested, category);
      if (label) return label;
    }
    return null;
  }
  return child.id === category ? child.label : null;
}

export function uiStandardsCategoryLabel(
  nav: readonly UiStandardNavEntry[],
  category: UiStandardFilterCategory,
): string {
  for (const entry of nav) {
    if (isUiStandardNavGroup(entry)) {
      for (const child of entry.children) {
        const label = childLabel(child, category);
        if (label) return label;
      }
    } else if (entry.id === category) {
      return entry.label;
    }
  }
  return category;
}

function childMatches(child: UiStandardNavChild, query: string): boolean {
  if (isUiStandardNavSubgroup(child)) {
    if (child.label.toLowerCase().includes(query)) return true;
    return child.children.some((nested) => childMatches(nested, query));
  }
  return child.label.toLowerCase().includes(query) || child.id.toLowerCase().includes(query);
}

function filterChild(child: UiStandardNavChild, query: string): UiStandardNavChild | null {
  if (!isUiStandardNavSubgroup(child)) {
    return childMatches(child, query) ? child : null;
  }
  if (child.label.toLowerCase().includes(query)) return child;
  const children = child.children
    .map((nested) => filterChild(nested, query))
    .filter((nested): nested is UiStandardNavChild => nested != null);
  return children.length > 0 ? { ...child, children } : null;
}

export function filterUiStandardsNav(
  nav: readonly UiStandardNavEntry[],
  rawQuery: string,
): readonly UiStandardNavEntry[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return nav;
  return nav.flatMap((entry): UiStandardNavEntry[] => {
    if (!isUiStandardNavGroup(entry)) {
      return entry.label.toLowerCase().includes(query) || entry.id.toLowerCase().includes(query)
        ? [entry]
        : [];
    }
    if (entry.label.toLowerCase().includes(query)) return [entry];
    const children = entry.children
      .map((child) => filterChild(child, query))
      .filter((child): child is UiStandardNavChild => child != null);
    return children.length > 0 ? [{ ...entry, children }] : [];
  });
}

export function categoryRequiresOrganizationProduct(category: UiStandardFilterCategory): boolean {
  return isOrgEhgFilterCategory(category);
}

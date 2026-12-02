import type { ThemePreference } from "@/lib/preferences/ui-preferences";
import {
  applyUiPreferences,
  readUiPreferences,
} from "@/lib/preferences/ui-preferences";
import {
  applyStudioShapeVars,
  buildStudioShapeCssVars,
  clearStudioShapeVars,
  type StudioShape,
  type StudioShapeCssVars,
} from "@/features/shadcn-standards/design-studio/studio-shapes";

export const EXITS_DESIGN_SYSTEM_ATTR = "data-exits-design-system";
export const EXITS_DESIGN_SYSTEM_VALUE = "shadcn";
export const EXS_THEME_ATTR = "data-exs-theme";
export const EXS_PRIMARY_ATTR = "data-exs-primary";

export type ExsResolvedTheme = "light" | "dark";
export type ExsPrimaryPalette = "blue" | "violet" | "orange" | "teal" | "rose";

export function resolveExsTheme(theme: ThemePreference): ExsResolvedTheme {
  if (theme === "system") {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return "light";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return theme;
}

/** Map Preferences primary colors onto the 2030 palette set. */
export function mapPrimaryPreferenceToExs(
  primary: string,
): ExsPrimaryPalette {
  if (primary === "violet" || primary === "indigo" || primary === "fuchsia") return "violet";
  if (primary === "orange") return "orange";
  if (primary === "rose") return "rose";
  if (primary === "teal" || primary === "cyan" || primary === "green") return "teal";
  return "blue";
}

/**
 * Activate the 2030 design-system boundary for Studio (and portaled overlays).
 * Does NOT mutate legacy data-theme / data-primary / data-accent.
 */
export function applyStudioDesignSystemDocument(options: {
  theme: ThemePreference;
  palette: ExsPrimaryPalette;
  shapeVars: StudioShapeCssVars;
}): void {
  const root = document.documentElement;
  const resolved = resolveExsTheme(options.theme);
  root.setAttribute(EXITS_DESIGN_SYSTEM_ATTR, EXITS_DESIGN_SYSTEM_VALUE);
  root.setAttribute(EXS_THEME_ATTR, resolved);
  root.setAttribute(EXS_PRIMARY_ATTR, options.palette);
  // Keep Tailwind `dark:` + Animate UI ThemeToggler wipe in sync with Studio preview.
  root.classList.toggle("dark", resolved === "dark");
  applyStudioShapeVars(root, options.shapeVars);
}

/** Document flag — PersonalShell owns the 2030 design-system boundary while mounted. */
export const PERSONAL_DS_OWNER_ATTR = "data-personal-ds";

/** Apply Preferences onto the 2030 document boundary (theme + primary + independent shapes). */
export function applyPersonalDesignSystemDocument(options: {
  theme: ThemePreference;
  primaryColor: string;
  buttonShape?: StudioShape;
  fieldShape?: StudioShape;
  badgeShape?: StudioShape;
}): void {
  const root = document.documentElement;
  const resolved = resolveExsTheme(options.theme);
  const palette = mapPrimaryPreferenceToExs(options.primaryColor);
  root.setAttribute(EXITS_DESIGN_SYSTEM_ATTR, EXITS_DESIGN_SYSTEM_VALUE);
  root.setAttribute(EXS_THEME_ATTR, resolved);
  root.setAttribute(EXS_PRIMARY_ATTR, palette);
  root.setAttribute(PERSONAL_DS_OWNER_ATTR, "true");
  root.classList.toggle("dark", resolved === "dark");
  if (options.buttonShape && options.fieldShape && options.badgeShape) {
    applyStudioShapeVars(
      root,
      buildStudioShapeCssVars({
        buttonShape: options.buttonShape,
        fieldShape: options.fieldShape,
        badgeShape: options.badgeShape,
      }),
    );
  }
}

/** Tear down PersonalShell design-system ownership (shell unmount). */
export function clearPersonalDesignSystemDocument(): void {
  const root = document.documentElement;
  root.removeAttribute(PERSONAL_DS_OWNER_ATTR);
  root.removeAttribute(EXITS_DESIGN_SYSTEM_ATTR);
  root.removeAttribute(EXS_THEME_ATTR);
  root.removeAttribute(EXS_PRIMARY_ATTR);
  const prefs = readUiPreferences();
  applyUiPreferences(prefs);
}

/** Tear down Studio document scope and restore Preferences (keep PersonalShell DS if owned). */
export function clearStudioDesignSystemDocument(): void {
  const root = document.documentElement;
  clearStudioShapeVars(root);
  const prefs = readUiPreferences();
  const personalOwns = root.getAttribute(PERSONAL_DS_OWNER_ATTR) === "true";
  if (personalOwns) {
    applyPersonalDesignSystemDocument({
      theme: prefs.theme,
      primaryColor: prefs.primaryColor,
      buttonShape: prefs.buttonShape,
      fieldShape: prefs.fieldShape,
      badgeShape: prefs.badgeShape,
    });
    return;
  }
  root.removeAttribute(EXITS_DESIGN_SYSTEM_ATTR);
  root.removeAttribute(EXS_THEME_ATTR);
  root.removeAttribute(EXS_PRIMARY_ATTR);
  applyUiPreferences(prefs);
}

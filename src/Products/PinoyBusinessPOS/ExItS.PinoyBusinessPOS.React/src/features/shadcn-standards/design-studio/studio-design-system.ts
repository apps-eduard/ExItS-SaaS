import type { ThemePreference } from "@/lib/preferences/ui-preferences";
import {
  applyUiPreferences,
  readUiPreferences,
} from "@/lib/preferences/ui-preferences";
import {
  applyStudioShapeVars,
  clearStudioShapeVars,
  type StudioShapeCssVars,
} from "@/features/shadcn-standards/design-studio/studio-shapes";

export const EXITS_DESIGN_SYSTEM_ATTR = "data-exits-design-system";
export const EXITS_DESIGN_SYSTEM_VALUE = "shadcn";
export const EXS_THEME_ATTR = "data-exs-theme";
export const EXS_PRIMARY_ATTR = "data-exs-primary";

export type ExsResolvedTheme = "light" | "dark";
export type ExsPrimaryPalette = "blue" | "violet" | "orange" | "teal";

export function resolveExsTheme(theme: ThemePreference): ExsResolvedTheme {
  if (theme === "system") {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return "light";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return theme;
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

/** Tear down Studio document scope and restore legacy UI preferences. */
export function clearStudioDesignSystemDocument(): void {
  const root = document.documentElement;
  clearStudioShapeVars(root);
  root.removeAttribute(EXITS_DESIGN_SYSTEM_ATTR);
  root.removeAttribute(EXS_THEME_ATTR);
  root.removeAttribute(EXS_PRIMARY_ATTR);
  // Restore product Preferences (data-theme / data-primary / etc.).
  const prefs = readUiPreferences();
  applyUiPreferences(prefs);
  root.classList.toggle("dark", resolveExsTheme(prefs.theme) === "dark");
}

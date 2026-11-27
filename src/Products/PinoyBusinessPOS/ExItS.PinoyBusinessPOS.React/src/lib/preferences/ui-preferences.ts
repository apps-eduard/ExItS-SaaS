import { z } from "zod";
import { DESIGN_SYSTEM_DENSITY } from "@/lib/design/exits-design-system-sizing";

export const UI_PREFERENCES_STORAGE_KEY = "exits.pos-client.ui-preferences.v1";

export const themePreferenceSchema = z.enum(["system", "light", "dark"]);
export const localePreferenceSchema = z.enum(["en", "fil-PH", "ceb-PH", "ilo-PH", "hil-PH"]);
/**
 * @deprecated Global density is design-system locked (`DESIGN_SYSTEM_DENSITY`).
 * Schema retained for storage migration; parsed values are forced to balance.
 */
export const densityPreferenceSchema = z.enum(["compact", "balance", "comfort"]);
export const primaryColorPreferenceSchema = z.enum([
  "green",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "violet",
  "fuchsia",
  "rose",
  "orange",
]);
export const backgroundColorPreferenceSchema = z.enum([
  "theme",
  "blue",
  "violet",
  "teal",
  "rose",
  "sand",
  "slate",
]);
export const controlShapePreferenceSchema = z.enum(["square", "standard", "soft", "pill"]);
export const motionPreferenceSchema = z.enum(["system", "reduced"]);
export const navigationModePreferenceSchema = z.enum([
  "standard",
  "compact",
  "hidden",
  "reveal",
]);
/** Page section bars: underline text, or the current tab chips. */
export const tabStylePreferenceSchema = z.enum(["underline", "tabs"]);

export const uiPreferencesSchema = z.object({
  theme: themePreferenceSchema,
  locale: localePreferenceSchema,
  /**
   * @deprecated Not user-configurable. Always design-system `balance`.
   * Kept on the object so older clients / playgrounds reading the field do not crash.
   */
  density: densityPreferenceSchema.default(DESIGN_SYSTEM_DENSITY),
  /** Missing in older storage → green (POS default accent). */
  primaryColor: primaryColorPreferenceSchema.default("green"),
  /** Missing in older storage → the wash that follows the theme color. */
  backgroundColor: backgroundColorPreferenceSchema.default("theme"),
  /** Missing in older storage → standard interactive radius (Button shape). */
  controlShape: controlShapePreferenceSchema.default("standard"),
  /** Missing in older storage → follow OS prefers-reduced-motion. */
  motion: motionPreferenceSchema.default("system"),
  /** Missing in older storage → labeled desktop sidebar. */
  navigationMode: navigationModePreferenceSchema.default("standard"),
  /** Missing in older storage → current section chips. */
  tabStyle: tabStylePreferenceSchema.default("tabs"),
});

export type ThemePreference = z.infer<typeof themePreferenceSchema>;
export type LocalePreference = z.infer<typeof localePreferenceSchema>;
export type DensityPreference = z.infer<typeof densityPreferenceSchema>;
export type PrimaryColorPreference = z.infer<typeof primaryColorPreferenceSchema>;
export type BackgroundColorPreference = z.infer<typeof backgroundColorPreferenceSchema>;
export type ControlShapePreference = z.infer<typeof controlShapePreferenceSchema>;
export type MotionPreference = z.infer<typeof motionPreferenceSchema>;
export type NavigationModePreference = z.infer<typeof navigationModePreferenceSchema>;
export type TabStylePreference = z.infer<typeof tabStylePreferenceSchema>;
export type UiPreferences = z.infer<typeof uiPreferencesSchema>;

/** Topbar cycle: full → icons → hidden → full. Reveal joins by restoring to full. */
export const NAVIGATION_MODE_CYCLE = [
  "standard",
  "compact",
  "hidden",
] as const satisfies readonly NavigationModePreference[];

export function nextNavigationModeCycle(
  current: NavigationModePreference,
): (typeof NAVIGATION_MODE_CYCLE)[number] {
  if (current === "standard") {
    return "compact";
  }
  if (current === "compact") {
    return "hidden";
  }
  // hidden, reveal, or unknown → restore full labeled sidebar
  return "standard";
}

export const PRIMARY_COLOR_OPTIONS = [
  "green",
  "teal",
  "cyan",
  "blue",
  "indigo",
  "violet",
  "fuchsia",
  "rose",
  "orange",
] as const satisfies readonly PrimaryColorPreference[];

export const BACKGROUND_COLOR_OPTIONS = [
  "theme",
  "blue",
  "violet",
  "teal",
  "rose",
  "sand",
  "slate",
] as const satisfies readonly BackgroundColorPreference[];

export const CONTROL_SHAPE_OPTIONS = [
  "square",
  "standard",
  "soft",
  "pill",
] as const satisfies readonly ControlShapePreference[];

export const defaultUiPreferences: UiPreferences = {
  theme: "system",
  locale: "en",
  density: DESIGN_SYSTEM_DENSITY,
  primaryColor: "green",
  backgroundColor: "theme",
  controlShape: "standard",
  motion: "system",
  navigationMode: "standard",
  tabStyle: "tabs",
};

export function parseUiPreferences(raw: string | null): UiPreferences {
  if (!raw) {
    return defaultUiPreferences;
  }
  try {
    const parsedJson = JSON.parse(raw) as Record<string, unknown>;
    // Retired Amber swatch → Orange (warm primary still available).
    if (parsedJson.primaryColor === "amber") {
      parsedJson.primaryColor = "orange";
    }
    // Global density is design-system locked — migrate any saved value to balance.
    if ("density" in parsedJson) {
      parsedJson.density = DESIGN_SYSTEM_DENSITY;
    }
    const parsed = uiPreferencesSchema.safeParse(parsedJson);
    if (!parsed.success) {
      return defaultUiPreferences;
    }
    return { ...parsed.data, density: DESIGN_SYSTEM_DENSITY };
  } catch {
    return defaultUiPreferences;
  }
}

export function readUiPreferences(): UiPreferences {
  if (typeof window === "undefined") {
    return defaultUiPreferences;
  }
  const raw = window.localStorage.getItem(UI_PREFERENCES_STORAGE_KEY);
  const parsed = parseUiPreferences(raw);
  // Persist migration so obsolete density values cannot reappear on next load.
  if (raw) {
    try {
      const stored = JSON.parse(raw) as Record<string, unknown>;
      if (stored.density !== DESIGN_SYSTEM_DENSITY) {
        writeUiPreferences(parsed);
      }
    } catch {
      writeUiPreferences(parsed);
    }
  }
  return parsed;
}

export function writeUiPreferences(preferences: UiPreferences): void {
  // Never persist a non-default density — structural sizing is design-system owned.
  const toStore: UiPreferences = { ...preferences, density: DESIGN_SYSTEM_DENSITY };
  window.localStorage.setItem(UI_PREFERENCES_STORAGE_KEY, JSON.stringify(toStore));
}

/**
 * Resolve Light / Dark / System to a concrete appearance.
 * Shared by Preferences apply + PersonalShell / theme toggler sync.
 */
export function resolveThemePreference(theme: ThemePreference): "light" | "dark" {
  if (theme !== "system") {
    return theme;
  }
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Apply theme preference to the document.
 * - Keeps `data-theme` as the stored preference (light | dark | system) for Preference UI.
 * - Syncs Tailwind `.dark` to the *resolved* appearance so surfaces never mix.
 * - When 2030 design-system is active, mirrors resolved theme onto `data-exs-theme`.
 */
export function applyTheme(theme: ThemePreference): void {
  const root = document.documentElement;
  const resolved = resolveThemePreference(theme);
  root.dataset.theme = theme;
  root.classList.toggle("dark", resolved === "dark");
  if (root.getAttribute("data-exits-design-system") === "shadcn") {
    root.setAttribute("data-exs-theme", resolved);
  }
}

/**
 * Applies design-system density only. Argument ignored — global user density removed.
 */
export function applyDensity(_density?: DensityPreference): void {
  void _density;
  document.documentElement.dataset.density = DESIGN_SYSTEM_DENSITY;
}

export function applyLocale(locale: LocalePreference): void {
  document.documentElement.lang = locale;
}

/** Root primary accent — also mirrors data-accent for legacy CSS selectors. */
export function applyPrimaryColor(primaryColor: PrimaryColorPreference): void {
  document.documentElement.dataset.primary = primaryColor;
  document.documentElement.dataset.accent = primaryColor;
}

export function applyBackgroundColor(backgroundColor: BackgroundColorPreference): void {
  document.documentElement.dataset.background = backgroundColor;
}

export function applyControlShape(controlShape: ControlShapePreference): void {
  document.documentElement.dataset.controlShape = controlShape;
}

export function applyMotion(motion: MotionPreference): void {
  document.documentElement.dataset.motion = motion;
}

export function applyNavigationMode(navigationMode: NavigationModePreference): void {
  document.documentElement.dataset.navigationMode = navigationMode;
}

export function applyTabStyle(tabStyle: TabStylePreference): void {
  document.documentElement.dataset.tabStyle = tabStyle;
}

export function applyUiPreferences(preferences: UiPreferences): void {
  applyTheme(preferences.theme);
  applyLocale(preferences.locale);
  applyDensity(DESIGN_SYSTEM_DENSITY);
  applyPrimaryColor(preferences.primaryColor);
  applyBackgroundColor(preferences.backgroundColor);
  applyControlShape(preferences.controlShape);
  applyMotion(preferences.motion);
  applyNavigationMode(preferences.navigationMode);
  applyTabStyle(preferences.tabStyle);
}

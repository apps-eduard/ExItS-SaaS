import { z } from "zod";
import { DESIGN_SYSTEM_DENSITY } from "@/lib/design/exits-design-system-sizing";
import {
  applyStudioShapeVars,
  buildStudioShapeCssVars,
  clearStudioShapeVars,
  isStudioShape,
  STUDIO_SHAPE_DEFAULTS,
  type StudioShape,
} from "@/design-system/personal/studio-shapes";
import {
  consumerStorageKey,
  readConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";

export const UI_PREFERENCES_STORAGE_KEY = consumerStorageKey("uiPreferences");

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
/** Legacy POS/Org single control shape (includes square). Adapter for old CSS. */
export const controlShapePreferenceSchema = z.enum(["square", "standard", "soft", "pill"]);
/** Independent 2030 component shapes (Button / Field / Badge). */
export const componentShapePreferenceSchema = z.enum(["standard", "soft", "pill"]);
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
  /**
   * Legacy POS/Org single control shape (`data-control-shape`).
   * Personal Appearance uses independent button/field/badge shapes; this stays
   * as a compatible adapter (synced from buttonShape when Personal updates).
   */
  controlShape: controlShapePreferenceSchema.default("soft"),
  /** Independent Button shape (Auto inherits `--exs-radius-button`). */
  buttonShape: componentShapePreferenceSchema.default(STUDIO_SHAPE_DEFAULTS.button),
  /** Independent Field shape (Input / Select / Search / pickers). */
  fieldShape: componentShapePreferenceSchema.default(STUDIO_SHAPE_DEFAULTS.field),
  /** Independent Badge shape. */
  badgeShape: componentShapePreferenceSchema.default(STUDIO_SHAPE_DEFAULTS.badge),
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
export type ComponentShapePreference = z.infer<typeof componentShapePreferenceSchema>;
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

export const COMPONENT_SHAPE_OPTIONS = [
  "standard",
  "soft",
  "pill",
] as const satisfies readonly ComponentShapePreference[];

export const defaultUiPreferences: UiPreferences = {
  theme: "system",
  locale: "en",
  density: DESIGN_SYSTEM_DENSITY,
  primaryColor: "green",
  backgroundColor: "theme",
  controlShape: "soft",
  buttonShape: STUDIO_SHAPE_DEFAULTS.button,
  fieldShape: STUDIO_SHAPE_DEFAULTS.field,
  badgeShape: STUDIO_SHAPE_DEFAULTS.badge,
  motion: "system",
  navigationMode: "standard",
  tabStyle: "tabs",
};

/** Map legacy single control shape → component shape (square → standard). */
export function controlShapeToComponentShape(
  controlShape: ControlShapePreference,
): ComponentShapePreference {
  return controlShape === "square" ? "standard" : controlShape;
}

/** Sync legacy adapter when Personal updates Button shape. */
export function componentShapeToControlShape(
  buttonShape: ComponentShapePreference,
): ControlShapePreference {
  return buttonShape;
}

function migrateLegacyShapes(raw: Record<string, unknown>): Record<string, unknown> {
  const next = { ...raw };
  const hasButton = isStudioShape(next.buttonShape);
  const hasField = isStudioShape(next.fieldShape);
  const hasBadge = isStudioShape(next.badgeShape);
  const control = next.controlShape;
  const controlOk =
    control === "square" ||
    control === "standard" ||
    control === "soft" ||
    control === "pill";

  if (!hasButton || !hasField || !hasBadge) {
    const seeded = controlOk
      ? controlShapeToComponentShape(control as ControlShapePreference)
      : STUDIO_SHAPE_DEFAULTS.button;
    if (!hasButton) next.buttonShape = seeded;
    if (!hasField) next.fieldShape = seeded;
    if (!hasBadge) next.badgeShape = STUDIO_SHAPE_DEFAULTS.badge;
  }

  if (!controlOk && isStudioShape(next.buttonShape)) {
    next.controlShape = componentShapeToControlShape(next.buttonShape);
  }
  return next;
}

export function parseUiPreferences(raw: string | null): UiPreferences {
  if (!raw) {
    return defaultUiPreferences;
  }
  try {
    const parsedJson = JSON.parse(raw) as Record<string, unknown>;
    if (parsedJson.primaryColor === "amber") {
      parsedJson.primaryColor = "orange";
    }
    if ("density" in parsedJson) {
      parsedJson.density = DESIGN_SYSTEM_DENSITY;
    }
    const migrated = migrateLegacyShapes(parsedJson);
    const parsed = uiPreferencesSchema.safeParse(migrated);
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
  const raw = readConsumerItem("local", UI_PREFERENCES_STORAGE_KEY);
  const parsed = parseUiPreferences(raw);
  if (raw) {
    try {
      const stored = JSON.parse(raw) as Record<string, unknown>;
      const needsShapePersist =
        !isStudioShape(stored.buttonShape) ||
        !isStudioShape(stored.fieldShape) ||
        !isStudioShape(stored.badgeShape);
      if (stored.density !== DESIGN_SYSTEM_DENSITY || needsShapePersist) {
        writeUiPreferences(parsed);
      }
    } catch {
      writeUiPreferences(parsed);
    }
  }
  return parsed;
}

export function writeUiPreferences(preferences: UiPreferences): void {
  const toStore: UiPreferences = { ...preferences, density: DESIGN_SYSTEM_DENSITY };
  // Denied or full storage keeps the choice for this visit only.
  writeConsumerItem("local", UI_PREFERENCES_STORAGE_KEY, JSON.stringify(toStore));
}

export function resolveThemePreference(theme: ThemePreference): "light" | "dark" {
  if (theme !== "system") {
    return theme;
  }
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: ThemePreference): void {
  const root = document.documentElement;
  const resolved = resolveThemePreference(theme);
  root.dataset.theme = theme;
  root.classList.toggle("dark", resolved === "dark");
  if (root.getAttribute("data-exits-design-system") === "shadcn") {
    root.setAttribute("data-exs-theme", resolved);
  }
}

export function applyDensity(_density?: DensityPreference): void {
  void _density;
  document.documentElement.dataset.density = DESIGN_SYSTEM_DENSITY;
}

export function applyLocale(locale: LocalePreference): void {
  document.documentElement.lang = locale;
}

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

/** Authoritative independent Button / Field / Badge radii (inline CSS vars). */
export function applyComponentShapes(preferences: Pick<
  UiPreferences,
  "buttonShape" | "fieldShape" | "badgeShape"
>): void {
  const root = document.documentElement;
  applyStudioShapeVars(
    root,
    buildStudioShapeCssVars({
      buttonShape: preferences.buttonShape,
      fieldShape: preferences.fieldShape,
      badgeShape: preferences.badgeShape,
    }),
  );
}

export function clearComponentShapes(): void {
  clearStudioShapeVars(document.documentElement);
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
  applyComponentShapes(preferences);
  applyMotion(preferences.motion);
  applyNavigationMode(preferences.navigationMode);
  applyTabStyle(preferences.tabStyle);
}

export type { StudioShape };

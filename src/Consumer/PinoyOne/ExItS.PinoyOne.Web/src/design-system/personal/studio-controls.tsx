import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PrimaryColorPreference, ThemePreference } from "@/lib/preferences/ui-preferences";
import {
  DESIGN_SYSTEM_STUDIO_DENSITY,
  DESIGN_SYSTEM_STUDIO_SIZE,
} from "@/lib/design/exits-design-system-sizing";
import {
  clearStudioDesignSystemDocument,
  mapPrimaryPreferenceToExs,
  resolveExsTheme,
} from "@/design-system/personal/studio-design-system";
import { readUiPreferences } from "@/lib/preferences/ui-preferences";
import {
  isStudioShape,
  STUDIO_SHAPE_DEFAULTS,
  type StudioShape,
} from "@/design-system/personal/studio-shapes";
import {
  FIELD_FOCUS_MOTION_DEFAULT,
} from "@/design-system/locks/field-focus-global-default";
import {
  INPUT_FOCUS_MOTION_PRESETS,
  type InputFocusMotion,
} from "@/components/shadcn/input-focus-motion";
import { consumerStorageKey, readConsumerItem, writeConsumerItem } from "@/storage/consumer-storage";

/** Studio-only persistence — does not write production UI preferences. */
export const DESIGN_STUDIO_STORAGE_KEY = consumerStorageKey("designStudio");

function isFieldFocusMotion(value: unknown): value is InputFocusMotion {
  return (
    typeof value === "string" &&
    (INPUT_FOCUS_MOTION_PRESETS as readonly string[]).includes(value)
  );
}

export type StudioSize = "sm" | "md" | "lg";
export type StudioDensity = "compact" | "comfortable" | "spacious";
/** @deprecated Legacy global radius token — migrated away from Appearance slider. */
export type StudioRadius = "sm" | "md" | "lg";
export type StudioPalette = Extract<
  PrimaryColorPreference,
  "blue" | "violet" | "orange" | "teal" | "rose"
>;

export type { StudioShape };

export type DesignStudioControls = {
  theme: ThemePreference;
  palette: StudioPalette;
  /**
   * Design-system locked size (`md`). Not user-configurable.
   * Retained so Studio playgrounds resolve Auto size consistently.
   */
  size: StudioSize;
  /**
   * Design-system locked density (`comfortable`). Not user-configurable.
   */
  density: StudioDensity;
  buttonShape: StudioShape;
  fieldShape: StudioShape;
  badgeShape: StudioShape;
  /**
   * Global field focus animation — Auto-inherited by fields using focusMotion="auto".
   * Changing this updates Input / Textarea (and other Auto consumers) without per-page edits.
   */
  fieldFocusMotion: InputFocusMotion;
  reducedMotionPreview: boolean;
  sidebarCollapsed: boolean;
  /** Resolved light/dark for scoped Studio rendering (does not mirror legacy data-theme). */
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  setPalette: (palette: StudioPalette) => void;
  setButtonShape: (shape: StudioShape) => void;
  setFieldShape: (shape: StudioShape) => void;
  setBadgeShape: (shape: StudioShape) => void;
  setFieldFocusMotion: (motion: InputFocusMotion) => void;
  setReducedMotionPreview: (value: boolean) => void;
  setSidebarCollapsed: (value: boolean) => void;
  toggleSidebar: () => void;
  resetDefaults: () => void;
};

type StoredStudioState = {
  theme: ThemePreference;
  palette: StudioPalette;
  buttonShape: StudioShape;
  fieldShape: StudioShape;
  badgeShape: StudioShape;
  fieldFocusMotion: InputFocusMotion;
  reducedMotionPreview: boolean;
  sidebarCollapsed: boolean;
};

/** Retired global fields — ignored on read, omitted on write. */
type RetiredStudioFields = {
  size?: StudioSize;
  density?: StudioDensity;
  cardShape?: StudioShape;
  overlayShape?: StudioShape;
  radius?: StudioRadius;
  radiusRem?: number;
};

const DEFAULTS: StoredStudioState = {
  theme: "system",
  palette: "teal",
  buttonShape: STUDIO_SHAPE_DEFAULTS.button,
  fieldShape: STUDIO_SHAPE_DEFAULTS.field,
  badgeShape: STUDIO_SHAPE_DEFAULTS.badge,
  fieldFocusMotion: FIELD_FOCUS_MOTION_DEFAULT,
  reducedMotionPreview: false,
  sidebarCollapsed: false,
};

const StudioControlsContext = createContext<DesignStudioControls | null>(null);

function readShape(value: unknown, fallback: StudioShape): StudioShape {
  return isStudioShape(value) ? value : fallback;
}

/**
 * Migrate older studio storage: drop size/density/radius/card/overlay globals.
 */
function readStored(): StoredStudioState {
  if (typeof window === "undefined") {
    return DEFAULTS;
  }
  try {
    const raw = readConsumerItem("local", DESIGN_STUDIO_STORAGE_KEY);
    if (!raw) {
      return DEFAULTS;
    }
    const parsed = JSON.parse(raw) as Partial<StoredStudioState> & RetiredStudioFields;
    const {
      radius: _legacyRadius,
      radiusRem: _legacyRadiusRem,
      cardShape: _retiredCardShape,
      overlayShape: _retiredOverlayShape,
      size: _retiredSize,
      density: _retiredDensity,
      ...rest
    } = parsed;
    void _legacyRadius;
    void _legacyRadiusRem;
    void _retiredCardShape;
    void _retiredOverlayShape;
    void _retiredSize;
    void _retiredDensity;
    return {
      ...DEFAULTS,
      ...rest,
      buttonShape: readShape(parsed.buttonShape, DEFAULTS.buttonShape),
      fieldShape: readShape(parsed.fieldShape, DEFAULTS.fieldShape),
      badgeShape: readShape(parsed.badgeShape, DEFAULTS.badgeShape),
      fieldFocusMotion: isFieldFocusMotion(parsed.fieldFocusMotion)
        ? parsed.fieldFocusMotion
        : DEFAULTS.fieldFocusMotion,
    };
  } catch {
    return DEFAULTS;
  }
}

function studioPaletteFromPrimary(primary: string): StudioPalette {
  const mapped = mapPrimaryPreferenceToExs(primary);
  if (mapped === "rose") return "rose";
  if (mapped === "violet") return "violet";
  if (mapped === "orange") return "orange";
  if (mapped === "teal") return "teal";
  return "blue";
}

export function DesignStudioControlsProvider({
  children,
  /** Align initial Studio theme/palette with production Preferences (Personal Home). */
  seedFromPreferences = false,
}: {
  children: ReactNode;
  seedFromPreferences?: boolean;
}) {
  const [state, setState] = useState<StoredStudioState>(() => {
    const stored = readStored();
    if (!seedFromPreferences) return stored;
    const prefs = readUiPreferences();
    return {
      ...stored,
      theme: prefs.theme,
      palette: studioPaletteFromPrimary(prefs.primaryColor),
    };
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false,
  );

  useEffect(() => {
    writeConsumerItem("local", DESIGN_STUDIO_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystemDark(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    return () => {
      clearStudioDesignSystemDocument();
    };
  }, []);

  const patch = useCallback((partial: Partial<StoredStudioState>) => {
    setState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resolvedTheme =
    state.theme === "system" ? (systemDark ? "dark" : "light") : resolveExsTheme(state.theme);

  const value = useMemo<DesignStudioControls>(
    () => ({
      ...state,
      size: DESIGN_SYSTEM_STUDIO_SIZE,
      density: DESIGN_SYSTEM_STUDIO_DENSITY,
      resolvedTheme,
      setTheme: (theme) => patch({ theme }),
      setPalette: (palette) => patch({ palette }),
      setButtonShape: (buttonShape) => patch({ buttonShape }),
      setFieldShape: (fieldShape) => patch({ fieldShape }),
      setBadgeShape: (badgeShape) => patch({ badgeShape }),
      setFieldFocusMotion: (fieldFocusMotion) => patch({ fieldFocusMotion }),
      setReducedMotionPreview: (reducedMotionPreview) => patch({ reducedMotionPreview }),
      setSidebarCollapsed: (sidebarCollapsed) => patch({ sidebarCollapsed }),
      toggleSidebar: () =>
        setState((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed })),
      resetDefaults: () => setState({ ...DEFAULTS }),
    }),
    [patch, resolvedTheme, state],
  );

  return (
    <StudioControlsContext.Provider value={value}>{children}</StudioControlsContext.Provider>
  );
}

export function useDesignStudioControls(): DesignStudioControls {
  const ctx = useContext(StudioControlsContext);
  if (!ctx) {
    throw new Error("useDesignStudioControls requires DesignStudioControlsProvider");
  }
  return ctx;
}

/** Optional access when a surface may or may not sit under DesignStudioControlsProvider. */
export function useOptionalDesignStudioControls(): DesignStudioControls | null {
  return useContext(StudioControlsContext);
}

export const STUDIO_PALETTES: StudioPalette[] = ["teal", "blue", "violet", "orange", "rose"];

/** Light-mode identity swatches for Appearance drawer (labels stay English). */
export const STUDIO_PALETTE_SWATCH: Record<
  StudioPalette,
  { label: string; hex: string; onSolid: string }
> = {
  teal: { label: "Teal", hex: "#00C8B3", onSolid: "#FFFFFF" },
  blue: { label: "Blue", hex: "#0088FF", onSolid: "#FFFFFF" },
  violet: { label: "Violet", hex: "#6155F5", onSolid: "#FFFFFF" },
  orange: { label: "Orange", hex: "#FF8D28", onSolid: "#FFFFFF" },
  rose: { label: "Rose", hex: "#FF2D55", onSolid: "#FFFFFF" },
};

/** Defaults exposed for tests — size/density are locked design-system values. */
export const STUDIO_CONTROLS_DEFAULTS = {
  ...DEFAULTS,
  size: DESIGN_SYSTEM_STUDIO_SIZE,
  density: DESIGN_SYSTEM_STUDIO_DENSITY,
} as const;

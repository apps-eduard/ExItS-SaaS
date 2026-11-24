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
  clearStudioDesignSystemDocument,
  resolveExsTheme,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import {
  isStudioShape,
  STUDIO_SHAPE_DEFAULTS,
  type StudioShape,
} from "@/features/shadcn-standards/design-studio/studio-shapes";

/** Studio-only persistence — does not write production UI preferences. */
export const DESIGN_STUDIO_STORAGE_KEY = "exits.design-studio.v1";

export type StudioSize = "sm" | "md" | "lg";
export type StudioDensity = "compact" | "comfortable" | "spacious";
/** @deprecated Legacy global radius token — migrated away from Appearance slider. */
export type StudioRadius = "sm" | "md" | "lg";
export type StudioPalette = Extract<
  PrimaryColorPreference,
  "blue" | "violet" | "orange" | "teal"
>;

export type { StudioShape };

export type DesignStudioControls = {
  theme: ThemePreference;
  palette: StudioPalette;
  size: StudioSize;
  density: StudioDensity;
  buttonShape: StudioShape;
  fieldShape: StudioShape;
  badgeShape: StudioShape;
  cardShape: StudioShape;
  overlayShape: StudioShape;
  reducedMotionPreview: boolean;
  sidebarCollapsed: boolean;
  /** Resolved light/dark for scoped Studio rendering (does not mirror legacy data-theme). */
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  setPalette: (palette: StudioPalette) => void;
  setSize: (size: StudioSize) => void;
  setDensity: (density: StudioDensity) => void;
  setButtonShape: (shape: StudioShape) => void;
  setFieldShape: (shape: StudioShape) => void;
  setBadgeShape: (shape: StudioShape) => void;
  setCardShape: (shape: StudioShape) => void;
  setOverlayShape: (shape: StudioShape) => void;
  setReducedMotionPreview: (value: boolean) => void;
  setSidebarCollapsed: (value: boolean) => void;
  toggleSidebar: () => void;
  resetDefaults: () => void;
};

type StoredStudioState = {
  theme: ThemePreference;
  palette: StudioPalette;
  size: StudioSize;
  density: StudioDensity;
  buttonShape: StudioShape;
  fieldShape: StudioShape;
  badgeShape: StudioShape;
  cardShape: StudioShape;
  overlayShape: StudioShape;
  reducedMotionPreview: boolean;
  sidebarCollapsed: boolean;
};

const DEFAULTS: StoredStudioState = {
  theme: "system",
  palette: "blue",
  size: "md",
  density: "comfortable",
  buttonShape: STUDIO_SHAPE_DEFAULTS.button,
  fieldShape: STUDIO_SHAPE_DEFAULTS.field,
  badgeShape: STUDIO_SHAPE_DEFAULTS.badge,
  cardShape: STUDIO_SHAPE_DEFAULTS.card,
  overlayShape: STUDIO_SHAPE_DEFAULTS.overlay,
  reducedMotionPreview: false,
  sidebarCollapsed: false,
};

const StudioControlsContext = createContext<DesignStudioControls | null>(null);

function readShape(value: unknown, fallback: StudioShape): StudioShape {
  return isStudioShape(value) ? value : fallback;
}

/**
 * Migrate older studio storage that only had a global radiusRem / radius token.
 * Shape settings use defaults when absent — do not invent a competing radius system.
 */
function readStored(): StoredStudioState {
  if (typeof window === "undefined") {
    return DEFAULTS;
  }
  try {
    const raw = window.localStorage.getItem(DESIGN_STUDIO_STORAGE_KEY);
    if (!raw) {
      return DEFAULTS;
    }
    const parsed = JSON.parse(raw) as Partial<StoredStudioState> & {
      radius?: StudioRadius;
      radiusRem?: number;
    };
    const {
      radius: _legacyRadius,
      radiusRem: _legacyRadiusRem,
      ...rest
    } = parsed;
    void _legacyRadius;
    void _legacyRadiusRem;
    return {
      ...DEFAULTS,
      ...rest,
      buttonShape: readShape(parsed.buttonShape, DEFAULTS.buttonShape),
      fieldShape: readShape(parsed.fieldShape, DEFAULTS.fieldShape),
      badgeShape: readShape(parsed.badgeShape, DEFAULTS.badgeShape),
      cardShape: readShape(parsed.cardShape, DEFAULTS.cardShape),
      overlayShape: readShape(parsed.overlayShape, DEFAULTS.overlayShape),
    };
  } catch {
    return DEFAULTS;
  }
}

export function DesignStudioControlsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoredStudioState>(() => readStored());
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false,
  );

  useEffect(() => {
    window.localStorage.setItem(DESIGN_STUDIO_STORAGE_KEY, JSON.stringify(state));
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
      resolvedTheme,
      setTheme: (theme) => patch({ theme }),
      setPalette: (palette) => patch({ palette }),
      setSize: (size) => patch({ size }),
      setDensity: (density) => patch({ density }),
      setButtonShape: (buttonShape) => patch({ buttonShape }),
      setFieldShape: (fieldShape) => patch({ fieldShape }),
      setBadgeShape: (badgeShape) => patch({ badgeShape }),
      setCardShape: (cardShape) => patch({ cardShape }),
      setOverlayShape: (overlayShape) => patch({ overlayShape }),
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

export const STUDIO_PALETTES: StudioPalette[] = ["blue", "violet", "orange", "teal"];

/** Light-mode identity swatches for Appearance drawer (labels stay English). */
export const STUDIO_PALETTE_SWATCH: Record<StudioPalette, { label: string; hex: string }> = {
  blue: { label: "Blue", hex: "#1d4ed8" },
  violet: { label: "Violet", hex: "#6d28d9" },
  orange: { label: "Orange", hex: "#c2410c" },
  teal: { label: "Teal", hex: "#0f766e" },
};

export const STUDIO_CONTROLS_DEFAULTS = DEFAULTS;

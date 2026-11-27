import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyTheme,
  applyUiPreferences,
  readUiPreferences,
  writeUiPreferences,
  type ControlShapePreference,
  type DensityPreference,
  type LocalePreference,
  type MotionPreference,
  type NavigationModePreference,
  type BackgroundColorPreference,
  type PrimaryColorPreference,
  type TabStylePreference,
  type ThemePreference,
  type UiPreferences,
} from "@/lib/preferences/ui-preferences";

type PreferencesContextValue = {
  preferences: UiPreferences;
  setTheme: (theme: ThemePreference) => void;
  setLocale: (locale: LocalePreference) => void;
  /**
   * @deprecated Global density removed — design-system locked. No-op for document;
   * kept so legacy UI Standards playgrounds compile. Prefer local playground state.
   */
  setDensity: (density: DensityPreference) => void;
  setPrimaryColor: (primaryColor: PrimaryColorPreference) => void;
  setBackgroundColor: (backgroundColor: BackgroundColorPreference) => void;
  setControlShape: (controlShape: ControlShapePreference) => void;
  setMotion: (motion: MotionPreference) => void;
  setNavigationMode: (navigationMode: NavigationModePreference) => void;
  setTabStyle: (tabStyle: TabStylePreference) => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export { PreferencesContext };

function persist(next: UiPreferences) {
  writeUiPreferences(next);
  applyUiPreferences(next);
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UiPreferences>(() => {
    const initial = readUiPreferences();
    applyUiPreferences(initial);
    return initial;
  });

  const setTheme = useCallback((theme: ThemePreference) => {
    setPreferences((current) => {
      const next = { ...current, theme };
      persist(next);
      return next;
    });
  }, []);

  // Live System mode — re-apply when OS appearance changes.
  useEffect(() => {
    if (preferences.theme !== "system") return;
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [preferences.theme]);

  const setLocale = useCallback((locale: LocalePreference) => {
    setPreferences((current) => {
      const next = { ...current, locale };
      persist(next);
      return next;
    });
  }, []);

  const setDensity = useCallback((_density: DensityPreference) => {
    void _density;
    // Structural density is design-system owned — never change document density.
    setPreferences((current) => {
      const next = { ...current, density: "balance" as const };
      persist(next);
      return next;
    });
  }, []);

  const setPrimaryColor = useCallback((primaryColor: PrimaryColorPreference) => {
    setPreferences((current) => {
      const next = { ...current, primaryColor };
      persist(next);
      return next;
    });
  }, []);

  const setBackgroundColor = useCallback((backgroundColor: BackgroundColorPreference) => {
    setPreferences((current) => {
      const next = { ...current, backgroundColor };
      persist(next);
      return next;
    });
  }, []);

  const setControlShape = useCallback((controlShape: ControlShapePreference) => {
    setPreferences((current) => {
      const next = { ...current, controlShape };
      persist(next);
      return next;
    });
  }, []);

  const setMotion = useCallback((motion: MotionPreference) => {
    setPreferences((current) => {
      const next = { ...current, motion };
      persist(next);
      return next;
    });
  }, []);

  const setNavigationMode = useCallback((navigationMode: NavigationModePreference) => {
    setPreferences((current) => {
      const next = { ...current, navigationMode };
      persist(next);
      return next;
    });
  }, []);

  const setTabStyle = useCallback((tabStyle: TabStylePreference) => {
    setPreferences((current) => {
      const next = { ...current, tabStyle };
      persist(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      setTheme,
      setLocale,
      setDensity,
      setPrimaryColor,
      setBackgroundColor,
      setControlShape,
      setMotion,
      setNavigationMode,
      setTabStyle,
    }),
    [
      preferences,
      setTheme,
      setLocale,
      setDensity,
      setPrimaryColor,
      setBackgroundColor,
      setControlShape,
      setMotion,
      setNavigationMode,
      setTabStyle,
    ],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within PreferencesProvider");
  }
  return context;
}

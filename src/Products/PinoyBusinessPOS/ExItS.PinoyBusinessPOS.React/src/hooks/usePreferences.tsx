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
  componentShapeToControlShape,
  controlShapeToComponentShape,
  readUiPreferences,
  writeUiPreferences,
  type ComponentShapePreference,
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
  /**
   * Legacy POS/Org single control shape. Also seeds Button (and Field when matching
   * legacy single-control UX). Prefer setButtonShape / setFieldShape / setBadgeShape
   * for Personal Appearance.
   */
  setControlShape: (controlShape: ControlShapePreference) => void;
  setButtonShape: (buttonShape: ComponentShapePreference) => void;
  setFieldShape: (fieldShape: ComponentShapePreference) => void;
  setBadgeShape: (badgeShape: ComponentShapePreference) => void;
  setMotion: (motion: MotionPreference) => void;
  setNavigationMode: (navigationMode: NavigationModePreference) => void;
  setTabStyle: (tabStyle: TabStylePreference) => void;
  resetAppearanceDefaults: () => void;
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
      const component = controlShapeToComponentShape(controlShape);
      const next = {
        ...current,
        controlShape,
        // Legacy single Control Shape seeds Button + Field; Badge keeps its own default
        // unless already independently set via Appearance (Personal). POS/Org path.
        buttonShape: component,
        fieldShape: component,
      };
      persist(next);
      return next;
    });
  }, []);

  const setButtonShape = useCallback((buttonShape: ComponentShapePreference) => {
    setPreferences((current) => {
      const next = {
        ...current,
        buttonShape,
        controlShape: componentShapeToControlShape(buttonShape),
      };
      persist(next);
      return next;
    });
  }, []);

  const setFieldShape = useCallback((fieldShape: ComponentShapePreference) => {
    setPreferences((current) => {
      const next = { ...current, fieldShape };
      persist(next);
      return next;
    });
  }, []);

  const setBadgeShape = useCallback((badgeShape: ComponentShapePreference) => {
    setPreferences((current) => {
      const next = { ...current, badgeShape };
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

  const resetAppearanceDefaults = useCallback(() => {
    setPreferences((current) => {
      const next: UiPreferences = {
        ...current,
        theme: "system",
        primaryColor: "green",
        backgroundColor: "theme",
        controlShape: "soft",
        buttonShape: "soft",
        fieldShape: "soft",
        badgeShape: "pill",
        motion: "system",
      };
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
      setButtonShape,
      setFieldShape,
      setBadgeShape,
      setMotion,
      setNavigationMode,
      setTabStyle,
      resetAppearanceDefaults,
    }),
    [
      preferences,
      setTheme,
      setLocale,
      setDensity,
      setPrimaryColor,
      setBackgroundColor,
      setControlShape,
      setButtonShape,
      setFieldShape,
      setBadgeShape,
      setMotion,
      setNavigationMode,
      setTabStyle,
      resetAppearanceDefaults,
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

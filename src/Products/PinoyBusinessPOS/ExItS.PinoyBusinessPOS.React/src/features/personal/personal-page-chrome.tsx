import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useLocation } from "react-router-dom";
import type { PageHeaderProps } from "@/components/exits/PageHeader";
import { isPersonalHomePath } from "@/features/shell/shell-home-href";
import type { MessageKey } from "@/i18n/messages";

export type PersonalHomeGreetingChrome = {
  displayName: string;
  greetingKey: MessageKey;
  avatarPhotoSrc: string | null;
};

export type PersonalPageChromeVariant = "home-greeting" | "page";

export type PersonalPageChromeState = {
  variant: PersonalPageChromeVariant;
  /** Hosted PageHeader props (page variant). */
  pageHeader: PageHeaderProps | null;
  /** Home greeting content (home-greeting variant). */
  homeGreeting: PersonalHomeGreetingChrome | null;
};

export type PersonalPageChromeContextValue = {
  state: PersonalPageChromeState;
  setPageHeader: (props: PageHeaderProps | null) => void;
  setHomeGreeting: (props: PersonalHomeGreetingChrome | null) => void;
  /** True when PageHeader should host into the shell Top Bar instead of rendering inline. */
  hostPageHeader: boolean;
};

const PersonalPageChromeContext = createContext<PersonalPageChromeContextValue | null>(null);

export function PersonalPageChromeProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isHome = isPersonalHomePath(location.pathname);
  const [pageHeader, setPageHeaderState] = useState<PageHeaderProps | null>(null);
  const [homeGreeting, setHomeGreetingState] = useState<PersonalHomeGreetingChrome | null>(null);

  useEffect(() => {
    setPageHeaderState(null);
    if (!isHome) {
      setHomeGreetingState(null);
    }
  }, [location.pathname, isHome]);

  const setPageHeader = useCallback((props: PageHeaderProps | null) => {
    setPageHeaderState(props);
  }, []);

  const setHomeGreeting = useCallback((props: PersonalHomeGreetingChrome | null) => {
    setHomeGreetingState(props);
  }, []);

  const value = useMemo<PersonalPageChromeContextValue>(
    () => ({
      state: {
        variant: isHome ? "home-greeting" : "page",
        pageHeader,
        homeGreeting,
      },
      setPageHeader,
      setHomeGreeting,
      hostPageHeader: true,
    }),
    [homeGreeting, isHome, pageHeader, setHomeGreeting, setPageHeader],
  );

  return (
    <PersonalPageChromeContext.Provider value={value}>
      {children}
    </PersonalPageChromeContext.Provider>
  );
}

// Hooks co-located with provider (same pattern as other Personal chrome contexts).
// eslint-disable-next-line react-refresh/only-export-components -- context hooks
export function usePersonalPageChrome(): PersonalPageChromeContextValue {
  const ctx = useContext(PersonalPageChromeContext);
  if (!ctx) {
    throw new Error("usePersonalPageChrome must be used within PersonalPageChromeProvider");
  }
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components -- context hooks
export function useOptionalPersonalPageChrome(): PersonalPageChromeContextValue | null {
  return useContext(PersonalPageChromeContext);
}

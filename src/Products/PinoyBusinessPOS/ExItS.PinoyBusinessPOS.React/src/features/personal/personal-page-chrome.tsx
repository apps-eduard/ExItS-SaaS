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

/**
 * Leave safeguard for shell Home navigation (focused Top Bar Home icon).
 * Pages register while dirty / submitting; clear on unmount or settle.
 */
export type PersonalNavigationLeaveGuard = {
  /** When true, Home navigation must confirm or hard-block. */
  blocked: boolean;
  /** Soft block: `window.confirm` message. Ignored when `hardBlock`. */
  message?: string | null;
  /** Active submission — block without confirm. */
  hardBlock?: boolean;
};

export type PersonalPageChromeState = {
  variant: PersonalPageChromeVariant;
  /** Hosted PageHeader props (page variant). */
  pageHeader: PageHeaderProps | null;
  /** Home greeting content (home-greeting variant). */
  homeGreeting: PersonalHomeGreetingChrome | null;
  /**
   * Optional Top Bar extension (Search / tools / filters).
   * Hosted by `PersonalTopBar` — pages declare via `PersonalTopBarExtension`.
   */
  topBarExtension: ReactNode | null;
  /** Unsaved / submitting guard for shell Home. */
  navigationLeaveGuard: PersonalNavigationLeaveGuard | null;
};

export type PersonalPageChromeContextValue = {
  state: PersonalPageChromeState;
  setPageHeader: (props: PageHeaderProps | null) => void;
  setHomeGreeting: (props: PersonalHomeGreetingChrome | null) => void;
  setTopBarExtension: (node: ReactNode | null) => void;
  setNavigationLeaveGuard: (guard: PersonalNavigationLeaveGuard | null) => void;
  /** True when PageHeader should host into the shell Top Bar instead of rendering inline. */
  hostPageHeader: boolean;
};

const PersonalPageChromeContext = createContext<PersonalPageChromeContextValue | null>(null);

export function PersonalPageChromeProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isHome = isPersonalHomePath(location.pathname);
  const [pageHeader, setPageHeaderState] = useState<PageHeaderProps | null>(null);
  const [homeGreeting, setHomeGreetingState] = useState<PersonalHomeGreetingChrome | null>(null);
  const [topBarExtension, setTopBarExtensionState] = useState<ReactNode | null>(null);
  const [navigationLeaveGuard, setNavigationLeaveGuardState] =
    useState<PersonalNavigationLeaveGuard | null>(null);

  /**
   * Do NOT clear `pageHeader` / `topBarExtension` here — that races the next
   * page's `useLayoutEffect` and flashes empty chrome. Unmount cleanup on
   * `PageHeader` / `PersonalTopBarExtension` clears the previous registration.
   */
  useEffect(() => {
    if (!isHome) {
      setHomeGreetingState(null);
    }
  }, [location.pathname, isHome]);

  useEffect(() => {
    setNavigationLeaveGuardState(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!navigationLeaveGuard?.blocked) {
      return;
    }
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [navigationLeaveGuard?.blocked]);

  const setPageHeader = useCallback((props: PageHeaderProps | null) => {
    setPageHeaderState(props);
  }, []);

  const setHomeGreeting = useCallback((props: PersonalHomeGreetingChrome | null) => {
    setHomeGreetingState(props);
  }, []);

  const setTopBarExtension = useCallback((node: ReactNode | null) => {
    setTopBarExtensionState(node);
  }, []);

  const setNavigationLeaveGuard = useCallback((guard: PersonalNavigationLeaveGuard | null) => {
    setNavigationLeaveGuardState(guard);
  }, []);

  const value = useMemo<PersonalPageChromeContextValue>(
    () => ({
      state: {
        variant: isHome ? "home-greeting" : "page",
        pageHeader,
        homeGreeting,
        topBarExtension,
        navigationLeaveGuard,
      },
      setPageHeader,
      setHomeGreeting,
      setTopBarExtension,
      setNavigationLeaveGuard,
      hostPageHeader: true,
    }),
    [
      homeGreeting,
      isHome,
      navigationLeaveGuard,
      pageHeader,
      setHomeGreeting,
      setNavigationLeaveGuard,
      setPageHeader,
      setTopBarExtension,
      topBarExtension,
    ],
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

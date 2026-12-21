import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { BrowserSessionSnapshot } from "@/api/platform/browser-session";
import {
  fetchCurrentSession,
  loginWithPassword,
  logoutSession,
} from "@/api/platform/platform-auth-client";
import {
  clearPlatformAntiforgeryToken,
  prefetchPlatformAntiforgeryToken,
  refreshPlatformAntiforgeryToken,
} from "@/api/platform/platform-http";
import { clearBuyerAccessToken } from "@/api/products/pos/buyer-access-token";
import {
  buildAuthLoginFailure,
  type AuthLoginFailureDiagnostic,
} from "@/diagnostics/auth-login-failure";
import { clearGlobalClientErrorOverlay } from "@/diagnostics/global-error-reporter";
import {
  clearPendingRemoteLogout,
  completePendingRemoteLogoutIfNeeded,
  hasPendingRemoteLogout,
  markPendingRemoteLogout,
} from "@/session/remote-logout-retry";
import {
  resetAuthenticationLostLatch,
  setAuthenticationLostHandler,
} from "@/session/session-expiry";

/**
 * Pinoy One sessions are online-only (PERS-WEB-ONLINE-ONLY-01). There is no offline grant,
 * offline PIN or cold-start state: an unreachable Platform shows the online-required boot.
 */
export type SessionStatus = "loading" | "authenticated" | "unauthenticated" | "expired";

export type SignOutResult =
  | {
      ok: true;
      reason: "logged_out" | "already_signed_out";
      remoteLogoutPending?: boolean;
      nextRoute: "/sign-in";
    }
  | { ok: false; detail: string };

export type SignInResult = { ok: true } | { ok: false; failure: AuthLoginFailureDiagnostic };

type SessionContextValue = {
  status: SessionStatus;
  session: BrowserSessionSnapshot | null;
  signIn: (usernameOrEmail: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<SignOutResult>;
  refreshSession: () => Promise<SessionStatus>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function clearClientSessionArtifacts(queryClient: { clear: () => void }): void {
  queryClient.clear();
  clearPlatformAntiforgeryToken();
  clearBuyerAccessToken();
}

type BootstrapSessionResult = {
  status: SessionStatus;
  session: BrowserSessionSnapshot | null;
};

const SIGNED_OUT: BootstrapSessionResult = { status: "unauthenticated", session: null };

/** Coalesce concurrent bootstrap callers (effect + refreshSession) onto one /auth/me. */
let bootstrapSessionInFlight: Promise<BootstrapSessionResult> | null = null;

async function resolveBootstrapSession(): Promise<BootstrapSessionResult> {
  if (bootstrapSessionInFlight) {
    return bootstrapSessionInFlight;
  }

  bootstrapSessionInFlight = (async (): Promise<BootstrapSessionResult> => {
    if (hasPendingRemoteLogout()) {
      const cleared = await completePendingRemoteLogoutIfNeeded();
      if (!cleared) {
        clearPlatformAntiforgeryToken();
        clearBuyerAccessToken();
        return SIGNED_OUT;
      }
    }

    try {
      const result = await fetchCurrentSession();
      if (result.status === "authenticated") {
        clearPendingRemoteLogout();
        return { status: "authenticated", session: result.session };
      }
      if (result.status === "expired") {
        return { status: "expired", session: null };
      }
    } catch {
      // Network failure: Consumer is online-only, so this resolves to signed out.
    }
    return SIGNED_OUT;
  })().finally(() => {
    bootstrapSessionInFlight = null;
  });

  return bootstrapSessionInFlight;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const signInLock = useRef(false);
  const signOutLock = useRef(false);
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [session, setSession] = useState<BrowserSessionSnapshot | null>(null);

  const markSessionExpired = useCallback(() => {
    setSession(null);
    setStatus("expired");
    clearClientSessionArtifacts(queryClient);
    clearGlobalClientErrorOverlay();
  }, [queryClient]);

  useEffect(() => {
    setAuthenticationLostHandler(() => {
      markSessionExpired();
    });
    return () => setAuthenticationLostHandler(null);
  }, [markSessionExpired]);

  useEffect(() => {
    void prefetchPlatformAntiforgeryToken();
    let cancelled = false;
    void resolveBootstrapSession().then((resolved) => {
      if (cancelled) {
        return;
      }
      setSession(resolved.session);
      setStatus(resolved.status);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(
    async (usernameOrEmail: string, password: string): Promise<SignInResult> => {
      if (signInLock.current) {
        return {
          ok: false,
          failure: buildAuthLoginFailure(new Error("Sign in is already in progress.")),
        };
      }
      signInLock.current = true;
      try {
        queryClient.clear();
        clearBuyerAccessToken();
        clearPendingRemoteLogout();
        resetAuthenticationLostLatch();
        const result = await loginWithPassword(usernameOrEmail, password);
        if (!result.ok) {
          return result;
        }
        await refreshPlatformAntiforgeryToken();
        setSession(result.session);
        setStatus("authenticated");
        return { ok: true };
      } catch (error) {
        return { ok: false, failure: buildAuthLoginFailure(error) };
      } finally {
        signInLock.current = false;
      }
    },
    [queryClient],
  );

  const signOut = useCallback(async (): Promise<SignOutResult> => {
    if (signOutLock.current) {
      return { ok: false, detail: "Sign out is already in progress." };
    }
    signOutLock.current = true;
    try {
      clearClientSessionArtifacts(queryClient);
      setSession(null);
      setStatus("unauthenticated");
      try {
        const reason = await logoutSession();
        clearPendingRemoteLogout();
        return { ok: true, reason, nextRoute: "/sign-in" };
      } catch {
        markPendingRemoteLogout();
        return { ok: true, reason: "logged_out", remoteLogoutPending: true, nextRoute: "/sign-in" };
      }
    } finally {
      signOutLock.current = false;
    }
  }, [queryClient]);

  const refreshSession = useCallback(async () => {
    const resolved = await resolveBootstrapSession();
    setSession(resolved.session);
    setStatus(resolved.status);
    if (resolved.status === "unauthenticated" || resolved.status === "expired") {
      clearClientSessionArtifacts(queryClient);
    }
    return resolved.status;
  }, [queryClient]);

  const value = useMemo(
    () => ({ status, session, signIn, signOut, refreshSession }),
    [refreshSession, session, signIn, signOut, status],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return context;
}

export function isAuthenticatedStatus(status: SessionStatus): boolean {
  return status === "authenticated";
}

/** @internal Vitest hook for bootstrap behavior without mounting SessionProvider. */
export async function resolveBootstrapSessionForTests() {
  return resolveBootstrapSession();
}

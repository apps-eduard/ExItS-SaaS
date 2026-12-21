import type { ReactNode } from "react";
import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { businessStaffSignInUrl } from "@/business-handoff/business-app-origin";
import { OnlineRequiredBoot } from "@/components/exits/OnlineRequiredBoot";
import { AppBootLoader } from "@/components/exits/loading/AppBootLoader";
import { useOptionalConnectivity } from "@/connectivity/ConnectivityProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { sessionAccountClass, type AccountClassName } from "@/session/account-class";
import { isAuthenticatedStatus, useSession } from "@/session/SessionProvider";

export function SessionLoading() {
  const { t } = useI18n();
  return (
    <AppBootLoader
      label={t("loading.preparingWorkspace")}
      brand={t("app.name")}
      testId="session-checking"
    />
  );
}

function useBrowserOffline(): boolean {
  const connectivity = useOptionalConnectivity();
  return connectivity != null
    ? !connectivity.isOnline
    : typeof navigator !== "undefined" && !navigator.onLine;
}

/** Pinoy One is online-only: when Platform is unreachable the user sees the online-required boot. */
export function RequireSession({ children }: { children: ReactNode }) {
  const { status, refreshSession } = useSession();
  const location = useLocation();
  const connectivity = useOptionalConnectivity();
  const offline = useBrowserOffline();
  const [retrying, setRetrying] = useState(false);

  if (status === "loading") {
    return <SessionLoading />;
  }
  if (status === "expired") {
    return <Navigate to="/sign-in" replace state={{ expired: true, from: location.pathname }} />;
  }
  if (isAuthenticatedStatus(status)) {
    return children;
  }
  if (offline) {
    return (
      <OnlineRequiredBoot
        retrying={retrying}
        onRetry={async () => {
          setRetrying(true);
          try {
            const restored = connectivity ? await connectivity.retry() : true;
            if (restored) {
              await refreshSession();
            }
          } finally {
            setRetrying(false);
          }
        }}
      />
    );
  }
  return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { status } = useSession();

  if (status === "loading") {
    return <SessionLoading />;
  }
  if (status === "authenticated") {
    return <Navigate to="/" replace />;
  }
  return children;
}

/**
 * Enforces server-reported AccountClass. Never infers class from email/username.
 * LinkedPersonalUserId is correlation only and must not bypass this guard.
 */
export function RequireAccountClass({
  allow,
  children,
}: {
  allow: readonly AccountClassName[];
  children: ReactNode;
}) {
  const { status, session } = useSession();
  const location = useLocation();

  if (status === "loading") {
    return <SessionLoading />;
  }
  if (status === "expired") {
    return <Navigate to="/sign-in" replace state={{ expired: true, from: location.pathname }} />;
  }
  if (!isAuthenticatedStatus(status)) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }

  const accountClass = sessionAccountClass(session);
  if (accountClass && allow.includes(accountClass)) {
    return children;
  }

  return <AccountClassDenied accountClass={accountClass} />;
}

/**
 * Organization staff and Platform accounts do not use Pinoy One. Staff continue on Business
 * with their organization login; nothing here converts or reuses their session.
 */
export function AccountClassDenied({
  accountClass,
}: {
  accountClass: AccountClassName | null;
}) {
  const { t } = useI18n();
  return (
    <div
      className="flex min-h-dvh w-full flex-col items-center justify-center gap-3 px-6 text-center"
      data-testid="account-class-denied"
    >
      <h1 className="m-0 max-w-md text-[length:var(--exits-text-xl)] font-semibold">
        {t("accountClass.deniedTitle")}
      </h1>
      <p className="m-0 max-w-md text-[length:var(--exits-text-sm)] text-muted">
        {t("accountClass.deniedLede")}
      </p>
      <p className="m-0 max-w-md text-[length:var(--exits-text-sm)] text-muted">
        {t("accountClass.deniedDetail")}
      </p>
      {accountClass === "Organization" ? (
        <a
          className="text-[length:var(--exits-text-sm)] font-semibold text-primary underline-offset-4 hover:underline"
          href={businessStaffSignInUrl(null)}
          data-testid="account-class-denied-business-link"
        >
          {t("consumer.openPinoyBusiness")}
        </a>
      ) : null}
    </div>
  );
}

export function RequirePersonalSession({ children }: { children: ReactNode }) {
  return <RequireAccountClass allow={["Personal"]}>{children}</RequireAccountClass>;
}

/**
 * Staff invitation accept: anonymous or Personal only.
 * Organization/Platform sessions cannot convert via LinkedPersonalUserId or accept-as-personal.
 */
export function AllowInvitationAccept({ children }: { children: ReactNode }) {
  const { status, session } = useSession();
  const location = useLocation();

  if (status === "loading") {
    return <SessionLoading />;
  }

  if (status === "expired") {
    return <Navigate to="/sign-in" replace state={{ expired: true, from: location.pathname }} />;
  }

  if (status === "authenticated") {
    const accountClass = sessionAccountClass(session);
    if (accountClass === "Organization" || accountClass === "Platform") {
      return <AccountClassDenied accountClass={accountClass} />;
    }
  }

  return children;
}

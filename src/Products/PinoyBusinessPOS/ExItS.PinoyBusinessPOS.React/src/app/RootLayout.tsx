import { lazy, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AppTopBar } from "@/components/exits/AppTopBar";
import { WorkspaceTransitionOverlay } from "@/components/exits/loading/WorkspaceTransitionOverlay";
import { PersonalMerchantCartProvider } from "@/features/customer-ordering/PersonalMerchantCartProvider";
import { isAccountContextSwitchPath } from "@/features/account/account-context-switch-route";
import { AdminManagementShell } from "@/features/admin/AdminManagementShell";
import { shouldUseAdminManagementShell } from "@/features/admin/admin-nav-config";
import { OperationsShell } from "@/features/operations/OperationsShell";
import { shouldUseOperationsShell } from "@/features/operations/operations-nav-config";
import { OrgBottomNav } from "@/features/shell/OrgBottomNav";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import {
  isSellTransactionPath,
  useOrgBottomNavHidden,
} from "@/features/sell/sell-org-bottom-nav-chrome";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import { AppShell } from "@/layouts/AppShell";
import { isAuthenticatedOrColdStartOffline, useSession } from "@/session/SessionProvider";
import { WorkspaceBootNavigator } from "@/workspace/WorkspaceBootNavigator";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

const UiStandardsDevShell = import.meta.env.DEV
  ? lazy(() =>
      import("@/features/ui-standards/UiStandardsDevChrome").then((module) => ({
        default: module.UiStandardsDevShell,
      })),
    )
  : null;

export function RootLayout() {
  const { t } = useI18n();
  const location = useLocation();
  const isContextSwitch = isAccountContextSwitchPath(location.pathname);
  const isPersonalRoute = location.pathname.startsWith("/personal");
  const isPersonal = isPersonalRoute || isContextSwitch;
  const isOnboarding = location.pathname.startsWith("/onboarding");
  const { status: sessionStatus } = useSession();
  const { status: workspaceStatus, boundWorkspace, sessionGrant } = useWorkspace();
  const cartOverlayHidesNav = useOrgBottomNavHidden();
  const sellTransactionHidesNav = isSellTransactionPath(location.pathname);
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);
  const useAdminShell =
    !isPersonal &&
    !isOnboarding &&
    isAuthenticatedOrColdStartOffline(sessionStatus) &&
    boundWorkspace != null &&
    shouldUseAdminManagementShell({
      experience: boundWorkspace.experience,
      pathname: location.pathname,
    });
  const useOpsShell =
    !isPersonal &&
    !isOnboarding &&
    !useAdminShell &&
    isAuthenticatedOrColdStartOffline(sessionStatus) &&
    boundWorkspace != null &&
    shouldUseOperationsShell({
      experience: boundWorkspace.experience,
      pathname: location.pathname,
      grant: sessionGrant,
    });
  const isUiStandards =
    import.meta.env.DEV &&
    (location.pathname === "/ui-standards" || location.pathname.startsWith("/ui-standards/"));
  const showOrgBottomNav =
    !isPersonal &&
    !isOnboarding &&
    !isUiStandards &&
    !useAdminShell &&
    !useOpsShell &&
    !isDesktop &&
    isAuthenticatedOrColdStartOffline(sessionStatus) &&
    boundWorkspace != null;
  const orgBottomNavVisible =
    showOrgBottomNav && !cartOverlayHidesNav && !sellTransactionHidesNav;
  const operationsHideBottomNav =
    isDesktop || cartOverlayHidesNav || sellTransactionHidesNav;

  const showWorkspaceTransition = workspaceStatus === "binding";
  const isSellFloor =
    location.pathname === "/sell" || location.pathname.startsWith("/sell/");

  return (
    <>
      <WorkspaceBootNavigator />
      <PersonalMerchantCartProvider>
        {isUiStandards && UiStandardsDevShell ? (
          <Suspense fallback={null}>
            <UiStandardsDevShell>
              <Outlet />
            </UiStandardsDevShell>
          </Suspense>
        ) : useAdminShell ? (
          <AdminManagementShell header={<AppTopBar hideDesktopBrand />}>
            <Outlet />
          </AdminManagementShell>
        ) : useOpsShell ? (
          <OperationsShell
            header={<AppTopBar hideDesktopBrand />}
            sellFloor={isSellFloor}
            hideBottomNav={operationsHideBottomNav}
          >
            <Outlet />
          </OperationsShell>
        ) : isPersonalRoute ? (
          /* PersonalShell owns full-viewport chrome (sidebar + content) — do not nest in max-w AppShell. */
          <Outlet />
        ) : (
          <AppShell
            header={isPersonal ? undefined : <AppTopBar />}
            withOrgBottomNav={orgBottomNavVisible}
            sellFloor={isSellFloor}
            experience={isPersonal ? "personal" : "business"}
          >
            <Outlet />
          </AppShell>
        )}
        {orgBottomNavVisible ? <OrgBottomNav /> : null}
        <WorkspaceTransitionOverlay
          active={showWorkspaceTransition}
          label={t("loading.switchingWorkspace")}
          detail={boundWorkspace?.organizationDisplayName ?? null}
        />
      </PersonalMerchantCartProvider>
    </>
  );
}

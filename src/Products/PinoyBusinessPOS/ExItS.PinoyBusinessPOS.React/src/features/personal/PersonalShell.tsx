import { useEffect, useState } from "react";
import { ensurePersonalSymbols, symbol } from "@/components/icons/MaterialSymbol";

const FullSidebarIcon = symbol("keyboard_double_arrow_left");
const IconSidebarIcon = symbol("chevron_left");
const HiddenSidebarIcon = symbol("keyboard_double_arrow_right");
const MenuIcon = symbol("menu");
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AccountMenu } from "@/components/exits/AccountMenu";
import { ShellConnectionButton } from "@/components/exits/ShellConnectionButton";
import { ShellHomeButton } from "@/components/exits/ShellHomeButton";
import { ShellNotificationButton } from "@/components/exits/ShellNotificationButton";
import { ShellPreferencesButton } from "@/components/exits/ShellPreferencesButton";
import { ShellDesignStudioButton } from "@/components/exits/ShellDesignStudioButton";
import { ShellUiStandardsButton } from "@/components/exits/ShellUiStandardsButton";
import { ShellSidebarModeButton } from "@/components/exits/ShellSidebarModeButton";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";
import { IconButton } from "@/components/ui/icon-button";
import { PersonalAvatarProvider } from "@/features/personal/PersonalAvatarProvider";
import { PersonalBottomNav } from "@/features/personal/PersonalBottomNav";
import { PersonalInstallHomeOffer } from "@/features/personal/PersonalInstallOffer";
import { useNotificationsOverlay } from "@/features/personal/NotificationsOverlay";
import {
  PersonalMobileNavProvider,
} from "@/features/personal/personal-mobile-nav-context";
import { PersonalSidebar } from "@/features/personal/PersonalSidebar";
import { PersonalThemeModeButton } from "@/features/personal/PersonalThemeModeButton";
import { formatUnreadNotificationBadge } from "@/features/personal/personal-notifications";
import { usePersonalNotificationUnreadCountQuery } from "@/features/personal/people-queries";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

export function PersonalShell() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useSession();
  const { clearBoundWorkspace } = useWorkspace();
  const { openNotifications } = useNotificationsOverlay();
  const [signingOut, setSigningOut] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);

  useEffect(() => {
    ensurePersonalSymbols();
  }, []);

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname, isDesktop]);

  useEffect(() => {
    if (isDesktop || !navOpen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNavOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isDesktop, navOpen]);

  const unreadQuery = usePersonalNotificationUnreadCountQuery();
  const unreadCount = unreadQuery.data ?? 0;
  const badge = formatUnreadNotificationBadge(unreadCount);
  const isHomeV2Preview =
    import.meta.env.DEV && location.pathname.startsWith("/personal/home-v2");

  async function handleSignOut() {
    if (signingOut) {
      return;
    }
    setSigningOut(true);
    const result = await signOut();
    if (!result.ok) {
      setSigningOut(false);
      return;
    }
    clearBoundWorkspace();
    navigate(result.nextRoute, { replace: true });
  }

  return (
    <PersonalAvatarProvider>
      <PersonalMobileNavProvider open={navOpen} setOpen={setNavOpen}>
      <div
        className={cn(
          "personal-crystal-screen",
          isHomeV2Preview && "personal-crystal-screen--home-v2",
        )}
        data-testid="personal-crystal-screen"
      >
        <div className="personal-shell-atmosphere" aria-hidden="true" data-testid="personal-shell-atmosphere">
          <div className="personal-shell-atmosphere__canvas" />
          <svg
            className="personal-shell-atmosphere__waves"
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            fill="none"
            focusable="false"
          >
            {/*
              Thin ribbons in the UPPER greeting zone only.
              Keep geometry near y=0..120 so the top of the viewport is not an empty band.
              Do not close paths to the viewBox floor (oversized black slabs).
            */}
            <path
              className="personal-shell-atmosphere__wave personal-shell-atmosphere__wave--a"
              d="M0 36C168 12 312 4 480 20C696 44 816 92 1008 100C1176 108 1320 76 1440 52L1440 76C1320 100 1176 132 1008 124C816 116 696 68 480 52C312 40 168 48 0 64Z"
            />
            <path
              className="personal-shell-atmosphere__wave personal-shell-atmosphere__wave--b"
              d="M0 72C192 48 336 40 528 56C744 76 864 120 1040 128C1200 136 1320 112 1440 92L1440 112C1320 132 1200 156 1040 148C864 140 744 96 528 80C336 64 192 72 0 92Z"
            />
            <path
              className="personal-shell-atmosphere__wave personal-shell-atmosphere__wave--c"
              d="M0 108C216 92 360 88 552 100C768 116 900 148 1080 156C1248 164 1344 148 1440 136L1440 156C1344 168 1248 184 1080 176C900 168 768 136 552 124C360 116 216 120 0 132Z"
            />
          </svg>
        </div>
        <div
          className={cn(
            "personal-shell admin-shell flex h-[100dvh] max-h-[100dvh] w-full min-w-0 flex-col overflow-hidden",
            /*
             * Flush chrome to viewport top — do NOT pad the shell with safe-area-inset-top.
             * Atmosphere would show through that pad as a gray band above sidebar/topbar.
             * Notch clearance lives on brand / topbar row (inner padding), not the shell.
             */
            "px-0 pt-0",
            /* Reserve space for absolute bottom nav inside the crystal frame. */
            isDesktop
              ? "pb-[env(safe-area-inset-bottom)]"
              : "pb-[calc(3.05rem+env(safe-area-inset-bottom))]",
            /* Desktop: full-height sidenav beside top bar + main. */
            "lg:flex-row lg:gap-0 lg:pt-0 lg:pb-[env(safe-area-inset-bottom)] lg:ps-[env(safe-area-inset-left)] lg:pe-[env(safe-area-inset-right)]",
          )}
          data-testid="personal-shell"
        >
        <a
          href="#main-content"
          className="sr-only z-50 rounded-[var(--exits-radius-md)] bg-primary px-3 py-2 text-primary-foreground"
        >
          {t("app.skipToContent")}
        </a>

        {!isDesktop && navOpen ? (
          <button
            type="button"
            className="personal-mobile-nav__backdrop"
            data-testid="personal-mobile-nav-backdrop"
            aria-label={t("shell.closeNavigation")}
            onClick={() => setNavOpen(false)}
          />
        ) : null}

        {/* Home V2: mobile drawer only (no desktop rail). Other Personal routes: desktop rail + mobile drawer. */}
        {isHomeV2Preview ? (
          !isDesktop && navOpen ? (
            <div
              id="personal-mobile-nav"
              className="admin-sidebar-rail personal-mobile-nav-rail"
              data-testid="personal-home-v2-sidenav"
            >
              <PersonalSidebar />
            </div>
          ) : null
        ) : (
          <div
            id="personal-mobile-nav"
            className={cn(
              "admin-sidebar-rail hidden min-h-0 lg:block",
              !isDesktop && navOpen && "personal-mobile-nav-rail",
            )}
            data-testid="personal-desktop-sidebar"
          >
            <PersonalSidebar />
          </div>
        )}

        <div
          className={cn(
            "admin-shell__column flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
            isHomeV2Preview && "personal-shell__column--home-v2",
          )}
        >
          {!isHomeV2Preview ? (
            <header
              className={cn(
                "app-top-bar app-top-bar--personal shrink-0",
                isDesktop && "app-top-bar--shell-desktop",
              )}
              data-testid="personal-top-bar"
            >
              <div className="app-top-bar__row app-top-bar__row--personal">
                <div
                  className="app-top-bar__leading"
                  data-testid="personal-top-bar-leading"
                >
                  {isDesktop ? (
                    <ShellSidebarModeButton
                      className="app-top-bar__action personal-sidebar-mode--glass"
                      icons={{
                        standard: <FullSidebarIcon className="size-5" aria-hidden="true" />,
                        compact: <IconSidebarIcon className="size-5" aria-hidden="true" />,
                        hidden: <HiddenSidebarIcon className="size-5" aria-hidden="true" />,
                      }}
                    />
                  ) : (
                    <IconButton
                      label={navOpen ? t("shell.closeNavigation") : t("shell.openNavigation")}
                      aria-expanded={navOpen}
                      aria-controls="personal-mobile-nav"
                      data-testid="personal-mobile-nav-toggle"
                      className="app-top-bar__action personal-mobile-nav-toggle"
                      onClick={() => setNavOpen((open) => !open)}
                    >
                      <MenuIcon className="size-5" aria-hidden="true" />
                    </IconButton>
                  )}
                </div>

                <div className="app-top-bar__actions app-top-bar__actions--personal">
                  <ShellHomeButton
                    to={PERSONAL_HOME_HREF}
                    label={t("topbar.home")}
                    testId="personal-shell-home"
                    className="app-top-bar__action"
                  />
                  <PersonalThemeModeButton className="app-top-bar__action" />
                  <ShellConnectionButton className="app-top-bar__action personal-topbar-secondary" />
                  <ShellNotificationButton
                    to="/personal/notifications"
                    label={t("shell.notifications.label")}
                    unreadLabel={t("shell.notifications.unreadLabel")}
                    badge={badge}
                    testId="personal-notification-bell"
                    className="app-top-bar__action"
                    onNavigate={() =>
                      openNotifications({
                        returnTo: `${location.pathname}${location.search}`,
                      })
                    }
                  />
                  <ShellDesignStudioButton
                    label={t("uiStandards.designStudio")}
                    className="app-top-bar__action personal-topbar-secondary"
                  />
                  <ShellUiStandardsButton
                    label={t("uiStandards.topbar")}
                    className="app-top-bar__action personal-topbar-secondary"
                  />
                  <ShellPreferencesButton
                    label={t("topbar.preferences")}
                    className="app-top-bar__action personal-topbar-secondary"
                  />
                  <AccountMenu
                    signingOut={signingOut}
                    onSignOut={() => void handleSignOut()}
                    compact={!isDesktop}
                  />
                </div>
              </div>
            </header>
          ) : null}

          <div className="admin-shell__body personal-shell__body mt-0 flex min-h-0 min-w-0 flex-1 gap-3 overflow-hidden lg:mt-0 lg:gap-0">
            <div className="admin-shell__main flex min-h-0 min-w-0 flex-1 flex-col gap-0 overflow-hidden">
              <main
                id="main-content"
                className={cn(
                  "admin-shell__content personal-shell__content min-h-0 min-w-0 flex-1",
                  isHomeV2Preview && "personal-shell__content--home-v2",
                )}
                tabIndex={-1}
              >
                {!isHomeV2Preview ? <PersonalInstallHomeOffer /> : null}
                <Outlet />
              </main>
            </div>
          </div>
        </div>
        </div>

        {/* Absolute inside crystal (not viewport-fixed) so the rim wraps shell + mobile nav.
            Home V2 DEV preview mounts ExitsMobileBottomNav itself — avoid double docks. */}
        {!isHomeV2Preview ? <PersonalBottomNav /> : null}
      </div>
      </PersonalMobileNavProvider>
    </PersonalAvatarProvider>
  );
}

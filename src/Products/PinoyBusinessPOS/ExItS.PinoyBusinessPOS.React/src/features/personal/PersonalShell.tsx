import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { ensurePersonalSymbols } from "@/components/icons/MaterialSymbol";
import { ExitsSignatureBackground } from "@/components/exits/signature-background";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/shadcn/sidebar";
import { isPersonalHomePath } from "@/features/shell/shell-home-href";
import { PersonalAvatarProvider } from "@/features/personal/PersonalAvatarProvider";
import { PersonalMobileBottomNav } from "@/features/personal/PersonalMobileBottomNav";
import { PersonalHomeV3MoreSheet } from "@/features/personal/home-v3/PersonalHomeV3MoreSheet";
import { PersonalHomeV3Sidebar } from "@/features/personal/home-v3/PersonalHomeV3Sidebar";
import { PersonalInstallHomeOffer } from "@/features/personal/PersonalInstallOffer";
import { PersonalPageChromeProvider } from "@/features/personal/personal-page-chrome";
import { PersonalPageTransition } from "@/features/personal/PersonalPageTransition";
import { PersonalScrollRestoration } from "@/features/personal/PersonalScrollRestoration";
import { PersonalShellDockClearance } from "@/features/personal/PersonalShellDockClearance";
import {
  PERSONAL_MOBILE_DOCK_OFFSET,
  resolvePersonalShellLayout,
} from "@/features/personal/personal-shell-layout";
import { PersonalTopBar } from "@/features/personal/PersonalTopBar";
import { useNotificationsOverlay } from "@/features/personal/NotificationsOverlay";
import { PersonalMobileNavProvider } from "@/features/personal/personal-mobile-nav-context";
import { formatUnreadNotificationBadge } from "@/features/personal/personal-notifications";
import { usePersonalNotificationUnreadCountQuery } from "@/features/personal/people-queries";
import { PersonalAppearanceHost } from "@/features/personal/appearance/PersonalAppearanceHost";
import {
  applyPersonalDesignSystemDocument,
  clearPersonalDesignSystemDocument,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { usePreferences } from "@/hooks/usePreferences";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";
import "@/features/personal/home-v3/personal-home-v3-nav.css";
import "@/features/personal/personal-shell-layout.css";

/** Phase 2A/2B baseline — 240px expanded / 64px icon rail */
const PERSONAL_V3_SIDEBAR_WIDTH = "15rem";
const PERSONAL_V3_SIDEBAR_WIDTH_ICON = "4rem";

export function PersonalShell() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { signOut } = useSession();
  const { clearBoundWorkspace } = useWorkspace();
  const { openNotifications } = useNotificationsOverlay();
  const { preferences, setNavigationMode } = usePreferences();
  const [signingOut, setSigningOut] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const scrollRef = useRef<HTMLElement | null>(null);
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);
  const isTabletOrDesktop = useMediaMin(768);
  const isTabletRail = isTabletOrDesktop && !isDesktop;
  const osReduceMotion = useReducedMotion();
  const reduceMotion = Boolean(osReduceMotion);
  const layout = resolvePersonalShellLayout(location.pathname);

  useEffect(() => {
    ensurePersonalSymbols();
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname, isDesktop]);

  useEffect(() => {
    if (isTabletOrDesktop) {
      setMoreOpen(false);
    }
  }, [isTabletOrDesktop]);

  // Single theme + shape source of truth: Preferences → document DS before paint.
  useLayoutEffect(() => {
    applyPersonalDesignSystemDocument({
      theme: preferences.theme,
      primaryColor: preferences.primaryColor,
      buttonShape: preferences.buttonShape,
      fieldShape: preferences.fieldShape,
      badgeShape: preferences.badgeShape,
    });
  }, [
    preferences.theme,
    preferences.primaryColor,
    preferences.buttonShape,
    preferences.fieldShape,
    preferences.badgeShape,
  ]);

  useLayoutEffect(() => {
    return () => {
      clearPersonalDesignSystemDocument();
    };
  }, []);

  const unreadQuery = usePersonalNotificationUnreadCountQuery();
  const unreadCount = unreadQuery.data ?? 0;
  const badge = formatUnreadNotificationBadge(unreadCount);
  const isHomeV3 = isPersonalHomePath(location.pathname);
  /** PersonalShell exclusively owns continuous Silk Ribbon on every Personal route. */
  const showSignatureSilk = true;
  const hideDockForHomeTablet = isHomeV3 && isTabletOrDesktop;
  const hideBottomNav = layout.hideBottomNav || hideDockForHomeTablet;
  const reserveMobileDockSpace = !isDesktop && !hideBottomNav;

  /** Portaled toasts lift above the floating dock when it is visible. */
  useEffect(() => {
    const root = document.documentElement;
    if (reserveMobileDockSpace) {
      root.setAttribute("data-exits-has-mobile-dock", "true");
    } else {
      root.removeAttribute("data-exits-has-mobile-dock");
    }
    return () => {
      root.removeAttribute("data-exits-has-mobile-dock");
    };
  }, [reserveMobileDockSpace]);

  const navMode = preferences.navigationMode;
  const forceCollapsed = isTabletRail;
  const sidebarHidden = !isHomeV3 && !isTabletRail && navMode === "hidden";
  const sidebarOpen = isTabletRail
    ? false
    : navMode === "standard" || navMode === "reveal"
      ? true
      : false;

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

  const crystalScreen = (
          <div
            className={cn(
              "personal-crystal-screen",
              isHomeV3 && "personal-crystal-screen--home-v3",
              showSignatureSilk && !isHomeV3 && "personal-crystal-screen--silk",
            )}
            data-testid="personal-crystal-screen"
            data-signature-silk={showSignatureSilk ? "true" : undefined}
          >
            {showSignatureSilk ? <ExitsSignatureBackground /> : null}
            <div
              className="personal-shell-atmosphere"
              aria-hidden="true"
              data-testid="personal-shell-atmosphere"
            >
              <div className="personal-shell-atmosphere__canvas" />
              <svg
                className="personal-shell-atmosphere__waves"
                viewBox="0 0 1440 200"
                preserveAspectRatio="none"
                fill="none"
                focusable="false"
              >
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

            <SidebarProvider
              open={sidebarOpen}
              onOpenChange={(open) => {
                if (forceCollapsed || sidebarHidden) return;
                setNavigationMode(open ? "standard" : "compact");
              }}
              className={cn(
                "personal-shell admin-shell personal-v3-nav-shell exits-shadcn-scope flex w-full min-w-0 flex-col overflow-hidden",
                "px-0 pt-0",
                "md:flex-row md:gap-0 md:pt-0",
                sidebarHidden && "personal-v3-nav-shell--sidebar-hidden",
              )}
              data-testid="personal-shell"
              data-reduced-motion={reduceMotion ? "true" : "false"}
              data-sidebar-hidden={sidebarHidden ? "true" : "false"}
              data-tablet-rail={isTabletRail ? "true" : "false"}
              data-header-behavior={layout.headerBehavior}
              data-navigation-mode={layout.navigationMode}
              data-focused-navigation={
                layout.navigationMode === "focused" ? "true" : "false"
              }
              data-hide-bottom-nav={hideBottomNav ? "true" : "false"}
              data-hide-top-bar={layout.hideTopBar ? "true" : "false"}
              data-reserve-mobile-dock={reserveMobileDockSpace ? "true" : "false"}
              style={
                {
                  "--sidebar-width": PERSONAL_V3_SIDEBAR_WIDTH,
                  "--sidebar-width-icon": PERSONAL_V3_SIDEBAR_WIDTH_ICON,
                  "--home-v3-sidebar-w": PERSONAL_V3_SIDEBAR_WIDTH,
                  "--home-v3-sidebar-w-collapsed": PERSONAL_V3_SIDEBAR_WIDTH_ICON,
                  "--personal-mobile-dock-offset": PERSONAL_MOBILE_DOCK_OFFSET,
                } as CSSProperties
              }
            >
              <a
                href="#main-content"
                className="sr-only z-50 rounded-[var(--exits-radius-md)] bg-primary px-3 py-2 text-primary-foreground"
              >
                {t("app.skipToContent")}
              </a>

              {/* Desktop/tablet persistent rail only — mobile uses More → right SideNav drawer. */}
              {!sidebarHidden && isTabletOrDesktop ? (
                <PersonalHomeV3Sidebar
                  presentation="rail"
                  forceCollapsed={forceCollapsed}
                  reduceMotion={reduceMotion}
                />
              ) : null}

              <div
                className={cn(
                  "admin-shell__column flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
                  isHomeV3 && "personal-shell__column--home-v3",
                )}
              >
                {!layout.hideTopBar ? (
                  <PersonalTopBar
                    isDesktop={isDesktop}
                    moreOpen={moreOpen}
                    onToggleMore={() => setMoreOpen((open) => !open)}
                    badge={badge}
                    unreadCount={unreadCount}
                    navigationMode={layout.navigationMode}
                    onOpenNotifications={() =>
                      openNotifications({
                        returnTo: `${location.pathname}${location.search}`,
                      })
                    }
                    signingOut={signingOut}
                    onSignOut={() => void handleSignOut()}
                  />
                ) : null}

                <div className="admin-shell__body personal-shell__body mt-0 flex min-h-0 min-w-0 flex-1 gap-3 overflow-hidden lg:mt-0 lg:gap-0">
                  <div className="admin-shell__main flex min-h-0 min-w-0 flex-1 flex-col gap-0 overflow-hidden">
                    <main
                      id="main-content"
                      ref={scrollRef}
                      className={cn(
                        "admin-shell__content personal-shell__content min-h-0 min-w-0 flex-1",
                        isHomeV3 && "personal-shell__content--home-v3",
                        reserveMobileDockSpace && "personal-shell__content--dock-clearance",
                      )}
                      data-testid="personal-shell-scroll"
                      data-primary-scroll="true"
                      data-dock-clearance={reserveMobileDockSpace ? "true" : "false"}
                      tabIndex={-1}
                      inert={moreOpen ? true : undefined}
                    >
                      <div
                        className="personal-shell__scroll-top-sentinel"
                        data-testid="personal-shell-scroll-top-sentinel"
                        aria-hidden
                      />
                      <PersonalScrollRestoration scrollRef={scrollRef} />
                      {!isHomeV3 ? <PersonalInstallHomeOffer /> : null}
                      <PersonalPageTransition reduceMotion={reduceMotion}>
                        <Outlet />
                      </PersonalPageTransition>
                      {/* Real flow spacer — after routed content so max scroll clears the dock */}
                      {reserveMobileDockSpace ? <PersonalShellDockClearance /> : null}
                    </main>
                  </div>
                </div>
              </div>

              {!hideBottomNav ? (
                <div
                  className={cn(
                    "personal-mobile-bottom-slot exits-shadcn-scope",
                    hideDockForHomeTablet &&
                      "personal-mobile-bottom-slot--home-tablet-hidden",
                  )}
                  data-testid="personal-mobile-bottom-slot"
                >
                  <PersonalMobileBottomNav
                    onMore={() => setMoreOpen((open) => !open)}
                    moreExpanded={moreOpen}
                    reduceMotion={reduceMotion}
                    scrollContainerRef={scrollRef}
                  />
                  <PersonalHomeV3MoreSheet
                    open={moreOpen}
                    onOpenChange={setMoreOpen}
                    reduceMotion={reduceMotion}
                  />
                </div>
              ) : null}
            </SidebarProvider>
          </div>
  );

  return (
    <PersonalAvatarProvider>
      <PersonalMobileNavProvider open={moreOpen} setOpen={setMoreOpen}>
        <PersonalPageChromeProvider>
          <PersonalAppearanceHost>{crystalScreen}</PersonalAppearanceHost>
        </PersonalPageChromeProvider>
      </PersonalMobileNavProvider>
    </PersonalAvatarProvider>
  );
}

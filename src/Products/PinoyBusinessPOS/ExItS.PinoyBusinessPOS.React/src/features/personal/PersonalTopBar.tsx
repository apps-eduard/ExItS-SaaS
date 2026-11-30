import { symbol } from "@/components/icons/MaterialSymbol";
import { AccountMenu } from "@/components/exits/AccountMenu";
import { PageHeaderView } from "@/components/exits/PageHeader";
import { ShellConnectionButton } from "@/components/exits/ShellConnectionButton";
import { ShellDesignStudioButton } from "@/components/exits/ShellDesignStudioButton";
import { ShellHomeButton } from "@/components/exits/ShellHomeButton";
import { ShellNotificationButton } from "@/components/exits/ShellNotificationButton";
import { ShellPreferencesButton } from "@/components/exits/ShellPreferencesButton";
import { ShellSidebarModeButton } from "@/components/exits/ShellSidebarModeButton";
import { ShellUiStandardsButton } from "@/components/exits/ShellUiStandardsButton";
import { IconButton } from "@/components/ui/icon-button";
import { PersonalHomeGreetingBar } from "@/features/personal/PersonalHomeGreetingBar";
import { PersonalThemeModeButton } from "@/features/personal/PersonalThemeModeButton";
import { usePersonalPageChrome } from "@/features/personal/personal-page-chrome";
import {
  resolvePersonalTopBarMode,
  resolvePersonalTopBarVisibility,
} from "@/features/personal/personal-top-bar-contract";
import { PersonalTopBarSilkCover } from "@/features/personal/PersonalTopBarSilkCover";
import { usePersonalTopBarScrolled } from "@/features/personal/use-personal-top-bar-scrolled";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import "@/features/personal/personal-top-bar-contextual.css";
import "@/features/personal/personal-top-bar-extension.css";

const FullSidebarIcon = symbol("keyboard_double_arrow_left");
const IconSidebarIcon = symbol("chevron_left");
const HiddenSidebarIcon = symbol("keyboard_double_arrow_right");
const MenuIcon = symbol("menu");

export type PersonalTopBarProps = {
  isDesktop: boolean;
  moreOpen: boolean;
  onToggleMore: () => void;
  badge: string | null;
  onOpenNotifications: () => void;
  signingOut: boolean;
  onSignOut: () => void;
};

/**
 * Shell-owned Personal Top Bar — one persistent instance for all Personal routes.
 * Pages declare via `PageHeader` / `PersonalTopBarExtension` / `setHomeGreeting`
 * (see personal-top-bar-contract).
 */
export function PersonalTopBar({
  isDesktop,
  moreOpen,
  onToggleMore,
  badge,
  onOpenNotifications,
  signingOut,
  onSignOut,
}: PersonalTopBarProps) {
  const { t } = useI18n();
  const { state } = usePersonalPageChrome();
  const scrolled = usePersonalTopBarScrolled();
  const mode = resolvePersonalTopBarMode({
    isHome: state.variant === "home-greeting",
    pageHeader: state.pageHeader,
  });
  const visibility = resolvePersonalTopBarVisibility({
    pageHeader: state.pageHeader,
  });
  const isHomeGreeting = mode === "greeting";
  const isContextual = mode === "contextual";
  const hasExtension = Boolean(state.topBarExtension);

  if (visibility === "hide") {
    return null;
  }

  return (
    <div
      className={cn(
        "personal-top-bar shrink-0",
        isHomeGreeting && "personal-top-bar--home",
        !isHomeGreeting && "personal-top-bar--page",
        isContextual && "personal-top-bar--contextual",
        hasExtension && "personal-top-bar--extended",
      )}
      data-testid="personal-top-bar"
      data-variant={mode}
      data-topbar-mode={mode}
      data-topbar-visibility={visibility}
      data-scrolled={scrolled ? "true" : "false"}
      data-extended={hasExtension ? "true" : "false"}
      data-silk-cover="synchronized"
    >
      <PersonalTopBarSilkCover />
      {isHomeGreeting ? (
        state.homeGreeting ? (
          <PersonalHomeGreetingBar
            {...state.homeGreeting}
            signingOut={signingOut}
            onSignOut={onSignOut}
          />
        ) : (
          <div className="personal-top-bar__home-placeholder" aria-hidden />
        )
      ) : (
        <>
          {isContextual ? null : (
          <header
            className={cn(
              "app-top-bar app-top-bar--personal",
              isDesktop && "app-top-bar--shell-desktop",
            )}
            data-testid="personal-top-bar-global"
          >
            <div className="app-top-bar__row app-top-bar__row--personal">
              <div className="app-top-bar__leading" data-testid="personal-top-bar-leading">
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
                    label={moreOpen ? t("shell.closeNavigation") : t("shell.openNavigation")}
                    aria-expanded={moreOpen}
                    aria-controls="home-v3-more-sheet"
                    data-testid="personal-mobile-nav-toggle"
                    className="app-top-bar__action personal-mobile-nav-toggle"
                    onClick={onToggleMore}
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
                  onNavigate={onOpenNotifications}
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
                  variant="home"
                  signingOut={signingOut}
                  onSignOut={onSignOut}
                  compact={!isDesktop}
                />
              </div>
            </div>
          </header>
          )}

          {state.pageHeader ? (
            <div
              className={cn(
                "personal-top-bar__page-header",
                isContextual && "personal-top-bar__page-header--contextual",
              )}
              data-testid="personal-top-bar-page-header"
            >
              <PageHeaderView {...state.pageHeader} hostInShell={false} />
            </div>
          ) : null}

          {state.topBarExtension ? (
            <div
              className="personal-top-bar__extension"
              data-testid="personal-top-bar-extension"
            >
              {state.topBarExtension}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

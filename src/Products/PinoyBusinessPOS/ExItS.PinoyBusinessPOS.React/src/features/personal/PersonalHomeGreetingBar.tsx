import { AccountMenu } from "@/components/exits/AccountMenu";
import { ExitsThemeToggler } from "@/components/exits/ExitsThemeToggler";
import { ShellConnectionButton } from "@/components/exits/ShellConnectionButton";
import { ShellNotificationButton } from "@/components/exits/ShellNotificationButton";
import { ShellPreferencesButton } from "@/components/exits/ShellPreferencesButton";
import type { PersonalHomeGreetingChrome } from "@/features/personal/personal-page-chrome";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import "@/features/personal/home-v3/personal-home-v3-page.css";

type PersonalHomeGreetingBarProps = PersonalHomeGreetingChrome & {
  signingOut?: boolean;
  onSignOut?: () => void;
  /** Studio preview — fixture identity, no real logout/navigation. */
  demo?: boolean;
  className?: string;
  badge?: string | null;
  unreadCount?: number;
  onOpenNotifications?: () => void;
  showConnectionSync?: boolean;
  showNotifications?: boolean;
  showPreferences?: boolean;
  showAvatar?: boolean;
};

/**
 * Approved Home V3 greeting chrome — Option B (profile on the right).
 * Mounted by PersonalTopBar (shell-owned). Home-only: Connection, Notifications,
 * Preferences, Avatar (visibility from top-bar contract).
 */
export function PersonalHomeGreetingBar({
  displayName,
  greetingKey,
  avatarPhotoSrc,
  signingOut = false,
  onSignOut,
  demo = false,
  className,
  badge = null,
  unreadCount = 0,
  onOpenNotifications,
  showConnectionSync = true,
  showNotifications = true,
  showPreferences = true,
  showAvatar = true,
}: PersonalHomeGreetingBarProps) {
  const { t } = useI18n();
  const shortName = displayName.trim().split(/\s+/)[0] || displayName;

  return (
    <header
      className={cn("home-v3-page__header personal-top-bar__home-greeting", className)}
      data-testid="personal-home-greeting-bar"
      data-layout="option-b"
    >
      <div className="home-v3-page__header-main">
        <div className="home-v3-page__header-copy">
          <p className="home-v3-page__greeting" data-testid="personal-home-v3-greeting">
            {t(greetingKey)}
          </p>
          <h1 className="home-v3-page__title" data-testid="personal-home-v3-display-name">
            {shortName}
          </h1>
        </div>
      </div>
      <div className="home-v3-page__header-actions">
        {showConnectionSync && !demo ? (
          <ShellConnectionButton className="home-v3-page__connection" />
        ) : null}
        {showNotifications && !demo ? (
          <ShellNotificationButton
            to="/personal/notifications"
            label={t("shell.notifications.label")}
            unreadLabel={t("shell.notifications.unreadLabel")}
            badge={badge}
            unreadCount={unreadCount}
            testId="personal-home-notification-bell"
            onNavigate={onOpenNotifications}
          />
        ) : null}
        {showPreferences && !demo ? (
          <ShellPreferencesButton
            label={t("topbar.preferences")}
            className="home-v3-page__ui-standards-trigger"
            testId="personal-appearance-trigger"
          />
        ) : null}
        <ExitsThemeToggler cycle="light-dark" data-testid="personal-home-v3-theme-toggler" />
        {showAvatar ? (
          <AccountMenu
            variant="home"
            compact
            signingOut={signingOut}
            onSignOut={onSignOut ?? (() => undefined)}
            demo={demo}
            demoDisplayName={demo ? displayName : undefined}
            demoAvatarSrc={demo ? avatarPhotoSrc : undefined}
            className="home-v3-page__account-menu"
          />
        ) : null}
      </div>
    </header>
  );
}

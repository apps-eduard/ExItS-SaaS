import { ExitsThemeToggler } from "@/components/exits/ExitsThemeToggler";
import { AccountMenu } from "@/components/exits/AccountMenu";
import type { PersonalHomeGreetingChrome } from "@/features/personal/personal-page-chrome";
import { UiStandardsAppearanceTrigger } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceTrigger";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import "@/features/personal/home-v3/personal-home-v3-page.css";

type PersonalHomeGreetingBarProps = PersonalHomeGreetingChrome & {
  signingOut?: boolean;
  onSignOut?: () => void;
  /** Studio preview — fixture identity, no real logout/navigation. */
  demo?: boolean;
  className?: string;
};

/**
 * Approved Home V3 greeting chrome — Option B (profile on the right).
 * Mounted by PersonalTopBar (shell-owned).
 */
export function PersonalHomeGreetingBar({
  displayName,
  greetingKey,
  avatarPhotoSrc,
  signingOut = false,
  onSignOut,
  demo = false,
  className,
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
        <UiStandardsAppearanceTrigger className="home-v3-page__ui-standards-trigger" />
        <ExitsThemeToggler cycle="light-dark" data-testid="personal-home-v3-theme-toggler" />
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
      </div>
    </header>
  );
}

import { SlidersHorizontal } from "lucide-react";
import { ExitsThemeToggler } from "@/components/exits/ExitsThemeToggler";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { AccountMenu } from "@/components/exits/AccountMenu";
import { Button } from "@/components/shadcn/button";
import type { PersonalHomeGreetingChrome } from "@/features/personal/personal-page-chrome";
import { useOptionalPersonalAppearance } from "@/features/personal/appearance/PersonalAppearanceHost";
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
  const personalAppearance = useOptionalPersonalAppearance();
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
        {personalAppearance && !demo ? (
          <ExitsTooltip content="Preferences" placement="bottom">
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Preferences"
              aria-haspopup="dialog"
              aria-expanded={personalAppearance.open}
              data-testid="personal-appearance-trigger"
              onClick={() => personalAppearance.openAppearance()}
              className={cn("size-10 shrink-0", "home-v3-page__ui-standards-trigger")}
            >
              <SlidersHorizontal className="size-4" aria-hidden strokeWidth={2.25} />
            </Button>
          </ExitsTooltip>
        ) : null}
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

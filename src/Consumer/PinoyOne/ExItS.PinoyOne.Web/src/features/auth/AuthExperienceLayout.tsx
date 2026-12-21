import type { ReactNode } from "react";
import { ExitsThemeToggler } from "@/components/exits/ExitsThemeToggler";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/auth/auth-experience.css";

type AuthTab = "sign-in" | "sign-up";

type AuthExperienceLayoutProps = {
  activeTab: AuthTab;
  onTabChange: (tab: AuthTab) => void;
  children: ReactNode;
  /** Development-only dock (test users / port health). */
  belowCard?: ReactNode;
  offlineBanner?: ReactNode;
  /**
   * When false, hide Sign In / Sign Up mode chrome (forgot / activate / reset).
   * Default true for sign-in experience.
   */
  showModeChrome?: boolean;
  /** Optional form heading override (defaults from active tab). */
  formTitle?: string;
  formLede?: string;
  /** Rendered after mode-switch links (Offline PIN, etc.). */
  afterModeSwitch?: ReactNode;
};

function SignatureRibbonArtwork() {
  return (
    <div className="auth-brand-panel__ribbon" aria-hidden>
      <svg viewBox="0 0 640 480" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id="authSilkFill" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id="authSilkEdge" x1="0" y1="0.5" x2="1" y2="0.2">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path
          fill="url(#authSilkFill)"
          d="M-40 320 C80 420 220 250 340 290 C460 330 540 210 700 250 L700 520 L-40 520 Z"
        />
        <path
          fill="none"
          stroke="url(#authSilkEdge)"
          strokeWidth="18"
          strokeLinecap="round"
          d="M-20 300 C90 400 210 240 340 280 C470 320 560 190 690 240"
        />
        <path
          fill="url(#authSilkFill)"
          opacity="0.55"
          d="M-40 180 C120 40 260 220 400 120 C520 40 600 130 700 80 L700 0 L-40 0 Z"
        />
      </svg>
    </div>
  );
}

/**
 * Premium authentication shell — primary brand panel + opaque form panel.
 * Reuses existing Sign In / Sign Up state via activeTab / onTabChange.
 */
export function AuthExperienceLayout({
  activeTab,
  onTabChange,
  children,
  belowCard,
  offlineBanner,
  showModeChrome = true,
  formTitle,
  formLede,
  afterModeSwitch,
}: AuthExperienceLayoutProps) {
  const { t } = useI18n();
  const resolvedTitle =
    formTitle ??
    (showModeChrome
      ? activeTab === "sign-up"
        ? t("auth.welcomeCreate")
        : t("auth.welcomeBack")
      : null);
  const resolvedLede =
    formLede ??
    (showModeChrome
      ? activeTab === "sign-up"
        ? t("auth.welcomeCreateLede")
        : t("auth.welcomeBackLede")
      : null);

  return (
    <div
      className="auth-layout auth-experience"
      data-testid="auth-experience"
    >
      <aside
        className="auth-brand-panel"
        data-testid="auth-experience-hero"
        aria-label={t("auth.brandPanelLabel")}
      >
        <div className="auth-brand-panel__glow" aria-hidden />
        <SignatureRibbonArtwork />

        <div className="auth-brand-panel__header">
          <div className="auth-brand-panel__identity">
            <span className="auth-brand-panel__mark" aria-hidden>
              E
            </span>
            <div className="min-w-0">
              <p className="auth-brand-panel__wordmark">ExItS</p>
              <p className="auth-brand-panel__tagline">{t("auth.brandLine")}</p>
            </div>
          </div>
          <div className="auth-brand-panel__theme">
            <ExitsThemeToggler
              cycle="light-dark"
              data-testid="auth-theme-toggler"
            />
          </div>
        </div>

        <div className="auth-brand-panel__message">
          <h1 className="auth-brand-panel__heading">{t("auth.brandHeading")}</h1>
          <p className="auth-brand-panel__description">{t("auth.brandDescription")}</p>
        </div>
      </aside>

      <section
        className="auth-form-panel"
        data-testid="auth-experience-sheet"
        aria-label={t("auth.formPanelLabel")}
      >
        <div
          className="auth-form-content auth-entrance"
          data-testid="auth-experience-main"
        >
          {resolvedTitle ? (
            <header>
              <h2 className="auth-form-heading">{resolvedTitle}</h2>
              {resolvedLede ? <p className="auth-form-lede">{resolvedLede}</p> : null}
            </header>
          ) : null}

          {offlineBanner}

          {children}

          {showModeChrome ? (
            <div
              className="auth-mode-switch"
              role="tablist"
              aria-label={t("auth.tabsLabel")}
            >
              {activeTab === "sign-in" ? (
                <>
                  <span>{t("auth.newToExits")}</span>
                  <button
                    type="button"
                    role="tab"
                    className="auth-mode-switch__action"
                    data-testid="auth-tab-sign-up"
                    aria-selected="false"
                    onClick={() => onTabChange("sign-up")}
                  >
                    {t("auth.createAccountLink")}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className="sr-only"
                    data-testid="auth-tab-sign-in"
                    aria-selected="true"
                    tabIndex={-1}
                    onClick={() => onTabChange("sign-in")}
                  >
                    {t("auth.tabSignIn")}
                  </button>
                </>
              ) : (
                <>
                  <span>{t("auth.alreadyHaveAccount")}</span>
                  <button
                    type="button"
                    role="tab"
                    className="auth-mode-switch__action"
                    data-testid="auth-tab-sign-in"
                    aria-selected="false"
                    onClick={() => onTabChange("sign-in")}
                  >
                    {t("auth.signInLink")}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    className="sr-only"
                    data-testid="auth-tab-sign-up"
                    aria-selected="true"
                    tabIndex={-1}
                    onClick={() => onTabChange("sign-up")}
                  >
                    {t("auth.tabSignUp")}
                  </button>
                </>
              )}
            </div>
          ) : null}

          {afterModeSwitch}

          <p className="auth-form-footer">{t("auth.brandLine")}</p>
        </div>
      </section>

      {belowCard ? (
        <div data-testid="auth-experience-aside">{belowCard}</div>
      ) : null}
    </div>
  );
}

export function AuthOrDivider({ label }: { label?: string } = {}) {
  const { t } = useI18n();
  return (
    <div className="auth-or-divider" role="separator">
      <span className="auth-or-divider__line" aria-hidden />
      <span className="auth-or-divider__label">{label ?? t("auth.orDividerEmail")}</span>
      <span className="auth-or-divider__line" aria-hidden />
    </div>
  );
}

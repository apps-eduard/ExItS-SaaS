import { ArrowLeft, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Choice, DesignSystemRoot, TabPanel, Tabs } from "@/design-system";
import { AuthSeal, type AuthSealState } from "@/features/auth/AuthSeal";
import { usePreferences } from "@/hooks/usePreferences";
import { useI18n } from "@/i18n/I18nProvider";
import { usePrefersReducedMotion } from "@/lib/motion";
import "@/features/auth/auth-experience.css";

export type AuthTab = "sign-in" | "sign-up";

type AuthExperienceLayoutProps = {
  children: ReactNode;
  /** Only the sign-in page has tabs. The other pages have a title and a way back. */
  tabs?: { active: AuthTab; onChange: (tab: AuthTab) => void };
  title?: string;
  lede?: ReactNode;
  /** Way back to sign-in, above the title. */
  back?: boolean;
  /** Between the tabs or title and the content. Stays in place when the tab changes. */
  messages?: ReactNode;
  /** Under the content, the same for every tab. */
  footer?: ReactNode;
  belowCard?: ReactNode;
  seal?: AuthSealState;
};

const RESTING_SEAL: AuthSealState = { progress: 0, phase: "ready" };

/** The frame of every authentication page: the product on its ground, the work on a sheet. */
export function AuthExperienceLayout({
  children,
  tabs,
  title,
  lede,
  back,
  messages,
  footer,
  belowCard,
  seal = RESTING_SEAL,
}: AuthExperienceLayoutProps) {
  const { t } = useI18n();
  const calm = usePrefersReducedMotion();

  return (
    <DesignSystemRoot
      calm={calm}
      className="auth-experience"
      data-exits-experience="business"
      data-testid="auth-experience"
    >
      <BrowserBarColor />
      {/* Not a <header>: signed out, the page must not offer the banner of the application. */}
      <div className="auth-hero" data-testid="auth-experience-hero">
        <p className="auth-brand">
          <svg viewBox="0 0 100 100" aria-hidden>
            <circle className="auth-brand-ring" cx="50" cy="50" r="38" pathLength="100" />
            <circle className="auth-brand-core" cx="50" cy="50" r="13" />
          </svg>
          {t("auth.brandLine")}
        </p>
        <AuthSeal {...seal} />
        <h1>{t("auth.productLine")}</h1>
      </div>

      <main className="auth-sheet" data-testid="auth-experience-sheet">
        <div className="auth-sheet-bar">
          {back ? (
            <Link to="/sign-in" className="auth-back">
              <ArrowLeft aria-hidden />
              {t("auth.backToSignIn")}
            </Link>
          ) : null}
          <AppearanceChoice />
        </div>

        <div className="auth-column" data-testid="auth-experience-main">
          {tabs ? (
            <Tabs
              idBase="auth-tab"
              label={t("auth.tabsLabel")}
              activeKey={tabs.active}
              onChange={(key) => tabs.onChange(key as AuthTab)}
              items={[
                { key: "sign-in", label: t("auth.tabSignIn"), testId: "auth-tab-sign-in" },
                { key: "sign-up", label: t("auth.tabSignUp"), testId: "auth-tab-sign-up" },
              ]}
            />
          ) : null}
          {title ? (
            <div className="auth-title">
              <h2>{title}</h2>
              {lede}
            </div>
          ) : null}
          {messages}
          {tabs ? (
            <TabPanel
              id="auth-tab-panel"
              tab={tabs.active}
              index={tabs.active === "sign-in" ? 0 : 1}
              labelledBy={`auth-tab-${tabs.active}`}
            >
              {children}
            </TabPanel>
          ) : (
            children
          )}
          {footer}
          {belowCard ? (
            <aside className="auth-aside" data-testid="auth-experience-aside">
              {belowCard}
            </aside>
          ) : null}
        </div>
      </main>
    </DesignSystemRoot>
  );
}

function AppearanceChoice() {
  const { t } = useI18n();
  const { preferences, setTheme } = usePreferences();
  return (
    <Choice
      name="auth-appearance"
      label={t("theme.label")}
      value={preferences.theme}
      onChange={setTheme}
      items={[
        { value: "system", label: t("theme.system"), icon: <Monitor aria-hidden strokeWidth={1.75} /> },
        { value: "light", label: t("theme.light"), icon: <Sun aria-hidden strokeWidth={1.75} /> },
        { value: "dark", label: t("theme.dark"), icon: <Moon aria-hidden strokeWidth={1.75} /> },
      ]}
    />
  );
}

/** Colors the browser's own bar like the ground while an authentication page is open, and puts it back after. */
function BrowserBarColor() {
  const { preferences } = usePreferences();
  const probe = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const root = probe.current?.parentElement;
    if (!meta || !root) return;
    const before = meta.content;
    const paint = () => {
      const ground = getComputedStyle(root).getPropertyValue("--ds-ground").trim();
      if (ground) meta.content = ground;
    };
    paint();
    const device = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    device?.addEventListener?.("change", paint);
    return () => {
      device?.removeEventListener?.("change", paint);
      meta.content = before;
    };
  }, [preferences.theme]);

  return <span ref={probe} hidden />;
}

export function AuthOrDivider() {
  const { t } = useI18n();
  return (
    <div className="auth-or" role="separator">
      <span>{t("auth.orDivider")}</span>
    </div>
  );
}

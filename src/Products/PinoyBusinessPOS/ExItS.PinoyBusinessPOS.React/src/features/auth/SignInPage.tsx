import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, Info, LayoutGrid, Lock, Mail } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input as LegacyInput } from "@/components/ui/input";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { ErrorState } from "@/components/exits/ErrorState";
import { Notice } from "@/components/exits/Notice";
import { AuthExperienceLayout, AuthOrDivider } from "@/features/auth/AuthExperienceLayout";
import { AuthDevToolsPanel } from "@/features/auth/AuthDevToolsPanel";
import {
  persistRememberedUsername,
  readRememberMePreference,
  readRememberedUsername,
} from "@/features/auth/remember-me";
import { TestUserSelector } from "@/features/auth/TestUserSelector";
import { DevPortHealthPanel } from "@/features/auth/DevPortHealthPanel";
import {
  rememberStoreAcquisitionIntent,
  resolveAuthContinuePath,
} from "@/features/store/store-acquisition";
import { buildPersonalExternalAuthReturnPath } from "@/lib/personal-connect-url";
import {
  clearPersonalConnectIntent,
  rememberPersonalConnectIntent,
} from "@/features/personal/social/personal-connect-intent";
import { isPublicUserId, normalizePublicUserId } from "@/lib/exits-qr/envelope";
import { normalizePublicOrganizationId } from "@/features/store/business-qr-url";
import { useI18n } from "@/i18n/I18nProvider";
import {
  buildExternalAuthChallengeUrl,
  probeExternalAuthProvider,
  registerPersonalAccount,
  type ExternalAuthProviderAvailability,
} from "@/api/platform/platform-auth-client";
import { evaluateOfflinePinLoginOffer } from "@/offline/offline-pin-login-offer";
import { mapColdStartDenialToMessageKey } from "@/offline/offline-operating-grant";
import { prefetchPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import { looksLikeOrgScopedStaffLogin } from "@/session/account-class";
import { useSession } from "@/session/SessionProvider";
import type { AuthLoginFailureDiagnostic } from "@/diagnostics/auth-login-failure";
import {
  authLoginFailureToPosErrorReport,
  buildAuthLoginFailure,
  isHandledSignInFailure,
  resolveAuthLoginFailurePresentation,
} from "@/diagnostics/auth-login-failure";
type AuthTab = "sign-in" | "sign-up";

function readInitialAuthTab(search: string): AuthTab {
  const params = new URLSearchParams(search);
  return params.get("tab") === "sign-up" ? "sign-up" : "sign-in";
}

function GoogleMark() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="size-5 shrink-0"
      aria-hidden
      data-testid="auth-google-mark"
    >
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.3 4.2-4.2 5.6l6.3 5.3C39.2 36.7 44 31 44 24c0-1.3-.1-2.7-.4-3.5z"
      />
    </svg>
  );
}

function AuthInlineFeedback({
  message,
  testId,
  tone = "error",
}: {
  message: string;
  testId: string;
  tone?: "error" | "success";
}) {
  return (
    <Notice
      tone={tone === "success" ? "success" : "danger"}
      testId={testId}
      icon={null}
    >
      {message}
    </Notice>
  );
}

export function SignInPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { signIn, status, coldStartDenial } = useSession();
  const [activeTab, setActiveTab] = useState<AuthTab>(() => readInitialAuthTab(location.search));
  const continueTarget = resolveAuthContinuePath(searchParams.get("continue"));

  useEffect(() => {
    const continuePath = searchParams.get("continue");
    const storeMatch = continuePath?.match(/^\/store\/(ORG\d{6})$/i);
    const publicId = normalizePublicOrganizationId(storeMatch?.[1] ?? null);
    if (publicId) {
      rememberStoreAcquisitionIntent(publicId);
    }
    const connectMatch = continuePath?.match(/^\/connect\/(EX-\d{4}-\d{4})$/i);
    const connectId = normalizePublicUserId(connectMatch?.[1] ?? "");
    if (isPublicUserId(connectId)) {
      rememberPersonalConnectIntent(connectId);
    }
  }, [searchParams]);
  const [usernameOrEmail, setUsernameOrEmail] = useState(() => {
    const hint = (location.state as { staffLoginHint?: string } | null)?.staffLoginHint?.trim();
    return hint && hint.length > 0 ? hint : readRememberedUsername();
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => readRememberMePreference());
  const [showUsernameHint, setShowUsernameHint] = useState(false);
  const [signUpName, setSignUpName] = useState("");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [signInFailure, setSignInFailure] = useState<{
    failure: AuthLoginFailureDiagnostic;
    title: string;
    detail: string;
    friendlyMessage: string;
  } | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false,
  );
  const [canUsePin, setCanUsePin] = useState(false);
  const [pinNoEnrollment, setPinNoEnrollment] = useState(false);
  const [pinGrantExpired, setPinGrantExpired] = useState(false);
  const [identitiesRefreshToken, setIdentitiesRefreshToken] = useState(0);
  const [googleAvailability, setGoogleAvailability] =
    useState<ExternalAuthProviderAvailability>("disabled");
  const expired = Boolean((location.state as { expired?: boolean } | null)?.expired);
  const notice = (location.state as { notice?: string } | null)?.notice;
  const staffLoginHint = looksLikeOrgScopedStaffLogin(usernameOrEmail);
  const offlineLocked =
    status === "unauthenticated" &&
    coldStartDenial != null &&
    isOffline;
  const offlineLockedDetail = offlineLocked
    ? t(mapColdStartDenialToMessageKey(coldStartDenial))
    : null;

  useEffect(() => {
    const syncOnline = () => setIsOffline(typeof navigator !== "undefined" && navigator.onLine === false);
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  useEffect(() => {
    void prefetchPlatformAntiforgeryToken();
  }, []);

  useEffect(() => {
    if (isOffline) {
      setGoogleAvailability("offline");
      return;
    }
    let cancelled = false;
    void probeExternalAuthProvider("google").then((availability) => {
      if (!cancelled) {
        setGoogleAvailability(availability);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOffline]);

  useEffect(() => {
    if (notice === "activated") {
      setInfo(t("auth.noticeActivated"));
      setActiveTab("sign-in");
    } else if (notice === "reset") {
      setInfo(t("auth.noticeReset"));
      setActiveTab("sign-in");
    }
  }, [notice, t]);

  useEffect(() => {
    let cancelled = false;
    void evaluateOfflinePinLoginOffer().then((offer) => {
      if (cancelled) {
        return;
      }
      setCanUsePin(offer.canOfferPinUnlock);
      setPinNoEnrollment(offer.noEnrollment && !offer.canOfferPinUnlock);
      setPinGrantExpired(offer.grantExpired);
    });
    return () => {
      cancelled = true;
    };
  }, [isOffline, status]);

  async function handleSignInSubmit(event: FormEvent) {
    event.preventDefault();
    if (isOffline) {
      setError(t("auth.offlinePasswordBlocked"));
      return;
    }
    setSubmitting(true);
    setError(null);
    setSignInFailure(null);
    setInfo(null);
    persistRememberedUsername(usernameOrEmail, rememberMe);
    try {
      const result = await signIn(usernameOrEmail.trim(), password);
      if (!result.ok) {
        const presentation = resolveAuthLoginFailurePresentation(result.failure, t);
        if (isHandledSignInFailure(result.failure)) {
          setError(presentation.friendlyMessage);
          setPassword("");
          return;
        }
        setSignInFailure({
          failure: result.failure,
          ...presentation,
        });
        return;
      }
      if (continueTarget?.startsWith("/connect/")) {
        clearPersonalConnectIntent();
      }
      navigate(continueTarget ?? (staffLoginHint ? "/" : "/personal/home"), { replace: true });
    } catch (caught) {
      const failure = buildAuthLoginFailure(caught);
      const presentation = resolveAuthLoginFailurePresentation(failure, t);
      if (isHandledSignInFailure(failure)) {
        setError(presentation.friendlyMessage);
        setPassword("");
        return;
      }
      setSignInFailure({
        failure,
        ...presentation,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUpSubmit(event: FormEvent) {
    event.preventDefault();
    if (isOffline) {
      setError(t("auth.offlineSignUpBlocked"));
      return;
    }
    setSubmitting(true);
    setError(null);
    setInfo(null);
    const result = await registerPersonalAccount(signUpName.trim(), signUpEmail.trim());
    setSubmitting(false);
    if (!result.ok) {
      setError(result.detail);
      return;
    }
    setInfo(t("auth.signUpAck"));
    setActiveTab("sign-in");
    setUsernameOrEmail(signUpEmail.trim());
    setPassword("");
    // Acquisition intent remains in sessionStorage across activation email round-trip.
  }

  function handlePinLogin() {    if (pinGrantExpired) {
      setError(t("auth.offlineGrantExpired"));
      return;
    }
    if (!canUsePin) {
      setError(t("auth.offlinePinUnavailable"));
      return;
    }
    navigate("/offline-pin", { replace: true });
  }

  const offlineBanner =
    isOffline || offlineLocked ? (
      <div
        className="rounded-[var(--exits-radius-md)] border border-border bg-[var(--exits-surface-muted)] px-4 py-3"
        data-testid="sign-in-offline-banner"
      >
        <p className="m-0 text-[length:var(--exits-text-sm)] font-semibold text-foreground">
          {t("auth.offlineBannerTitle")}
        </p>
        <p className="m-0 mt-1 text-[length:var(--exits-text-sm)] leading-relaxed text-muted">
          {offlineLockedDetail ?? t("auth.offlineBannerDetail")}
        </p>
        {pinNoEnrollment ? (
          <p className="m-0 mt-2 text-[length:var(--exits-text-sm)] leading-relaxed text-muted">
            {t("auth.offlinePinUnavailable")}
          </p>
        ) : null}
        {pinGrantExpired ? (
          <p className="m-0 mt-2 text-[length:var(--exits-text-sm)] leading-relaxed text-muted">
            {t("auth.offlineGrantExpired")}
          </p>
        ) : null}
      </div>
    ) : null;

  return (
    <div data-testid="sign-in-page" data-exits-build-mode={import.meta.env.MODE}>
      <AuthExperienceLayout
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          setError(null);
          setSignInFailure(null);
          setInfo(null);
        }}
        offlineBanner={offlineBanner}
        afterModeSwitch={
          <div className="flex flex-col gap-3" data-testid="auth-alternate-sign-in">
            <AuthOrDivider label={t("auth.orDivider")} />
            <Button
              type="button"
              intent="neutral"
              appearance="outline"
              className="auth-pin-button inline-flex w-full items-center justify-center gap-2"
              data-testid="auth-pin-button"
              disabled={submitting || (isOffline && !canUsePin)}
              onClick={handlePinLogin}
            >
              <LayoutGrid className="size-5 shrink-0" aria-hidden />
              {t("auth.continueWithPin")}
            </Button>
            {isOffline ? (
              <p className="m-0 text-center text-[length:var(--exits-text-xs)] leading-relaxed text-muted">
                {t("auth.socialHelperOffline")}
              </p>
            ) : null}
          </div>
        }
        belowCard={
          import.meta.env.MODE !== "production" ? (
            <AuthDevToolsPanel>
              <TestUserSelector
                refreshToken={identitiesRefreshToken}
                onSelectIdentity={(value) => {
                  setUsernameOrEmail(value);
                  setPassword("");
                  setError(null);
                  setSignInFailure(null);
                  setActiveTab("sign-in");
                }}
              />
              <DevPortHealthPanel
                onIdentitiesRefresh={() => setIdentitiesRefreshToken((value) => value + 1)}
              />
            </AuthDevToolsPanel>
          ) : null
        }
      >
        {expired ? (
          <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">{t("signIn.expired")}</p>
        ) : null}
        {searchParams.get("external") === "failed" && !error ? (
          <AuthInlineFeedback message={t("auth.googleSignInFailed")} testId="auth-error" />
        ) : null}
        {info ? <AuthInlineFeedback message={info} testId="auth-info" tone="success" /> : null}
        {signInFailure ? (
          <ErrorState
            title={signInFailure.title}
            detail={signInFailure.detail}
            diagnostic={authLoginFailureToPosErrorReport(
              signInFailure.failure,
              signInFailure.friendlyMessage,
            )}
          />
        ) : error ? (
          <AuthInlineFeedback message={error} testId="auth-error" />
        ) : null}

        {googleAvailability === "available" && !isOffline ? (
          <>
            <Button
              type="button"
              intent="neutral"
              appearance="outline"
              className="auth-google-button inline-flex w-full items-center justify-center gap-2"
              data-testid="auth-google-button"
              disabled={submitting}
              onClick={() => {
                window.location.assign(
                  buildExternalAuthChallengeUrl(
                    "google",
                    buildPersonalExternalAuthReturnPath(continueTarget),
                  ),
                );
              }}
            >
              <GoogleMark />
              {t("auth.continueWithGoogle")}
            </Button>
            <AuthOrDivider />
          </>
        ) : null}

        {activeTab === "sign-in" ? (
          <form
            className="auth-mode-pane flex flex-col gap-4"
            onSubmit={(event) => void handleSignInSubmit(event)}
          >
            <div className="auth-field-group">
              <div className="auth-field-label-row">
                <Label htmlFor="usernameOrEmail" className="auth-field-label">
                  {t("signIn.usernameLabel")}
                </Label>
                <button
                  type="button"
                  className="inline-flex size-8 items-center justify-center rounded-full text-[var(--exits-info)] hover:bg-[var(--exits-surface-muted)]"
                  aria-expanded={showUsernameHint}
                  aria-controls="sign-in-username-hint"
                  aria-label={
                    showUsernameHint ? t("auth.usernameHintHide") : t("auth.usernameHintShow")
                  }
                  data-testid="sign-in-username-hint-toggle"
                  onClick={() => setShowUsernameHint((value) => !value)}
                >
                  <Info className="size-4" aria-hidden />
                </button>
              </div>
              <div className="auth-field-shell">
                <Mail className="auth-field-shell__icon" aria-hidden strokeWidth={2} />
                <Input
                  id="usernameOrEmail"
                  name="usernameOrEmail"
                  autoComplete="username"
                  value={usernameOrEmail}
                  onChange={(event) => setUsernameOrEmail(event.target.value)}
                  required
                  disabled={submitting || isOffline}
                  size="lg"
                  shape="soft"
                  aria-label={t("signIn.usernameLabel")}
                />
              </div>
              {showUsernameHint ? (
                <p
                  id="sign-in-username-hint"
                  className="m-0 text-[length:var(--exits-text-sm)] leading-relaxed text-muted"
                  data-testid="sign-in-username-hint"
                >
                  {t("signIn.usernameHint")}
                </p>
              ) : null}
              {staffLoginHint ? (
                <p
                  className="m-0 text-[length:var(--exits-text-sm)] leading-relaxed text-muted"
                  data-testid="staff-login-hint"
                >
                  {t("signIn.staffLoginHint")}
                </p>
              ) : null}
            </div>

            <div className="auth-field-group">
              <div className="auth-field-label-row">
                <Label htmlFor="password" className="auth-field-label">
                  {t("signIn.passwordLabel")}
                </Label>
                <Link
                  to="/forgot-password"
                  className="text-[length:var(--exits-text-sm)] font-semibold text-[var(--exits-info)] hover:underline"
                  data-testid="auth-forgot-password-link"
                >
                  {t("auth.forgotPassword")}
                </Link>
              </div>
              <div className="auth-field-shell auth-field-shell--trailing">
                <Lock className="auth-field-shell__icon" aria-hidden strokeWidth={2} />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={submitting || isOffline}
                  size="lg"
                  shape="soft"
                  aria-label={t("signIn.passwordLabel")}
                />
                <button
                  type="button"
                  className="auth-field-shell__trailing"
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                  onClick={() => setShowPassword((value) => !value)}
                  disabled={submitting}
                >
                  {showPassword ? (
                    <EyeOff aria-hidden strokeWidth={2} />
                  ) : (
                    <Eye aria-hidden strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>

            <label className="auth-remember-row">
              <input
                type="checkbox"
                className="auth-remember-checkbox"
                checked={rememberMe}
                disabled={submitting}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>{t("auth.rememberMe")}</span>
            </label>

            <Button
              type="submit"
              intent="primary"
              appearance="solid"
              className="auth-submit-button inline-flex w-full items-center justify-center gap-2"
              disabled={submitting || isOffline}
              data-testid="sign-in-submit"
            >
              {submitting ? t("signIn.submitting") : t("signIn.submit")}
              {!submitting ? <ArrowRight className="size-5 shrink-0" aria-hidden /> : null}
            </Button>
          </form>
        ) : (
          <form
            className="auth-mode-pane flex flex-col gap-4"
            onSubmit={(event) => void handleSignUpSubmit(event)}
          >
            <p className="m-0 text-[length:var(--exits-text-sm)] leading-relaxed text-muted">
              {t("auth.signUpLede")}
            </p>
            <LegacyInput
              label={t("auth.signUpNameLabel")}
              name="displayName"
              autoComplete="name"
              value={signUpName}
              onChange={(event) => setSignUpName(event.target.value)}
              required
              disabled={submitting || isOffline}
            />
            <LegacyInput
              label={t("auth.signUpEmailLabel")}
              name="email"
              type="email"
              autoComplete="email"
              value={signUpEmail}
              onChange={(event) => setSignUpEmail(event.target.value)}
              required
              disabled={submitting || isOffline}
            />
            <Button
              type="submit"
              intent="primary"
              appearance="solid"
              className="auth-submit-button w-full"
              disabled={submitting || isOffline}
            >
              {submitting ? t("auth.signUpSubmitting") : t("auth.signUpSubmit")}
            </Button>
          </form>
        )}
      </AuthExperienceLayout>
    </div>
  );
}

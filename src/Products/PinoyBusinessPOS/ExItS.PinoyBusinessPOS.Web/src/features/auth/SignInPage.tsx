import { useEffect, useRef, useState, type FormEvent } from "react";
import { Info, LayoutGrid } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ErrorState } from "@/components/exits/ErrorState";
import { Button, Checkbox, Message, PasswordField, Reveal, TextField } from "@/design-system";
import {
  AuthExperienceLayout,
  AuthOrDivider,
  type AuthTab,
} from "@/features/auth/AuthExperienceLayout";
import { useFieldErrors } from "@/features/auth/use-field-errors";
import {
  persistRememberedUsername,
  readRememberMePreference,
  readRememberedUsername,
} from "@/features/auth/remember-me";
import { TestUserSelector } from "@/features/auth/TestUserSelector";
import { DevPortHealthPanel } from "@/features/auth/DevPortHealthPanel";
import {
  BUSINESS_EXTERNAL_AUTH_RETURN_PATH,
  resolveBusinessContinuePath,
} from "@/features/auth/business-continue-path";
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
import { readStaffLoginParam } from "@/features/auth/staff-login-param";
import { useSession } from "@/session/SessionProvider";
import type { AuthLoginFailureDiagnostic } from "@/diagnostics/auth-login-failure";
import {
  authLoginFailureToPosErrorReport,
  buildAuthLoginFailure,
  isHandledSignInFailure,
  resolveAuthLoginFailurePresentation,
} from "@/diagnostics/auth-login-failure";

function readInitialAuthTab(search: string): AuthTab {
  const params = new URLSearchParams(search);
  return params.get("tab") === "sign-up" ? "sign-up" : "sign-in";
}

function GoogleMark() {
  return (
    <svg
      viewBox="0 0 48 48"
      width="20"
      height="20"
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

export function SignInPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { signIn, status, coldStartDenial } = useSession();
  const [activeTab, setActiveTab] = useState<AuthTab>(() => readInitialAuthTab(location.search));
  const continueTarget = resolveBusinessContinuePath(searchParams.get("continue"));
  const [usernameOrEmail, setUsernameOrEmail] = useState(() => {
    const hint = (location.state as { staffLoginHint?: string } | null)?.staffLoginHint?.trim();
    if (hint && hint.length > 0) return hint;
    return readStaffLoginParam(searchParams) ?? readRememberedUsername();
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
  const [accepted, setAccepted] = useState(false);
  /** The field a handled refusal is about, so it can be marked and corrected at once. */
  const [refusedField, setRefusedField] = useState<"username" | "password" | null>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const { fieldErrors, checkFields, clearField, clearFields } = useFieldErrors();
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

  function markRefusedField(failure: AuthLoginFailureDiagnostic) {
    if (failure.errorCode === "application.credential.password_invalid") {
      setRefusedField("password");
      // With a keyboard the next step is to type it again. On a touch screen that would cover the message.
      if (window.matchMedia?.("(pointer: fine)").matches) {
        passwordRef.current?.focus();
      }
    } else if (failure.errorCode === "application.user.not_found") {
      setRefusedField("username");
    }
  }

  async function handleSignInSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isOffline) {
      setError(t("auth.offlinePasswordBlocked"));
      return;
    }
    if (!checkFields(event.currentTarget)) {
      return;
    }
    setRefusedField(null);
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
          markRefusedField(result.failure);
          return;
        }
        setSignInFailure({
          failure: result.failure,
          ...presentation,
        });
        return;
      }
      setAccepted(true);
      navigate(continueTarget ?? "/", { replace: true });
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

  async function handleSignUpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isOffline) {
      setError(t("auth.offlineSignUpBlocked"));
      return;
    }
    if (!checkFields(event.currentTarget)) {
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
  }

  function handlePinLogin() {
    if (pinGrantExpired) {
      setError(t("auth.offlineGrantExpired"));
      return;
    }
    if (!canUsePin) {
      setError(t("auth.offlinePinUnavailable"));
      return;
    }
    navigate("/offline-pin", { replace: true });
  }

  const filled =
    activeTab === "sign-in" ? [usernameOrEmail, password] : [signUpName, signUpEmail];

  return (
    <div data-testid="sign-in-page" data-exits-build-mode={import.meta.env.MODE}>
      <AuthExperienceLayout
        tabs={{
          active: activeTab,
          onChange: (tab) => {
            setActiveTab(tab);
            setError(null);
            setSignInFailure(null);
            setInfo(null);
            setRefusedField(null);
            clearFields();
          },
        }}
        seal={{
          progress: filled.filter((value) => value.length > 0).length / filled.length,
          phase: accepted ? "done" : submitting ? "busy" : isOffline ? "offline" : "ready",
        }}
        messages={
          <>
            <Reveal show={isOffline || offlineLocked}>
              <div className="auth-message">
                <Message
                  tone="offline"
                  title={t("auth.offlineBannerTitle")}
                  testId="sign-in-offline-banner"
                >
                  <p>{offlineLockedDetail ?? t("auth.offlineBannerDetail")}</p>
                  {pinNoEnrollment ? <p>{t("auth.offlinePinUnavailable")}</p> : null}
                  {pinGrantExpired ? <p>{t("auth.offlineGrantExpired")}</p> : null}
                </Message>
              </div>
            </Reveal>
            <Reveal show={expired}>
              <div className="auth-message">
                <Message tone="info">
                  <p>{t("signIn.expired")}</p>
                </Message>
              </div>
            </Reveal>
            <Reveal show={searchParams.get("external") === "failed" && !error}>
              <div className="auth-message">
                <Message tone="danger" testId="auth-error">
                  <p>{t("auth.googleSignInFailed")}</p>
                </Message>
              </div>
            </Reveal>
            <Reveal show={info !== null}>
              <div className="auth-message">
                <Message tone="success" testId="auth-info">
                  <p>{info}</p>
                </Message>
              </div>
            </Reveal>
            <Reveal show={signInFailure !== null}>
              <div className="auth-message">
                {signInFailure ? (
                  <ErrorState
                    title={signInFailure.title}
                    detail={signInFailure.detail}
                    diagnostic={authLoginFailureToPosErrorReport(
                      signInFailure.failure,
                      signInFailure.friendlyMessage,
                    )}
                  />
                ) : null}
              </div>
            </Reveal>
            <Reveal show={error !== null && signInFailure === null}>
              <div className="auth-message">
                <Message tone="danger" testId="auth-error">
                  <p>{error}</p>
                </Message>
              </div>
            </Reveal>
            <Reveal show={googleAvailability === "available" && !isOffline}>
              <div className="auth-message">
                <Button
                  variant="outline"
                  full
                  icon={<GoogleMark />}
                  data-testid="auth-google-button"
                  disabled={submitting}
                  onClick={() => {
                    window.location.assign(
                      buildExternalAuthChallengeUrl("google", BUSINESS_EXTERNAL_AUTH_RETURN_PATH),
                    );
                  }}
                >
                  {t("auth.continueWithGoogle")}
                </Button>
                <AuthOrDivider />
              </div>
            </Reveal>
          </>
        }
        footer={
          <>
            <AuthOrDivider />
            <div className="auth-more" data-testid="auth-alternate-sign-in">
              <Button
                variant="outline"
                full
                icon={<LayoutGrid aria-hidden strokeWidth={1.6} />}
                data-testid="auth-pin-button"
                disabled={submitting || (isOffline && !canUsePin)}
                onClick={handlePinLogin}
              >
                {t("auth.continueWithPin")}
              </Button>
              {isOffline ? <p>{t("auth.socialHelperOffline")}</p> : null}
            </div>
          </>
        }
        belowCard={
          import.meta.env.MODE !== "production" ? (
            <div className="flex flex-col gap-0">
              <TestUserSelector
                refreshToken={identitiesRefreshToken}
                onSelectIdentity={(value) => {
                  setUsernameOrEmail(value);
                  setPassword("");
                  setError(null);
                  setSignInFailure(null);
                  setRefusedField(null);
                  clearFields();
                  setActiveTab("sign-in");
                }}
              />
              <DevPortHealthPanel
                onIdentitiesRefresh={() => setIdentitiesRefreshToken((value) => value + 1)}
              />
            </div>
          ) : null
        }
      >
        {activeTab === "sign-in" ? (
          <form
            className="auth-form"
            noValidate
            onSubmit={(event) => void handleSignInSubmit(event)}
          >
            <TextField
              label={t("signIn.usernameLabel")}
              name="usernameOrEmail"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={usernameOrEmail}
              onChange={(event) => {
                setUsernameOrEmail(event.target.value);
                clearField("usernameOrEmail");
                if (refusedField === "username") setRefusedField(null);
              }}
              required
              readOnly={submitting}
              disabled={isOffline}
              error={fieldErrors.usernameOrEmail}
              invalid={refusedField === "username"}
              labelAction={
                <button
                  type="button"
                  className="ds-field-action"
                  aria-expanded={showUsernameHint}
                  aria-controls="sign-in-username-hint"
                  aria-label={
                    showUsernameHint ? t("auth.usernameHintHide") : t("auth.usernameHintShow")
                  }
                  data-testid="sign-in-username-hint-toggle"
                  onClick={() => setShowUsernameHint((value) => !value)}
                >
                  <Info aria-hidden />
                </button>
              }
              note={
                <>
                  <Reveal show={showUsernameHint}>
                    <p
                      id="sign-in-username-hint"
                      className="auth-hint"
                      data-testid="sign-in-username-hint"
                    >
                      {t("signIn.usernameHint")}
                    </p>
                  </Reveal>
                  <Reveal show={staffLoginHint}>
                    <p className="auth-hint" data-testid="staff-login-hint">
                      {t("signIn.staffLoginHint")}
                    </p>
                  </Reveal>
                </>
              }
            />

            <PasswordField
              ref={passwordRef}
              label={t("signIn.passwordLabel")}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearField("password");
                if (refusedField === "password") setRefusedField(null);
              }}
              required
              readOnly={submitting}
              disabled={isOffline}
              error={fieldErrors.password}
              invalid={refusedField === "password"}
              shown={showPassword}
              onShownChange={setShowPassword}
              toggleLabel={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
            />

            <div className="auth-row">
              <Checkbox
                label={t("auth.rememberMe")}
                checked={rememberMe}
                disabled={submitting}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <Link
                to="/forgot-password"
                className="auth-link"
                data-testid="auth-forgot-password-link"
              >
                {t("auth.forgotPassword")}
              </Link>
            </div>

            <Button
              type="submit"
              full
              busy={submitting}
              disabled={isOffline}
              data-testid="sign-in-submit"
            >
              {submitting ? t("signIn.submitting") : t("signIn.submit")}
            </Button>
          </form>
        ) : (
          <form
            className="auth-form"
            noValidate
            onSubmit={(event) => void handleSignUpSubmit(event)}
          >
            <p className="auth-lede">{t("auth.signUpLede")}</p>
            <TextField
              label={t("auth.signUpNameLabel")}
              name="displayName"
              autoComplete="name"
              value={signUpName}
              onChange={(event) => {
                setSignUpName(event.target.value);
                clearField("displayName");
              }}
              required
              readOnly={submitting}
              disabled={isOffline}
              error={fieldErrors.displayName}
            />
            <TextField
              label={t("auth.signUpEmailLabel")}
              name="email"
              type="email"
              autoComplete="email"
              value={signUpEmail}
              onChange={(event) => {
                setSignUpEmail(event.target.value);
                clearField("email");
              }}
              required
              readOnly={submitting}
              disabled={isOffline}
              error={fieldErrors.email}
            />
            <Button type="submit" full busy={submitting} disabled={isOffline}>
              {submitting ? t("auth.signUpSubmitting") : t("auth.signUpSubmit")}
            </Button>
          </form>
        )}
      </AuthExperienceLayout>
    </div>
  );
}

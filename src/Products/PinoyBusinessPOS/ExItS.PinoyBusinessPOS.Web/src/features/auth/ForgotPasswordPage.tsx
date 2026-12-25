import { useEffect, useState, type FormEvent } from "react";
import { isFrontendLocalValidationMode } from "@/api/platform/local-validation-gate";
import { Button, Message, Reveal, TextField } from "@/design-system";
import { AuthExperienceLayout } from "@/features/auth/AuthExperienceLayout";
import { resolveMailpitConvenienceUrl } from "@/features/auth/mailpit-url";
import { useFieldErrors } from "@/features/auth/use-field-errors";
import { useI18n } from "@/i18n/I18nProvider";
import { requestPasswordReset } from "@/api/platform/platform-auth-client";

export function ForgotPasswordPage() {
  const { t } = useI18n();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false,
  );
  const { fieldErrors, checkFields, clearField } = useFieldErrors();
  const mailpitHref = isFrontendLocalValidationMode() ? resolveMailpitConvenienceUrl() : null;

  useEffect(() => {
    const syncOnline = () => setIsOffline(typeof navigator !== "undefined" && navigator.onLine === false);
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isOffline) {
      setError(t("auth.forgotPasswordOffline"));
      return;
    }
    if (!checkFields(event.currentTarget)) {
      return;
    }
    setSubmitting(true);
    setError(null);
    setInfo(null);
    const result = await requestPasswordReset(usernameOrEmail.trim());
    setSubmitting(false);
    if (!result.ok) {
      setError(result.detail);
      return;
    }
    setInfo(t("auth.forgotPasswordAck"));
  }

  return (
    <AuthExperienceLayout
      back
      title={t("auth.forgotPasswordTitle")}
      lede={<p>{isOffline ? t("auth.forgotPasswordOffline") : t("auth.forgotPasswordLede")}</p>}
      seal={{
        progress: usernameOrEmail.length > 0 ? 1 : 0,
        phase: submitting ? "busy" : info ? "done" : isOffline ? "offline" : "ready",
      }}
      messages={
        <>
          <Reveal show={info !== null}>
            <div className="auth-message">
              <Message tone="success" testId="forgot-password-info">
                <p>{info}</p>
              </Message>
              {mailpitHref ? (
                <p className="auth-hint" data-testid="forgot-password-mailpit">
                  {t("auth.mailpitHint")}{" "}
                  <a className="auth-link" href={mailpitHref} rel="noreferrer" target="_blank">
                    {t("auth.mailpitOpen")}
                  </a>
                </p>
              ) : null}
            </div>
          </Reveal>
          <Reveal show={error !== null}>
            <div className="auth-message">
              <Message tone="danger" testId="forgot-password-error">
                <p>{error}</p>
              </Message>
            </div>
          </Reveal>
        </>
      }
    >
      <form
        className="auth-form"
        noValidate
        data-testid="forgot-password-page"
        onSubmit={(event) => void handleSubmit(event)}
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
          }}
          required
          readOnly={submitting}
          disabled={isOffline}
          error={fieldErrors.usernameOrEmail}
        />
        <Button type="submit" full busy={submitting} disabled={isOffline}>
          {submitting ? t("auth.forgotPasswordSubmitting") : t("auth.forgotPasswordSubmit")}
        </Button>
      </form>
    </AuthExperienceLayout>
  );
}

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import {
  activatePersonalAccount,
  platformProblemDetail,
} from "@/api/platform/platform-auth-client";
import { isFrontendLocalValidationMode } from "@/api/platform/local-validation-gate";
import { Button, Message, PasswordField, Reveal } from "@/design-system";
import { AuthExperienceLayout } from "@/features/auth/AuthExperienceLayout";
import {
  captureEmailCallbackToken,
  scrubTokenFromBrowserLocation,
} from "@/features/auth/callback-token";
import {
  passwordConfirmSchema,
  zodResolver,
  type PasswordConfirmValues,
} from "@/features/auth/password-confirm-schema";
import { useI18n } from "@/i18n/I18nProvider";

export function ActivateAccountPage() {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const tokenRef = useRef(captureEmailCallbackToken(location.search));
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setFocus,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PasswordConfirmValues>({
    resolver: zodResolver(passwordConfirmSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (tokenRef.current) {
      scrubTokenFromBrowserLocation("/activate-account");
    }
  }, []);

  const token = tokenRef.current;
  if (!token) {
    return (
      <AuthExperienceLayout
        back
        title={t("auth.activateTitle")}
        messages={
          <div className="auth-message" data-testid="activate-account-missing-token">
            <Message tone="danger">
              <p>{t("auth.activationLinkInvalid")}</p>
            </Message>
          </div>
        }
      >
        {null}
      </AuthExperienceLayout>
    );
  }

  const passwordRegister = register("password");
  const confirmRegister = register("confirmPassword");

  const filled = watch(["password", "confirmPassword"]).filter((value) => value.length > 0).length;

  return (
    <AuthExperienceLayout
      back
      title={t("auth.activateTitle")}
      lede={
        <>
          <p>{t("auth.createPassword")}</p>
          <p>
            {t(
              isFrontendLocalValidationMode()
                ? "auth.passwordRequirementsLocalValidation"
                : "auth.passwordRequirements",
            )}
          </p>
        </>
      }
      seal={{ progress: filled / 2, phase: isSubmitting ? "busy" : "ready" }}
      messages={
        <Reveal show={formError !== null}>
          <div className="auth-message">
            <Message tone="danger" testId="activate-account-error">
              <p>{formError}</p>
            </Message>
          </div>
        </Reveal>
      }
    >
      <form
        className="auth-form"
        noValidate
        data-testid="activate-account-page"
        onSubmit={handleSubmit(
          async (values) => {
            setFormError(null);
            const result = await activatePersonalAccount(token, values.password);
            if (!result.ok) {
              const expired =
                result.body?.errorCode === "application.auth.credential_token_expired";
              const invalid =
                result.body?.errorCode === "application.auth.credential_token_invalid";
              setFormError(
                expired
                  ? t("auth.tokenExpired")
                  : invalid
                    ? t("auth.tokenInvalid")
                    : platformProblemDetail(result.body, t("auth.activationFailed")),
              );
              return;
            }
            scrubTokenFromBrowserLocation("/activate-account");
            await navigate("/sign-in", { replace: true, state: { notice: "activated" } });
          },
          (formErrors) => {
            const first = Object.keys(formErrors)[0] as keyof PasswordConfirmValues | undefined;
            if (first) {
              setFocus(first);
            }
          },
        )}
      >
        <PasswordField
          label={t("auth.newPassword")}
          autoComplete="new-password"
          required
          readOnly={isSubmitting}
          error={errors.password ? t("auth.fieldRequired") : null}
          shown={showPassword}
          onShownChange={setShowPassword}
          toggleLabel={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
          {...passwordRegister}
        />
        <PasswordField
          label={t("auth.confirmPassword")}
          autoComplete="new-password"
          required
          readOnly={isSubmitting}
          error={
            errors.confirmPassword
              ? errors.confirmPassword.message === "mismatch"
                ? t("auth.passwordsMustMatch")
                : t("auth.fieldRequired")
              : null
          }
          shown={showPassword}
          onShownChange={setShowPassword}
          toggleLabel={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
          withToggle={false}
          {...confirmRegister}
        />
        <Button type="submit" full busy={isSubmitting}>
          {isSubmitting ? t("auth.activating") : t("auth.activateAccount")}
        </Button>
      </form>
    </AuthExperienceLayout>
  );
}

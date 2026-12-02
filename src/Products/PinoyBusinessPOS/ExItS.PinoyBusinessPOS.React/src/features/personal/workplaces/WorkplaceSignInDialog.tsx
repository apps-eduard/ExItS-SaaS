import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import {
  requestWorkplacePasswordReset,
  type PersonalWorkplaceWire,
} from "@/api/platform/personal-workplaces-client";
import { ExitsFormSheet } from "@/components/exits/ExitsFormSheet";
import { ExitsStatusIndicator } from "@/components/exits/ExitsStatusIndicator";
import { Notice } from "@/components/exits/Notice";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useBrowserOnline } from "@/connectivity/browser-online";
import {
  isHandledSignInFailure,
  resolveAuthLoginFailurePresentation,
} from "@/diagnostics/auth-login-failure";
import { ACCOUNT_CONTEXT_SWITCH_PATH } from "@/features/account/account-context-switch-route";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import type { ExitsSemanticTone } from "@/lib/design-system/exits-semantic-tones";
import { useSession } from "@/session/SessionProvider";
import "@/features/personal/workplaces/workplace-sign-in-sheet.css";

function isActiveMembershipStatus(status: string): boolean {
  return status.trim().localeCompare("Active", undefined, { sensitivity: "accent" }) === 0;
}

function membershipStatusTone(status: string): ExitsSemanticTone {
  const normalized = status.trim().toLowerCase();
  if (normalized === "active") return "success";
  if (normalized === "suspended") return "warning";
  return "info";
}

function membershipStatusLabel(status: string, t: (key: MessageKey) => string): string {
  if (isActiveMembershipStatus(status)) {
    return t("personal.workplaces.statusActive");
  }
  if (status.trim().localeCompare("Suspended", undefined, { sensitivity: "accent" }) === 0) {
    return t("personal.workplaces.statusSuspended");
  }
  return status;
}

function roleLabel(workplace: PersonalWorkplaceWire, t: (key: MessageKey) => string): string {
  return (
    workplace.productRoleDisplay?.trim() ||
    workplace.membershipRoleDisplay?.trim() ||
    t("personal.workplaces.roleUnknown")
  );
}

function branchLabel(workplace: PersonalWorkplaceWire, t: (key: MessageKey) => string): string {
  if (workplace.branches.length === 0) {
    return t("personal.workplaces.branchUnknown");
  }
  if (workplace.branches.length === 1) {
    return workplace.branches[0]!.name;
  }
  return workplace.branches.map((branch) => branch.name).join(", ");
}

export function WorkplaceSignInDialog({
  workplace,
  open,
  onClose,
  returnPath,
}: {
  workplace: PersonalWorkplaceWire | null;
  open: boolean;
  onClose: () => void;
  returnPath: string;
}) {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signIn } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!open || !workplace) {
      return;
    }
    setUsername(workplace.staffLogin);
    setPassword("");
    setShowPassword(false);
    setError(null);
    setNotice(null);
  }, [open, workplace]);

  useEffect(() => {
    if (!open || signingIn) {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById("workplace-sign-in-password")?.focus();
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, signingIn]);

  if (!workplace) {
    return null;
  }

  const resetPending = workplace.passwordResetStatus === "Pending";
  const metaLine = `${roleLabel(workplace, t)} · ${branchLabel(workplace, t)}`;

  async function onLogin() {
    const login = username.trim();
    const workplacePassword = password.trim();
    if (!online || !login || !workplacePassword || !workplace) {
      setError(t("personal.workplaces.passwordLabel"));
      return;
    }
    setError(null);
    setSigningIn(true);
    navigate(ACCOUNT_CONTEXT_SWITCH_PATH, { replace: true });
    const result = await signIn(login, workplacePassword);
    if (!result.ok) {
      const presentation = resolveAuthLoginFailurePresentation(result.failure, t);
      const message = isHandledSignInFailure(result.failure)
        ? presentation.friendlyMessage
        : presentation.friendlyMessage || t("personal.workplaces.login");
      setSigningIn(false);
      navigate(returnPath, {
        replace: true,
        state: { workplaceSignInError: message },
      });
      return;
    }
    navigate("/", { replace: true });
  }

  async function onForgot() {
    if (!online || !workplace || resetPending) {
      return;
    }
    setError(null);
    setNotice(null);
    setResetting(true);
    const result = await requestWorkplacePasswordReset(workplace.membershipId);
    setResetting(false);
    if (!result.ok) {
      setError(result.body?.detail ?? t("personal.workplaces.resetRequested"));
      return;
    }
    setNotice(t("personal.workplaces.resetRequestSent"));
    await queryClient.invalidateQueries({ queryKey: ["personal", "workplaces"] });
  }

  function close() {
    if (!signingIn) {
      onClose();
    }
  }

  return (
    <ExitsFormSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          close();
        }
      }}
      title={t("personal.workplaces.signInTitle")}
      closeLabel={t("personal.install.close")}
      testId="workplace-sign-in-dialog"
      panelId="workplace-sign-in-dialog-panel"
      formTestId="workplace-sign-in-form"
      dismissible={!signingIn}
      presentation="sheet-mobile-dialog-desktop"
      className="workplace-sign-in-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        void onLogin();
      }}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            tone="neutral"
            size="md"
            shape="auto"
            className="workplace-sign-in-sheet__footer-btn"
            disabled={signingIn}
            data-testid="workplace-sign-in-cancel"
            onClick={close}
          >
            {t("people.add.cancel")}
          </Button>
          <Button
            type="submit"
            variant="solid"
            tone="primary"
            size="md"
            shape="auto"
            className="workplace-sign-in-sheet__footer-btn"
            disabled={signingIn || !online || !username.trim() || !password.trim()}
            data-testid="workplace-sign-in-submit"
          >
            {signingIn ? (
              <Loader2 className="size-[1.125rem] shrink-0 animate-spin" aria-hidden />
            ) : (
              <LogIn className="size-[1.125rem] shrink-0" aria-hidden />
            )}
            {t("personal.workplaces.login")}
          </Button>
        </>
      }
    >
      <div className="workplace-sign-in-sheet__content">
        <div className="workplace-sign-in-sheet__hero" data-testid="workplace-sign-in-hero">
          <PersonAvatar
            name={workplace.organizationDisplayName}
            soft
            className="size-12 text-base"
          />
          <div className="workplace-sign-in-sheet__hero-copy">
            <p className="workplace-sign-in-sheet__name">{workplace.organizationDisplayName}</p>
            <p className="workplace-sign-in-sheet__meta">{metaLine}</p>
            <ExitsStatusIndicator
              tone={membershipStatusTone(workplace.membershipStatus)}
              label={membershipStatusLabel(workplace.membershipStatus, t)}
              testId="workplace-sign-in-status"
            />
          </div>
        </div>

        <div className="workplace-sign-in-sheet__fields">
          <div className="workplace-sign-in-sheet__field">
            <Label htmlFor="workplace-sign-in-username">
              {t("personal.workplaces.username")}
            </Label>
            <Input
              id="workplace-sign-in-username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              shape="auto"
              size="md"
              focusMotion="auto"
              disabled={signingIn}
              data-testid="workplace-sign-in-username"
            />
          </div>

          <div className="workplace-sign-in-sheet__field">
            <Label htmlFor="workplace-sign-in-password">
              {t("personal.workplaces.passwordLabel")}
            </Label>
            <div className="workplace-sign-in-sheet__password-shell">
              <Input
                id="workplace-sign-in-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                shape="auto"
                size="md"
                focusMotion="auto"
                disabled={signingIn}
                data-testid="workplace-sign-in-password"
              />
              <button
                type="button"
                className="workplace-sign-in-sheet__visibility"
                aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                data-testid="workplace-sign-in-toggle-password"
                disabled={signingIn}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? (
                  <EyeOff className="size-4" strokeWidth={2} aria-hidden />
                ) : (
                  <Eye className="size-4" strokeWidth={2} aria-hidden />
                )}
              </button>
            </div>
            {resetPending ? (
              <p className="m-0 text-[length:var(--exits-text-sm)] text-muted">
                {t("personal.workplaces.resetRequested")}
              </p>
            ) : (
              <div className="workplace-sign-in-sheet__forgot-row">
                <Button
                  type="button"
                  variant="ghost"
                  tone="primary"
                  size="sm"
                  shape="auto"
                  disabled={resetting || !online || signingIn}
                  data-testid="workplace-sign-in-forgot"
                  onClick={() => void onForgot()}
                >
                  {t("personal.workplaces.forgotPassword")}
                </Button>
              </div>
            )}
          </div>

          {notice ? <Notice tone="success">{notice}</Notice> : null}
          {error ? <Notice tone="danger">{error}</Notice> : null}
        </div>
      </div>
    </ExitsFormSheet>
  );
}

import { useState, useEffect, type FormEvent } from "react";
import { ExternalLink, LockKeyhole, LogIn, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/exits/ErrorState";
import { PageHeader } from "@/components/exits/PageHeader";
import { useI18n } from "@/i18n/I18nProvider";
import { enrollOfflinePinAndDek } from "@/offline/local-store-key";
import {
  shouldShowInsecureOfflinePinWarning,
  isInsecureOfflinePinFallbackAllowed,
} from "@/offline/insecure-offline-pin-gate";
import {
  WebCryptoUnavailableError,
  isWebCryptoSubtleAvailable,
  resolveEmulatorLoopbackDevUrl,
} from "@/lib/web-crypto-capability";
import { useSession } from "@/session/SessionProvider";
import { useWorkspace } from "@/workspace/WorkspaceProvider";

export function OfflinePinEnrollPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { session, signOut } = useSession();
  const { refreshWorkspaces } = useWorkspace();
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const userId = session?.userId;
  const emulatorDevUrl = resolveEmulatorLoopbackDevUrl();
  const insecureFallback = isInsecureOfflinePinFallbackAllowed();
  const showInsecureWarning = shouldShowInsecureOfflinePinWarning();
  const webCryptoReady = isWebCryptoSubtleAvailable();
  const canSubmit = webCryptoReady || insecureFallback;

  useEffect(() => {
    if (!isWebCryptoSubtleAvailable() && !isInsecureOfflinePinFallbackAllowed()) {
      setError(t("offline.pin.webCryptoUnavailable"));
    }
  }, [t]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!userId) {
      setError(t("offline.pin.notSignedIn"));
      return;
    }
    if (pin !== confirmPin) {
      setError(t("offline.pin.confirmMismatch"));
      return;
    }
    setSubmitting(true);
    try {
      const ok = await enrollOfflinePinAndDek(userId, pin);
      if (!ok) {
        setError(t("offline.pin.invalidFormat"));
        return;
      }
      await refreshWorkspaces({ force: true });
      navigate("/", { replace: true });
    } catch (caught) {
      if (caught instanceof WebCryptoUnavailableError) {
        setError(t("offline.pin.webCryptoUnavailable"));
        return;
      }
      throw caught;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBackToSignIn() {
    setLeaving(true);
    try {
      await signOut();
      navigate("/sign-in", { replace: true });
    } finally {
      setLeaving(false);
    }
  }

  return (
    <div
      className="mx-auto flex min-h-[100dvh] w-full max-w-[24rem] flex-col gap-5 px-[max(var(--exits-page-padding),env(safe-area-inset-left))] py-[max(2rem,env(safe-area-inset-top))]"
      data-testid="offline-pin-setup-page"
    >
      <div className="flex items-center gap-3">
        <LockKeyhole aria-hidden className="size-6 text-primary" />
        <PageHeader
          title={t("offline.pin.enrollTitle")}
          description={t("offline.pin.enrollMessage")}
        />
      </div>
      <Card>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <Input
            label={t("offline.pin.label")}
            inputMode="numeric"
            autoComplete="off"
            type="password"
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
            data-testid="offline-pin-enroll-input"
          />
          <Input
            label={t("offline.pin.confirmLabel")}
            inputMode="numeric"
            autoComplete="off"
            type="password"
            value={confirmPin}
            onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, ""))}
            data-testid="offline-pin-enroll-confirm"
          />
          {showInsecureWarning ? (
            <div
              role="status"
              data-testid="offline-pin-insecure-dev-warning"
              className="rounded-[var(--exits-radius-md)] border border-[var(--exits-danger)]/50 bg-[var(--exits-surface-muted)] p-3 text-[length:var(--exits-text-xs)] font-medium text-foreground"
            >
              {t("offline.pin.insecureDevWarning")}
            </div>
          ) : null}
          {error ? <ErrorState title={t("offline.pin.enrollTitle")} detail={error} /> : null}
          {emulatorDevUrl && !insecureFallback ? (
            <Button
              type="button"
              variant="ghost"
              className="w-full justify-start"
              data-testid="offline-pin-open-emulator-dev-url"
              onClick={() => {
                window.location.assign(emulatorDevUrl);
              }}
            >
              <ExternalLink className="size-5 shrink-0" aria-hidden />
              {t("offline.pin.openEmulatorDevUrl")}
            </Button>
          ) : null}
          <Button
            type="submit"
            disabled={submitting || !canSubmit}
            className="w-full justify-start"
            data-testid="offline-pin-enroll-submit"
          >
            <Save className="size-5 shrink-0" aria-hidden />
            {t("offline.pin.enrollAction")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start"
            disabled={submitting || leaving}
            data-testid="offline-pin-back-to-sign-in"
            onClick={() => void handleBackToSignIn()}
          >
            <LogIn className="size-5 shrink-0" aria-hidden />
            {t("auth.backToSignIn")}
          </Button>
        </form>
      </Card>
    </div>
  );
}

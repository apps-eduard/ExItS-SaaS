import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/exits/PageHeader";
import {
  establishConsumerSession,
  type EstablishFailure,
} from "@/features/auth/establish-consumer-session";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";

const ERROR_KEYS: Record<EstablishFailure, MessageKey> = {
  missing: "sessionEstablish.error.missing",
  expired: "sessionEstablish.error.expired",
  used: "sessionEstablish.error.used",
  "wrong-app": "sessionEstablish.error.wrongApp",
  invalid: "sessionEstablish.error.invalid",
  mismatch: "sessionEstablish.error.mismatch",
  "no-session": "sessionEstablish.error.noSession",
  network: "sessionEstablish.error.network",
};

export function SessionEstablishPage() {
  const { t } = useI18n();
  const started = useRef(false);
  const [error, setError] = useState<EstablishFailure | null>(null);

  useEffect(() => {
    // Tickets are single-use: StrictMode's second effect run must not redeem again.
    if (started.current) {
      return;
    }
    started.current = true;
    const params = new URLSearchParams(window.location.search);
    const ticket = params.get("ticket") ?? "";
    const queryReturnPath = params.get("returnPath");
    window.history.replaceState(null, "", window.location.pathname);

    void establishConsumerSession({ ticket, queryReturnPath }).then((result) => {
      if (result.ok) {
        window.location.replace(result.path);
      } else {
        setError(result.error);
      }
    });
  }, []);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-6" data-testid="session-establish-page">
      <PageHeader
        title={t("sessionEstablish.title")}
        description={error ? undefined : t("sessionEstablish.pending")}
      />
      {error ? (
        <>
          <p role="alert" data-testid="session-establish-error" data-error={error}>
            {t(ERROR_KEYS[error])}
          </p>
          <Button asChild>
            <Link to="/sign-in">{t("sessionEstablish.signIn")}</Link>
          </Button>
        </>
      ) : null}
    </main>
  );
}

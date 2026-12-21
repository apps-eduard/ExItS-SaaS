import { useState } from "react";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/exits/EmptyState";
import { PageHeader } from "@/components/exits/PageHeader";
import { createPinoyOneHandoff, resolvePinoyOneOrigin } from "@/handoff/pinoy-one-handoff";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Personal owner session with no business. Start a Business is Consumer-owned (Pinoy One);
 * Business only offers the authorized handoff when its origin is configured.
 */
export function NoBusinessPage() {
  const { t } = useI18n();
  const [opening, setOpening] = useState(false);
  const [failed, setFailed] = useState(false);
  const canOpenPinoyOne = resolvePinoyOneOrigin() !== null;

  const openPinoyOne = async () => {
    setOpening(true);
    setFailed(false);
    try {
      const result = await createPinoyOneHandoff("/");
      if (result.ok) {
        window.location.assign(result.url);
        return;
      }
      setFailed(true);
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-4" data-testid="no-business">
      <PageHeader title={t("noBusiness.title")} description={t("noBusiness.lede")} />
      <EmptyState
        align="center"
        icon={<Store className="size-5" strokeWidth={1.75} />}
        title={t("noBusiness.title")}
        detail={t("noBusiness.lede")}
      />
      {canOpenPinoyOne ? (
        <Button
          type="button"
          data-testid="no-business-open-pinoy-one"
          disabled={opening}
          onClick={() => void openPinoyOne()}
        >
          {t("noBusiness.startInPinoyOne")}
        </Button>
      ) : null}
      {failed ? (
        <p className="m-0 text-[length:var(--exits-text-sm)] text-muted" role="status">
          {t("account.openPinoyOneFailed")}
        </p>
      ) : null}
    </div>
  );
}

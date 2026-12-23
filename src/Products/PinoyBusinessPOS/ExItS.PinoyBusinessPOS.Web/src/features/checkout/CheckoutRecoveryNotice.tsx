import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { CheckoutRecoveryView } from "@/features/checkout/use-checkout-recovery";
import { useI18n } from "@/i18n/I18nProvider";
import { formatPeso } from "@/lib/format-money";

/** Status of an earlier checkout attempt whose outcome had to be confirmed with the server. */
export function CheckoutRecoveryNotice({
  view,
  onCheckAgain,
  onSellSeparately,
  onDismiss,
  disabled,
}: {
  view: CheckoutRecoveryView;
  onCheckAgain: () => void;
  /** The cashier confirms the held cart is a separate purchase from the recorded sale. */
  onSellSeparately?: (saleId: string) => void;
  /** Dismisses a non-blocking informational recovery banner without removing hold protection. */
  onDismiss?: (saleId: string) => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  if (view.status === "none") {
    return null;
  }

  const reference = "saleId" in view ? view.saleId.slice(0, 8).toUpperCase() : null;
  const confirmationRequired =
    (view.status === "recorded" || view.status === "overflow") &&
    view.confirmation === "required";
  let title: string;
  let detail: string;
  switch (view.status) {
    case "checking":
      title = t("checkout.recovery.checkingTitle");
      detail = t("checkout.recovery.checkingDetail");
      break;
    case "recorded":
      title = t("checkout.recovery.recordedTitle");
      detail = t("checkout.recovery.recordedDetail")
        .replace("{sale}", view.sale.saleNumber)
        .replace("{amount}", formatPeso(view.sale.total));
      break;
    case "overflow":
      title = t("checkout.recovery.overflowTitle");
      detail = t("checkout.recovery.overflowDetail");
      break;
    case "unknown":
      title = t("checkout.recovery.unknownTitle");
      detail = t(
        view.reason === "throttled"
          ? "checkout.recovery.unknownThrottledDetail"
          : view.reason === "offline"
            ? "checkout.recovery.unknownOfflineDetail"
            : "checkout.recovery.unknownDetail",
      );
      break;
    case "unverified":
      title = t("checkout.recovery.unverifiedTitle");
      detail = t(
        view.reason === "session"
          ? "checkout.recovery.unverifiedSessionDetail"
          : view.reason === "unexpected"
            ? "checkout.recovery.unverifiedUnexpectedDetail"
            : "checkout.recovery.unverifiedDetail",
      );
      break;
    case "resolved_elsewhere":
      title = t("checkout.recovery.resolvedTitle");
      detail = t("checkout.recovery.resolvedDetail");
      break;
    case "busy":
      title = t("checkout.recovery.busyTitle");
      detail = t("checkout.recovery.busyDetail");
      break;
  }

  return (
    <Card
      data-testid="checkout-recovery"
      data-recovery-status={view.status}
      data-recovery-confirmation={confirmationRequired ? "required" : undefined}
      role="status"
    >
      <p className="m-0 text-[length:var(--exits-text-sm)] font-semibold">{title}</p>
      <p className="mb-0 mt-1 text-[length:var(--exits-text-sm)]">{detail}</p>
      {confirmationRequired ? (
        <p
          className="mb-0 mt-1 text-[length:var(--exits-text-sm)]"
          data-testid="checkout-recovery-confirm-detail"
        >
          {t("checkout.recovery.recordedConfirmDetail")}
        </p>
      ) : null}
      {reference ? (
        <p
          className="mb-0 mt-1 text-[length:var(--exits-text-xs)] text-[var(--exits-text-muted)]"
          data-testid="checkout-recovery-reference"
        >
          {t("checkout.recovery.reference").replace("{reference}", reference)}
        </p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {view.status === "recorded" ? (
          <Button asChild variant="outline" data-testid="checkout-recovery-view-sale">
            <Link to={`/sell/sales/${view.sale.saleId}/summary`}>
              {t("checkout.recovery.viewSale")}
            </Link>
          </Button>
        ) : null}
        {(view.status === "recorded" || view.status === "overflow") &&
        confirmationRequired &&
        onSellSeparately ? (
          <Button
            type="button"
            variant="outline"
            data-testid="checkout-recovery-sell-separately"
            disabled={disabled}
            onClick={() => onSellSeparately(view.saleId)}
          >
            {t("checkout.recovery.sellSeparately")}
          </Button>
        ) : null}
        {view.status === "recorded" && !confirmationRequired && onDismiss ? (
          <Button
            type="button"
            variant="outline"
            data-testid="checkout-recovery-dismiss"
            disabled={disabled}
            onClick={() => onDismiss(view.saleId)}
          >
            {t("checkout.recovery.dismiss")}
          </Button>
        ) : null}
        {view.status === "unknown" ||
        view.status === "busy" ||
        view.status === "unverified" ||
        view.status === "resolved_elsewhere" ? (
          <Button
            type="button"
            variant="outline"
            data-testid="checkout-recovery-check"
            disabled={disabled}
            onClick={onCheckAgain}
          >
            {t("checkout.recovery.checkAgain")}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}

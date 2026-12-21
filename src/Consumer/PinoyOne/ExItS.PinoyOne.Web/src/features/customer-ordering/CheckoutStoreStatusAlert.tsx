import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { formatStoreHoursSummary } from "@/features/customer-ordering/store-hours-summary";
import {
  formatRemainingDuration,
  resolveStoreOpenStatus,
} from "@/features/customer-ordering/store-open-status";
import type { PickupHoursDay } from "@/features/customer-ordering/pickup-time-bounds";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Compact store status for checkout — status dot · title · hours · countdown.
 * Schedule-required / closed-schedule paths also expose checkout-schedule-notice.
 * Branch identity lives in the Top Bar store summary — not repeated here.
 */
export function CheckoutStoreStatusAlert({
  operatingHours,
  timeZoneId,
  now,
  onlineOrdersPaused = false,
  scheduleRequired = false,
  showClosedScheduleBanner = false,
}: {
  operatingHours?: PickupHoursDay[] | null;
  timeZoneId?: string | null;
  now?: Date;
  onlineOrdersPaused?: boolean;
  scheduleRequired?: boolean;
  showClosedScheduleBanner?: boolean;
}) {
  const { t } = useI18n();
  const status = resolveStoreOpenStatus({
    now,
    timeZoneId,
    operatingHours,
  });
  const hours =
    formatStoreHoursSummary(operatingHours) ?? t("orders.storeHoursUnknown");
  const showScheduleNotice = scheduleRequired || showClosedScheduleBanner;

  type Tone = "success" | "warning" | "danger" | "info";
  let tone: Tone = "info";
  let title = t("orders.storeHours");
  let countdownLabel: string | null = null;
  let countdownValue: string | null = null;

  if (onlineOrdersPaused) {
    tone = "danger";
    title = t("orders.shopPausedTitle");
  } else if (status.kind === "open24") {
    tone = "success";
    title = t("orders.storeStatusOpen");
  } else if (status.kind === "open") {
    tone = "success";
    title = t("orders.storeStatusOpen");
    countdownLabel = t("orders.storeClosesIn");
    countdownValue = formatRemainingDuration(status.minutesUntilClose);
  } else if (status.kind === "closed" || showClosedScheduleBanner) {
    tone = "warning";
    title = t("orders.storeCurrentlyClosed");
    if (status.kind === "closed" && status.minutesUntilOpen != null) {
      countdownLabel = t("orders.storeOpensIn");
      countdownValue = formatRemainingDuration(status.minutesUntilOpen);
    }
  }

  const alert = (
    <Alert
      tone={tone}
      appearance="soft"
      className="merchant-checkout-page__status"
      data-testid="checkout-store-status-alert"
      data-tone={tone}
    >
      <div className="merchant-checkout-page__status-row">
        <span
          className="merchant-checkout-page__status-dot"
          data-tone={tone}
          aria-hidden
        />
        <div className="merchant-checkout-page__status-main">
          <div className="merchant-checkout-page__status-heading">
            <div className="merchant-checkout-page__status-copy">
              <AlertTitle className="merchant-checkout-page__status-title">{title}</AlertTitle>
              <p
                className="merchant-checkout-page__status-hours"
                data-testid={showScheduleNotice ? "checkout-schedule-hours" : undefined}
              >
                {hours}
              </p>
            </div>
            {countdownLabel && countdownValue ? (
              <div
                className="merchant-checkout-page__status-countdown"
                data-testid="checkout-store-countdown"
              >
                <span className="merchant-checkout-page__status-countdown-label">
                  {countdownLabel}
                </span>
                <span className="merchant-checkout-page__status-countdown-value">
                  {countdownValue}
                </span>
              </div>
            ) : null}
          </div>
          {onlineOrdersPaused ? (
            <AlertDescription>
              <p className="m-0">{t("orders.placePaused")}</p>
            </AlertDescription>
          ) : null}
          {showScheduleNotice && !onlineOrdersPaused ? (
            <AlertDescription>
              <p className="m-0">{t("orders.closedScheduleOpenSlotsOnly")}</p>
            </AlertDescription>
          ) : null}
        </div>
      </div>
    </Alert>
  );

  if (!showScheduleNotice) {
    return alert;
  }

  return <div data-testid="checkout-schedule-notice">{alert}</div>;
}

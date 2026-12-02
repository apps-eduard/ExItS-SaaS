import { useEffect, useState, type ReactNode } from "react";
import { PreferredInfoCard } from "@/features/customer-ordering/PreferredChoiceCard";
import { formatStoreClock } from "@/features/customer-ordering/store-hours-summary";
import {
  formatRemainingDuration,
  resolveStoreOpenStatus,
} from "@/features/customer-ordering/store-open-status";
import type { PickupHoursDay } from "@/features/customer-ordering/pickup-time-bounds";
import { useI18n } from "@/i18n/I18nProvider";

function remainingCaption(
  template: string,
  duration: string,
): ReactNode {
  const marker = "{duration}";
  const at = template.indexOf(marker);
  if (at < 0) {
    return (
      <>
        <span className="personal-preferred-period__time">{duration}</span>
        {` ${template}`}
      </>
    );
  }
  return (
    <>
      {template.slice(0, at)}
      <span className="personal-preferred-period__time">{duration}</span>
      {template.slice(at + marker.length)}
    </>
  );
}

/** Soft Glass open/closed status after Store Hours on Personal checkout. */
export function StoreOpenStatusCard({
  operatingHours,
  timeZoneId,
  testId = "checkout-store-open-status",
  now: nowProp,
}: {
  operatingHours?: PickupHoursDay[] | null;
  timeZoneId?: string | null;
  testId?: string;
  /** When provided by checkout, shares the same 15s clock as the scheduler. */
  now?: Date;
}) {
  const { t } = useI18n();
  const [localNow, setLocalNow] = useState(() => new Date());

  useEffect(() => {
    if (nowProp) return;
    const tick = () => setLocalNow(new Date());
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [nowProp]);

  const now = nowProp ?? localNow;
  const status = resolveStoreOpenStatus({
    now,
    timeZoneId,
    operatingHours,
  });

  if (status.kind === "unknown") {
    return null;
  }

  if (status.kind === "open24") {
    return (
      <PreferredInfoCard
        title={t("orders.storeStatusOpen")}
        value={
          <span className="personal-preferred-period__time">
            {t("orders.storeStatusOpen24Hours")}
          </span>
        }
        testId={testId}
        tone="success"
      />
    );
  }

  if (status.kind === "open") {
    const closeDisplay = formatStoreClock(status.closeTime) ?? status.closeTime;
    return (
      <div
        className="personal-preferred-period personal-preferred-period--info personal-preferred-period--split"
        data-testid={testId}
      >
        <span className="personal-preferred-period__body personal-preferred-period__body--open">
          <span className="personal-preferred-period__title">
            {t("orders.storeStatusOpen")}
          </span>
          <span className="personal-preferred-period__caption">
            {remainingCaption(
              t("orders.storeStatusRemainingToClose"),
              formatRemainingDuration(status.minutesUntilClose),
            )}
          </span>
        </span>
        <span className="personal-preferred-period__divider" aria-hidden="true" />
        <span className="personal-preferred-period__aside personal-preferred-period__aside--danger">
          <span className="personal-preferred-period__title">
            {t("orders.storeStatusClose")}
          </span>
          <span className="personal-preferred-period__caption">
            <span className="personal-preferred-period__time">{closeDisplay}</span>
          </span>
        </span>
      </div>
    );
  }

  return (
    <PreferredInfoCard
      title={t("orders.storeStatusClosed")}
      value={
        status.minutesUntilOpen != null
          ? remainingCaption(
              t("orders.storeStatusRemainingToOpen"),
              formatRemainingDuration(status.minutesUntilOpen),
            )
          : t("orders.storeStatusClosedNoOpen")
      }
      testId={testId}
      tone="danger"
    />
  );
}

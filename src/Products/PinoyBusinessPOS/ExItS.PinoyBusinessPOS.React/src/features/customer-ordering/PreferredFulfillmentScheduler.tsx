import { useEffect, useMemo, useState } from "react";
import { ExitsDatePicker } from "@/components/exits/date";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { useExitsToast } from "@/components/exits/ToastProvider";
import {
  addCalendarDays,
  availablePreferredPeriods,
  isDayClosed,
  isPreferredDateSelectable,
  periodCaption,
  type PreferredFulfillmentPeriod,
} from "@/features/customer-ordering/preferred-fulfillment-periods";
import { resolveUnavailableScheduleDateFeedback } from "@/features/customer-ordering/preferred-schedule-feedback";
import {
  branchLocalClock,
  pickupMaxScheduleDate,
  type PickupHoursDay,
} from "@/features/customer-ordering/pickup-time-bounds";
import { SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX } from "@/features/ui-standards/segmented-control-global-default";
import { useI18n } from "@/i18n/I18nProvider";

export type PreferredDayChoice = "today" | "tomorrow" | "another";

export type PreferredFulfillmentSchedulerProps = {
  /** "pickup" | "delivery" — drives day heading copy. */
  mode: "pickup" | "delivery";
  dayChoice: PreferredDayChoice;
  onDayChoiceChange: (next: PreferredDayChoice) => void;
  anotherDate: string;
  onAnotherDateChange: (next: string) => void;
  period: PreferredFulfillmentPeriod | null;
  onPeriodChange: (next: PreferredFulfillmentPeriod | null) => void;
  timeZoneId?: string | null;
  operatingHours?: PickupHoursDay[] | null;
  minPreparationLeadMinutes?: number;
  maxAdvanceScheduleDays?: number;
  scheduleRequired: boolean;
  error?: string | null;
  testIdPrefix?: string;
  /** Shared clock with store-open status (parent ticks every 15s). */
  now?: Date;
};

const PERIODS = ["Morning", "Afternoon", "Evening"] as const;

function isoToDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return null;
  }
  return date;
}

function dateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isPeriod(value: string): value is PreferredFulfillmentPeriod {
  return value === "Morning" || value === "Afternoon" || value === "Evening";
}

export function PreferredFulfillmentScheduler({
  mode,
  dayChoice,
  onDayChoiceChange,
  anotherDate,
  onAnotherDateChange,
  period,
  onPeriodChange,
  timeZoneId,
  operatingHours,
  minPreparationLeadMinutes = 0,
  maxAdvanceScheduleDays = 0,
  scheduleRequired,
  error,
  testIdPrefix = "preferred-fulfillment",
  now: nowProp,
}: PreferredFulfillmentSchedulerProps) {
  const { t } = useI18n();
  const toast = useExitsToast();
  const [optionalOpen, setOptionalOpen] = useState(false);
  const fallbackNow = useMemo(() => new Date(), []);
  const now = nowProp ?? fallbackNow;
  const expanded = scheduleRequired || optionalOpen;
  const storeToday = branchLocalClock(now, timeZoneId).date;
  const storeTomorrow = addCalendarDays(storeToday, 1);
  const storeMaxDate =
    pickupMaxScheduleDate({
      now,
      timeZoneId,
      maxAdvanceScheduleDays,
    }) ?? undefined;

  const selectedDate =
    dayChoice === "today"
      ? storeToday
      : dayChoice === "tomorrow"
        ? storeTomorrow
        : anotherDate;

  const periodsForDate = (iso: string) =>
    availablePreferredPeriods({
      date: iso,
      now,
      timeZoneId,
      operatingHours,
      minPreparationLeadMinutes,
    });

  const isDateUnavailable = (iso: string) =>
    !isPreferredDateSelectable({
      date: iso,
      now,
      timeZoneId,
      operatingHours,
      maxAdvanceScheduleDays,
    })
    || isDayClosed(iso, operatingHours)
    || periodsForDate(iso).length === 0;

  const periods = selectedDate ? periodsForDate(selectedDate) : [];
  const resolvedPeriod = period && periods.includes(period) ? period : null;
  const heading =
    mode === "delivery" ? t("orders.preferredDelivery") : t("orders.preferredPickup");
  const hasSelectedDate = Boolean(selectedDate);

  // Today is not a valid selection when every period is already unavailable.
  useEffect(() => {
    if (dayChoice !== "today") return;
    if (!operatingHours || operatingHours.length === 0) return;
    if (periodsForDate(storeToday).length > 0) return;
    onDayChoiceChange("another");
    onAnotherDateChange("");
    onPeriodChange(null);
  }, [
    dayChoice,
    storeToday,
    now,
    timeZoneId,
    operatingHours,
    minPreparationLeadMinutes,
    onDayChoiceChange,
    onAnotherDateChange,
    onPeriodChange,
  ]);

  // Clear + inform when the selected period is no longer available for the
  // current date (date change, clock tick, or lead-time shift). Single owner
  // so applySelectedDate / clear do not double-toast.
  useEffect(() => {
    if (period == null) return;
    if (periods.includes(period)) return;
    onPeriodChange(null);
    toast.info(
      t("orders.schedulePeriodClearedTitle"),
      t("orders.schedulePeriodClearedDetail"),
    );
  }, [period, periods, onPeriodChange, toast, t]);

  function notifyUnavailableDate(iso: string) {
    const feedback = resolveUnavailableScheduleDateFeedback({
      date: iso,
      now,
      timeZoneId,
      operatingHours,
      minPreparationLeadMinutes,
      maxAdvanceScheduleDays,
    });
    toast.warning(t(feedback.titleKey), t(feedback.descriptionKey));
  }

  function applySelectedDate(iso: string) {
    onAnotherDateChange(iso);
    if (iso === storeToday) {
      onDayChoiceChange("today");
    } else if (iso === storeTomorrow) {
      onDayChoiceChange("tomorrow");
    } else {
      onDayChoiceChange("another");
    }
    // Period retention / clear is owned by the effect above once `periods`
    // refresh for the new date.
  }

  if (!expanded) {
    return (
      <div className="merchant-checkout-scheduler" data-testid={testIdPrefix}>
        <button
          type="button"
          className="merchant-checkout-scheduler__toggle"
          data-testid={`${testIdPrefix}-toggle`}
          aria-expanded={false}
          onClick={() => setOptionalOpen(true)}
        >
          {heading}
        </button>
      </div>
    );
  }

  return (
    <div className="merchant-checkout-scheduler" data-testid={testIdPrefix}>
      {scheduleRequired ? null : (
        <button
          type="button"
          className="merchant-checkout-scheduler__toggle"
          data-testid={`${testIdPrefix}-toggle`}
          aria-expanded
          onClick={() => setOptionalOpen(false)}
        >
          {heading}
        </button>
      )}

      <div className="merchant-checkout-scheduler__block" data-testid={`${testIdPrefix}-day-choices`}>
        <ExitsDatePicker
          label={heading}
          value={selectedDate ? isoToDate(selectedDate) : null}
          minDate={isoToDate(storeToday)}
          maxDate={storeMaxDate ? isoToDate(storeMaxDate) : null}
          disabledDates={(day) => isDateUnavailable(dateToIso(day))}
          onUnavailableDateAttempt={(day) => {
            notifyUnavailableDate(dateToIso(day));
          }}
          onChange={(next) => {
            if (!next) {
              onDayChoiceChange("another");
              onAnotherDateChange("");
              // Empty date → no periods; effect clears an invalid period + toast.
              return;
            }
            applySelectedDate(dateToIso(next));
          }}
          testId={`${testIdPrefix}-date-picker`}
        />
      </div>

      <div className="merchant-checkout-scheduler__block">
        <div
          className="merchant-checkout-page__segment-wrap"
          data-testid={`${testIdPrefix}-period-choices`}
        >
          <ExitsSegmentedControl<string>
            id={`${testIdPrefix}-period`}
            label={t("orders.preferredFulfillmentPeriod")}
            hideLabel
            appearance="solid"
            shape="pill"
            size="md"
            fitContent
            minSegmentWidthPx={SEGMENTED_CONTROL_MIN_SEGMENT_PERIOD_PX}
            value={resolvedPeriod ?? ""}
            onChange={(next) => {
              if (isPeriod(next)) onPeriodChange(next);
            }}
            onDisabledOptionAttempt={() => {
              if (!hasSelectedDate) {
                toast.info(
                  t("orders.scheduleSelectDateFirstTitle"),
                  t("orders.scheduleSelectDateFirstDetail"),
                );
                return;
              }
              toast.warning(
                t("orders.schedulePeriodUnavailableTitle"),
                t("orders.schedulePeriodUnavailableDetail"),
              );
            }}
            options={PERIODS.map((option) => ({
              value: option,
              label: t(`orders.preferredPeriod${option}` as "orders.preferredPeriodMorning"),
              testId: `${testIdPrefix}-period-${option.toLowerCase()}`,
              disabled: !periods.includes(option) || !selectedDate,
            }))}
          />
        </div>
        {resolvedPeriod ? (
          <p
            className="merchant-checkout-scheduler__captions"
            data-testid={`${testIdPrefix}-period-window`}
          >
            {periodCaption(resolvedPeriod)}
          </p>
        ) : null}
        {selectedDate && periods.length === 0 ? (
          <p
            className="merchant-checkout-page__note"
            data-testid={`${testIdPrefix}-no-periods`}
          >
            {t("orders.preferredNoPeriods")}
          </p>
        ) : null}
      </div>

      {scheduleRequired ? (
        <p
          className="merchant-checkout-page__note"
          data-testid={`${testIdPrefix}-seller-confirm`}
        >
          {t("orders.scheduleSubmitExplainer")}
        </p>
      ) : null}
      {error ? (
        <p className="merchant-checkout-page__note" data-testid={`${testIdPrefix}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function resolvePreferredScheduleDate(input: {
  dayChoice: PreferredDayChoice;
  anotherDate: string;
  timeZoneId?: string | null;
  now?: Date;
}): string {
  const clock = branchLocalClock(input.now ?? new Date(), input.timeZoneId);
  if (input.dayChoice === "today") return clock.date;
  if (input.dayChoice === "tomorrow") return addCalendarDays(clock.date, 1);
  return input.anotherDate.trim();
}

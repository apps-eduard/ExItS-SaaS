import {
  availablePreferredPeriods,
  isDayClosed,
  isPreferredDateSelectable,
} from "@/features/customer-ordering/preferred-fulfillment-periods";
import {
  branchLocalClock,
  type PickupHoursDay,
} from "@/features/customer-ordering/pickup-time-bounds";
import type { MessageKey } from "@/i18n/messages";

export type UnavailableScheduleDateKind =
  | "today-no-periods"
  | "closed"
  | "before-min"
  | "after-max"
  | "no-periods";

export type UnavailableScheduleDateFeedback = {
  kind: UnavailableScheduleDateKind;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
};

export function resolveUnavailableScheduleDateFeedback(input: {
  date: string;
  now: Date;
  timeZoneId?: string | null;
  operatingHours?: PickupHoursDay[] | null;
  minPreparationLeadMinutes?: number;
  maxAdvanceScheduleDays?: number;
}): UnavailableScheduleDateFeedback {
  const today = branchLocalClock(input.now, input.timeZoneId).date;
  const periods = availablePreferredPeriods({
    date: input.date,
    now: input.now,
    timeZoneId: input.timeZoneId,
    operatingHours: input.operatingHours,
    minPreparationLeadMinutes: input.minPreparationLeadMinutes,
  });

  if (input.date === today && periods.length === 0) {
    return {
      kind: "today-no-periods",
      titleKey: "orders.scheduleTodayUnavailableTitle",
      descriptionKey: "orders.scheduleTodayUnavailableDetail",
    };
  }

  if (isDayClosed(input.date, input.operatingHours)) {
    return {
      kind: "closed",
      titleKey: "orders.scheduleClosedDateTitle",
      descriptionKey: "orders.scheduleClosedDateDetail",
    };
  }

  if (input.date < today) {
    return {
      kind: "before-min",
      titleKey: "orders.schedulePastDateTitle",
      descriptionKey: "orders.schedulePastDateDetail",
    };
  }

  if (
    !isPreferredDateSelectable({
      date: input.date,
      now: input.now,
      timeZoneId: input.timeZoneId,
      operatingHours: input.operatingHours,
      maxAdvanceScheduleDays: input.maxAdvanceScheduleDays,
    })
  ) {
    return {
      kind: "after-max",
      titleKey: "orders.scheduleBeyondMaxTitle",
      descriptionKey: "orders.scheduleBeyondMaxDetail",
    };
  }

  return {
    kind: "no-periods",
    titleKey: "orders.scheduleNoPeriodsTitle",
    descriptionKey: "orders.scheduleNoPeriodsDetail",
  };
}

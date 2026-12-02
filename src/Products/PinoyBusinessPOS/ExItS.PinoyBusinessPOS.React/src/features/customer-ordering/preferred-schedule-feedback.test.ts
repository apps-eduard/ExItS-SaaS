import { describe, expect, it } from "vitest";
import { resolveUnavailableScheduleDateFeedback } from "@/features/customer-ordering/preferred-schedule-feedback";

const openHours = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
].map((dayOfWeek) => ({
  dayOfWeek,
  isClosed: dayOfWeek === "Sunday",
  isOpen24Hours: dayOfWeek !== "Sunday",
  openTime: null as string | null,
  closeTime: null as string | null,
}));

describe("resolveUnavailableScheduleDateFeedback", () => {
  it("reports today with no remaining periods", () => {
    const now = new Date("2026-12-01T23:50:00.000Z");
    const feedback = resolveUnavailableScheduleDateFeedback({
      date: "2026-12-01",
      now,
      timeZoneId: "UTC",
      operatingHours: openHours,
      minPreparationLeadMinutes: 0,
      maxAdvanceScheduleDays: 14,
    });
    expect(feedback.kind).toBe("today-no-periods");
    expect(feedback.titleKey).toBe("orders.scheduleTodayUnavailableTitle");
  });

  it("reports closed weekdays", () => {
    const now = new Date("2026-12-01T12:00:00.000Z");
    const feedback = resolveUnavailableScheduleDateFeedback({
      date: "2026-12-06", // Sunday
      now,
      timeZoneId: "UTC",
      operatingHours: openHours,
      minPreparationLeadMinutes: 0,
      maxAdvanceScheduleDays: 14,
    });
    expect(feedback.kind).toBe("closed");
    expect(feedback.titleKey).toBe("orders.scheduleClosedDateTitle");
  });

  it("reports past dates", () => {
    const now = new Date("2026-12-01T12:00:00.000Z");
    const feedback = resolveUnavailableScheduleDateFeedback({
      date: "2026-11-30",
      now,
      timeZoneId: "UTC",
      operatingHours: openHours,
      minPreparationLeadMinutes: 0,
      maxAdvanceScheduleDays: 14,
    });
    expect(feedback.kind).toBe("before-min");
  });
});

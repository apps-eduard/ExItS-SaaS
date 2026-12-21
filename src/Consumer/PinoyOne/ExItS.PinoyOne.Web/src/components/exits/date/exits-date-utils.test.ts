import { describe, expect, it } from "vitest";
import {
  buildMinuteOptions,
  buildYearWindow,
  clampMinuteStep,
  combineDateAndTime,
  daysInMonth,
  EXITS_DEFAULT_MINUTE_STEP,
  formatDisplayDateTime,
  formatDraftRangePreview,
  formatSelectedDateHeader,
  formatSelectedDateTimeHeader,
  formatSelectedRangeHeader,
  formatTimeValue,
  inclusiveRangeDayCount,
  fromHour12Parts,
  getLocalNowDateTime,
  getLocalNowTime,
  isMonthFullyDisabled,
  isYearFullyDisabled,
  matchRangePreset,
  monthStart,
  nearestValidMinuteFloorOnTie,
  parseTimeInput,
  resolveRangePreset,
  snapMinutes,
  startOfDay,
  toHour12Parts,
} from "@/components/exits/date/exits-date-utils";

describe("exits-date-utils", () => {
  it("resolves this-month and previous-month with calendar lengths", () => {
    const anchor = new Date(2026, 2, 15); // March 2026
    const thisMonth = resolveRangePreset("this-month", anchor);
    expect(thisMonth.from?.getDate()).toBe(1);
    expect(thisMonth.to?.getDate()).toBe(daysInMonth(2026, 2));

    const prev = resolveRangePreset("previous-month", anchor);
    expect(prev.from?.getMonth()).toBe(1);
    expect(prev.to?.getDate()).toBe(daysInMonth(2026, 1)); // Feb 2026 = 28
  });

  it("formats draft range preview without repeating shared year", () => {
    expect(formatDraftRangePreview({ from: null, to: null })).toBe(
      "No range selected",
    );
    expect(
      formatDraftRangePreview({
        from: new Date(2026, 10, 1),
        to: null,
      }),
    ).toMatch(/Nov 1, 2026 – …/);
    expect(
      formatDraftRangePreview({
        from: new Date(2026, 10, 1),
        to: new Date(2026, 10, 30),
      }),
    ).toBe("Nov 1 – Nov 30, 2026");
    expect(
      formatDraftRangePreview({
        from: new Date(2025, 10, 1),
        to: new Date(2026, 0, 5),
      }),
    ).toMatch(/2025.*2026/);
  });

  it("matches named presets against draft ranges", () => {
    const anchor = new Date(2026, 10, 18);
    const thisMonth = resolveRangePreset("this-month", anchor);
    expect(matchRangePreset(thisMonth, anchor)).toBe("this-month");
    expect(
      matchRangePreset(
        { from: new Date(2026, 0, 1), to: new Date(2026, 0, 10) },
        anchor,
      ),
    ).toBeNull();
    expect(matchRangePreset({ from: null, to: null }, anchor)).toBeNull();
    const last6 = resolveRangePreset("last-6-months", anchor);
    expect(last6.from?.getMonth()).toBe(5); // Jun when anchor is Nov
    expect(matchRangePreset(last6, anchor)).toBe("last-6-months");
  });

  it("formats selected range header empty / partial / complete", () => {
    expect(formatSelectedRangeHeader({ from: null, to: null })).toEqual({
      primary: "Select a date range",
      secondary: "Choose a start and end date",
      empty: true,
      partial: false,
    });
    const partial = formatSelectedRangeHeader({
      from: new Date(2026, 9, 1),
      to: null,
    });
    expect(partial.primary).toMatch(/1 Oct – …|Oct 1 – …/);
    expect(partial.secondary).toBe("Choose an end date");
    expect(partial.partial).toBe(true);

    const complete = formatSelectedRangeHeader({
      from: new Date(2026, 9, 1),
      to: new Date(2026, 9, 17),
    });
    expect(complete.primary).toMatch(/1 Oct – 17 Oct|Oct 1 – Oct 17/);
    expect(complete.secondary).toBe("2026 · 17 days");
    expect(inclusiveRangeDayCount(new Date(2026, 9, 1), new Date(2026, 9, 17))).toBe(
      17,
    );
  });

  it("resolves this-week Mon–Sun around the anchor", () => {
    const wednesday = new Date(2026, 10, 18); // Wed
    const week = resolveRangePreset("this-week", wednesday);
    expect(week.from?.getDay()).toBe(1); // Monday
    expect(week.to?.getDay()).toBe(0); // Sunday
  });

  it("parses 12h and 24h time without inventing timezone shifts", () => {
    expect(parseTimeInput("9:30 am", true)).toEqual({ hours: 9, minutes: 30 });
    expect(parseTimeInput("12:00 pm", true)).toEqual({ hours: 12, minutes: 0 });
    expect(parseTimeInput("12:15 am", true)).toEqual({ hours: 0, minutes: 15 });
    expect(parseTimeInput("21:05", false)).toEqual({ hours: 21, minutes: 5 });
    expect(parseTimeInput("25:00", false)).toBeNull();
  });

  it("formats time values", () => {
    expect(formatTimeValue({ hours: 9, minutes: 5 }, true)).toBe("9:05 AM");
    expect(formatTimeValue({ hours: 21, minutes: 5 }, false)).toBe("21:05");
  });

  it("startOfDay strips time locally", () => {
    const d = startOfDay(new Date(2026, 5, 1, 18, 45));
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
  });

  it("monthStart avoids day overflow into next month", () => {
    const feb = monthStart(2026, 1);
    expect(feb.getFullYear()).toBe(2026);
    expect(feb.getMonth()).toBe(1);
    expect(feb.getDate()).toBe(1);
  });

  it("buildYearWindow returns a 16-year aligned block", () => {
    expect(buildYearWindow(2026)).toEqual([
      2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027,
      2028, 2029, 2030, 2031,
    ]);
    expect(buildYearWindow(2015)).toEqual([
      2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011,
      2012, 2013, 2014, 2015,
    ]);
  });

  it("disables months/years outside min/max when no valid day remains", () => {
    const min = new Date(2026, 2, 1); // March 2026
    const max = new Date(2026, 4, 15); // May 2026
    expect(isMonthFullyDisabled(2026, 0, min, max)).toBe(true); // Jan
    expect(isMonthFullyDisabled(2026, 2, min, max)).toBe(false); // Mar
    expect(isMonthFullyDisabled(2026, 5, min, max)).toBe(true); // Jun
    expect(isYearFullyDisabled(2025, min, max)).toBe(true);
    expect(isYearFullyDisabled(2026, min, max)).toBe(false);
  });

  it("defaults minute step to 1 and builds full 00–59 options", () => {
    expect(EXITS_DEFAULT_MINUTE_STEP).toBe(1);
    expect(clampMinuteStep(0)).toBe(1);
    expect(clampMinuteStep(5)).toBe(5);
    const ones = buildMinuteOptions(1);
    expect(ones).toHaveLength(60);
    expect(ones[0]).toBe(0);
    expect(ones[27]).toBe(27);
    expect(ones[59]).toBe(59);
    expect(buildMinuteOptions(5)).toEqual([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
    expect(buildMinuteOptions(15)).toEqual([0, 15, 30, 45]);
    expect(snapMinutes(27, 1)).toBe(27);
    expect(snapMinutes(27, 5)).toBe(25);
  });

  it("Now minute policy: exact for step=1; nearest with floor-on-tie; no hour roll", () => {
    expect(nearestValidMinuteFloorOnTie(27, 1)).toBe(27);
    expect(nearestValidMinuteFloorOnTie(27, 5)).toBe(25);
    expect(nearestValidMinuteFloorOnTie(28, 5)).toBe(30);
    // equal distance → round down
    expect(nearestValidMinuteFloorOnTie(5, 10)).toBe(0);
    expect(nearestValidMinuteFloorOnTie(15, 10)).toBe(10);
    // near end of hour — never 60
    expect(nearestValidMinuteFloorOnTie(58, 5)).toBe(55);
    expect(nearestValidMinuteFloorOnTie(59, 15)).toBe(45);

    const fake = new Date(2026, 10, 22, 14, 27, 40, 0);
    expect(getLocalNowTime(fake, 1)).toEqual({ hours: 14, minutes: 27 });
    expect(getLocalNowTime(fake, 5)).toEqual({ hours: 14, minutes: 25 });
    const dt = getLocalNowDateTime(fake, 1);
    expect(dt.getFullYear()).toBe(2026);
    expect(dt.getMonth()).toBe(10);
    expect(dt.getDate()).toBe(22);
    expect(dt.getHours()).toBe(14);
    expect(dt.getMinutes()).toBe(27);
  });

  it("maps 12H parts without timezone shifts (12 AM=0, 12 PM=12)", () => {
    expect(fromHour12Parts(12, "AM")).toBe(0);
    expect(fromHour12Parts(12, "PM")).toBe(12);
    expect(fromHour12Parts(1, "PM")).toBe(13);
    expect(toHour12Parts(0)).toEqual({ hour: 12, meridiem: "AM" });
    expect(toHour12Parts(12)).toEqual({ hour: 12, meridiem: "PM" });
    expect(toHour12Parts(15)).toEqual({ hour: 3, meridiem: "PM" });
  });

  it("combines local date + time and formats display DateTime", () => {
    const date = new Date(2026, 10, 22);
    const combined = combineDateAndTime(date, { hours: 9, minutes: 30 });
    expect(combined?.getFullYear()).toBe(2026);
    expect(combined?.getMonth()).toBe(10);
    expect(combined?.getDate()).toBe(22);
    expect(combined?.getHours()).toBe(9);
    expect(combined?.getMinutes()).toBe(30);
    expect(formatDisplayDateTime(combined, true)).toContain("9:30 AM");
  });

  it("formats selected-date header empty + selected", () => {
    expect(formatSelectedDateHeader(null)).toEqual({
      primary: "Select a date",
      secondary: "Choose from the calendar",
      empty: true,
    });
    const header = formatSelectedDateHeader(new Date(2026, 10, 5), "en-US");
    expect(header.empty).toBe(false);
    expect(header.secondary).toBe("2026");
    expect(header.primary).toMatch(/^\w{3}, 5 \w{3}/);
    expect(header.primary.toLowerCase()).toContain("nov");
  });

  it("formats selected date & time header empty / partial / complete", () => {
    expect(formatSelectedDateTimeHeader(null, null, true)).toEqual({
      primary: "Select date & time",
      secondary: "Choose a date and time",
      empty: true,
      partial: false,
    });
    const dateOnly = formatSelectedDateTimeHeader(
      new Date(2026, 10, 28),
      null,
      true,
      "en-US",
    );
    expect(dateOnly.empty).toBe(false);
    expect(dateOnly.partial).toBe(true);
    expect(dateOnly.primary).toMatch(/^\w{3}, 28 \w{3}/);
    expect(dateOnly.secondary).toBe("2026 · Choose a time");

    const complete = formatSelectedDateTimeHeader(
      new Date(2026, 10, 28),
      { hours: 17, minutes: 30 },
      true,
      "en-US",
    );
    expect(complete.empty).toBe(false);
    expect(complete.partial).toBe(false);
    expect(complete.secondary).toContain("2026");
    expect(complete.secondary).toMatch(/5:30\s*PM/i);
  });
});

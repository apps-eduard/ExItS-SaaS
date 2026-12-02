/** Date-only helpers — no timezone shift for calendar days (local Y-M-D). */

export type ExitsDateParts = { year: number; month: number; day: number };

export type ExitsDateRange = { from: Date | null; to: Date | null };

export type ExitsRangePresetId =
  | "this-week"
  | "this-month"
  | "previous-month"
  | "last-3-months"
  | "last-6-months";

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function toDateParts(date: Date): ExitsDateParts {
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
  };
}

export function fromDateParts(parts: ExitsDateParts): Date {
  return new Date(parts.year, parts.month, parts.day);
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function compareDays(a: Date, b: Date): number {
  const aa = startOfDay(a).getTime();
  const bb = startOfDay(b).getTime();
  return aa === bb ? 0 : aa < bb ? -1 : 1;
}

export function isDayBefore(a: Date, b: Date): boolean {
  return compareDays(a, b) < 0;
}

export function isDayAfter(a: Date, b: Date): boolean {
  return compareDays(a, b) > 0;
}

export function isDayInRange(day: Date, from: Date | null, to: Date | null): boolean {
  if (!from || !to) return false;
  const start = compareDays(from, to) <= 0 ? from : to;
  const end = compareDays(from, to) <= 0 ? to : from;
  return compareDays(day, start) >= 0 && compareDays(day, end) <= 0;
}

export function addMonths(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** First of month — never carries day overflow (e.g. Jan 31 → Feb). */
export function monthStart(year: number, month: number): Date {
  return new Date(year, month, 1);
}

export function isMonthFullyDisabled(
  year: number,
  month: number,
  minDate?: Date | null,
  maxDate?: Date | null,
): boolean {
  const first = monthStart(year, month);
  const last = new Date(year, month, daysInMonth(year, month));
  if (minDate && compareDays(last, minDate) < 0) return true;
  if (maxDate && compareDays(first, maxDate) > 0) return true;
  return false;
}

export function isYearFullyDisabled(
  year: number,
  minDate?: Date | null,
  maxDate?: Date | null,
): boolean {
  for (let month = 0; month < 12; month += 1) {
    if (!isMonthFullyDisabled(year, month, minDate, maxDate)) return false;
  }
  return true;
}

/** 12-year window starting at a multiple of 12 (e.g. 2016–2027). */
/** Year picker shows a 4×4 grid (16 years). Arrows step by this size. */
export const YEAR_WINDOW_SIZE = 16;

export function buildYearWindow(anchorYear: number): number[] {
  const start = Math.floor(anchorYear / YEAR_WINDOW_SIZE) * YEAR_WINDOW_SIZE;
  return Array.from({ length: YEAR_WINDOW_SIZE }, (_, index) => start + index);
}

export const MONTH_LABELS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Monday-first week grid (42 cells) for a visible month. */
export function buildMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const weekday = (first.getDay() + 6) % 7; // Mon=0 … Sun=6
  const start = new Date(year, month, 1 - weekday);
  return Array.from({ length: 42 }, (_, index) => {
    const d = new Date(start);
    d.setDate(start.getDate() + index);
    return d;
  });
}

export function formatDisplayDate(date: Date | null, locale = "en-PH"): string {
  if (!date) return "";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Selected-date header (LOCKED).
 * Empty: "Select a date" + "Choose from the calendar"
 * Selected: "Thu, 5 Nov" + year
 */
export function formatSelectedDateHeader(
  date: Date | null,
  locale = "en-PH",
): { primary: string; secondary: string; empty: boolean } {
  if (!date) {
    return {
      primary: "Select a date",
      secondary: "Choose from the calendar",
      empty: true,
    };
  }
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(date);
  const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(date);
  const day = date.getDate();
  return {
    primary: `${weekday}, ${day} ${month}`,
    secondary: String(date.getFullYear()),
    empty: false,
  };
}

export function formatDisplayRange(
  range: ExitsDateRange,
  locale = "en-PH",
): string {
  if (!range.from && !range.to) return "";
  if (range.from && !range.to) return formatDisplayDate(range.from, locale);
  if (!range.from && range.to) return formatDisplayDate(range.to, locale);
  return `${formatDisplayDate(range.from, locale)} – ${formatDisplayDate(range.to, locale)}`;
}

/**
 * Concise draft footer preview — omits repeated year when both ends share it.
 * Partial ranges show an ellipsis end; empty shows a clear placeholder.
 */
export function formatDraftRangePreview(
  range: ExitsDateRange,
  locale = "en-PH",
): string {
  if (!range.from && !range.to) return "No range selected";

  const fmt = (date: Date, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, opts).format(date);

  if (range.from && !range.to) {
    return `${fmt(range.from, { month: "short", day: "numeric", year: "numeric" })} – …`;
  }
  if (!range.from && range.to) {
    return `… – ${fmt(range.to, { month: "short", day: "numeric", year: "numeric" })}`;
  }

  const from = range.from!;
  const to = range.to!;
  if (isSameDay(from, to)) {
    return fmt(from, { month: "short", day: "numeric", year: "numeric" });
  }
  if (from.getFullYear() === to.getFullYear()) {
    return `${fmt(from, { month: "short", day: "numeric" })} – ${fmt(to, {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  }
  return `${fmt(from, { month: "short", day: "numeric", year: "numeric" })} – ${fmt(
    to,
    { month: "short", day: "numeric", year: "numeric" },
  )}`;
}

/** Inclusive day count between two local calendar dates. */
export function inclusiveRangeDayCount(from: Date, to: Date): number {
  const a = startOfDay(from).getTime();
  const b = startOfDay(to).getTime();
  return Math.floor(Math.abs(b - a) / 86_400_000) + 1;
}

/**
 * Selected-range header (LOCKED).
 * Empty: Select a date range / Choose a start and end date
 * Partial: 1 Oct – … / Choose an end date
 * Complete: 1 Oct – 17 Oct / 2026 · 17 days
 */
export function formatSelectedRangeHeader(
  range: ExitsDateRange,
  locale = "en-PH",
): {
  primary: string;
  secondary: string;
  empty: boolean;
  partial: boolean;
} {
  const shortDay = (date: Date) =>
    new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(
      date,
    );

  if (!range.from && !range.to) {
    return {
      primary: "Select a date range",
      secondary: "Choose a start and end date",
      empty: true,
      partial: false,
    };
  }

  if (range.from && !range.to) {
    return {
      primary: `${shortDay(range.from)} – …`,
      secondary: "Choose an end date",
      empty: false,
      partial: true,
    };
  }

  if (!range.from && range.to) {
    return {
      primary: `… – ${shortDay(range.to)}`,
      secondary: "Choose a start date",
      empty: false,
      partial: true,
    };
  }

  const from = range.from!;
  const to = range.to!;
  const days = inclusiveRangeDayCount(from, to);
  const year =
    from.getFullYear() === to.getFullYear()
      ? String(from.getFullYear())
      : `${from.getFullYear()}–${to.getFullYear()}`;
  const dayLabel = days === 1 ? "1 day" : `${days} days`;

  return {
    primary: isSameDay(from, to)
      ? shortDay(from)
      : `${shortDay(from)} – ${shortDay(to)}`,
    secondary: `${year} · ${dayLabel}`,
    empty: false,
    partial: false,
  };
}

const RANGE_PRESET_IDS: readonly ExitsRangePresetId[] = [
  "this-week",
  "this-month",
  "previous-month",
  "last-3-months",
  "last-6-months",
] as const;

/** Which named preset matches a draft range, or null when empty / custom. */
export function matchRangePreset(
  range: ExitsDateRange,
  today = new Date(),
): ExitsRangePresetId | null {
  if (!range.from || !range.to) return null;
  for (const id of RANGE_PRESET_IDS) {
    const preset = resolveRangePreset(id, today);
    if (isSameDay(preset.from, range.from) && isSameDay(preset.to, range.to)) {
      return id;
    }
  }
  return null;
}

export function clampToMinMax(
  day: Date,
  min?: Date | null,
  max?: Date | null,
): boolean {
  if (min && isDayBefore(day, min)) return false;
  if (max && isDayAfter(day, max)) return false;
  return true;
}

/** Calendar-aware presets (not fixed 30-day months). */
export function resolveRangePreset(
  id: ExitsRangePresetId,
  today = new Date(),
): ExitsDateRange {
  const now = startOfDay(today);
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const weekday = (now.getDay() + 6) % 7; // Mon=0

  if (id === "this-week") {
    const from = new Date(year, month, day - weekday);
    const to = new Date(year, month, day - weekday + 6);
    return { from, to };
  }
  if (id === "this-month") {
    return {
      from: new Date(year, month, 1),
      to: new Date(year, month, daysInMonth(year, month)),
    };
  }
  if (id === "previous-month") {
    const prev = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    return {
      from: new Date(prevYear, prev, 1),
      to: new Date(prevYear, prev, daysInMonth(prevYear, prev)),
    };
  }
  if (id === "last-3-months") {
    // Inclusive calendar months ending this month
    const from = new Date(year, month - 2, 1);
    return {
      from,
      to: new Date(year, month, daysInMonth(year, month)),
    };
  }
  // last-6-months: inclusive calendar months ending this month
  const from = new Date(year, month - 5, 1);
  return {
    from,
    to: new Date(year, month, daysInMonth(year, month)),
  };
}

export type ExitsTimeValue = {
  hours: number; // 0–23
  minutes: number; // 0–59
};

export function parseTimeInput(
  raw: string,
  hour12: boolean,
): ExitsTimeValue | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;

  const match12 = trimmed.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!match12) return null;
  let hours = Number(match12[1]);
  const minutes = Number(match12[2]);
  const meridiem = match12[3]?.toLowerCase();
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  if (minutes < 0 || minutes > 59) return null;

  if (hour12 || meridiem) {
    if (hours < 1 || hours > 12) return null;
    const isPm = meridiem === "pm";
    const isAm = meridiem === "am";
    if (!isPm && !isAm && hour12) return null;
    if (hours === 12) hours = isPm ? 12 : 0;
    else if (isPm) hours += 12;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return { hours, minutes };
}

export function formatTimeValue(
  value: ExitsTimeValue | null,
  hour12: boolean,
): string {
  if (!value) return "";
  const { hours, minutes } = value;
  const mm = String(minutes).padStart(2, "0");
  if (!hour12) {
    return `${String(hours).padStart(2, "0")}:${mm}`;
  }
  const meridiem = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${mm} ${meridiem}`;
}

/** Shared default — 1-minute precision unless a feature overrides. */
export const EXITS_DEFAULT_MINUTE_STEP = 1;

export function clampMinuteStep(step: number): number {
  const n = Math.floor(Number(step));
  if (!Number.isFinite(n) || n < 1) return EXITS_DEFAULT_MINUTE_STEP;
  return Math.min(30, n);
}

export function snapMinutes(minutes: number, step: number): number {
  const safeStep = clampMinuteStep(step);
  return Math.round(minutes / safeStep) * safeStep % 60;
}

/**
 * Now minute policy: nearest valid minute for `step`.
 * At equal distance, round down. Never rolls into the next hour (upper ≥ 60 → keep lower).
 */
export function nearestValidMinuteFloorOnTie(
  minutes: number,
  step: number,
): number {
  const safe = clampMinuteStep(step);
  const m = Math.min(59, Math.max(0, Math.floor(Number(minutes))));
  if (safe <= 1) return m;
  const lower = Math.floor(m / safe) * safe;
  const upper = lower + safe;
  if (upper > 59) return lower;
  const distLower = m - lower;
  const distUpper = upper - m;
  if (distUpper < distLower) return upper;
  return lower;
}

/** Local wall-clock time from `now` (default Date) with Now minute policy. */
export function getLocalNowTime(
  now: Date = new Date(),
  minuteStep: number = EXITS_DEFAULT_MINUTE_STEP,
): ExitsTimeValue {
  return {
    hours: now.getHours(),
    minutes: nearestValidMinuteFloorOnTie(now.getMinutes(), minuteStep),
  };
}

/** Local wall-clock date+time from `now` with Now minute policy (no UTC rewrite). */
export function getLocalNowDateTime(
  now: Date = new Date(),
  minuteStep: number = EXITS_DEFAULT_MINUTE_STEP,
): Date {
  const time = getLocalNowTime(now, minuteStep);
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    time.hours,
    time.minutes,
    0,
    0,
  );
}

export function buildMinuteOptions(step: number): number[] {
  const safe = clampMinuteStep(step);
  const out: number[] = [];
  for (let m = 0; m < 60; m += safe) out.push(m);
  return out;
}

export function buildHourOptions(hour12: boolean): number[] {
  return hour12
    ? Array.from({ length: 12 }, (_, i) => i + 1)
    : Array.from({ length: 24 }, (_, i) => i);
}

/** 0–23 → display hour (1–12 or 0–23) + meridiem. */
export function toHour12Parts(hours24: number): {
  hour: number;
  meridiem: "AM" | "PM";
} {
  const meridiem: "AM" | "PM" = hours24 >= 12 ? "PM" : "AM";
  const hour = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return { hour, meridiem };
}

/** Display hour (1–12) + AM/PM → 0–23. 12 AM=0, 12 PM=12. */
export function fromHour12Parts(hour: number, meridiem: "AM" | "PM"): number {
  if (meridiem === "AM") return hour === 12 ? 0 : hour;
  return hour === 12 ? 12 : hour + 12;
}

export function snapTimeValue(
  value: ExitsTimeValue,
  minuteStep: number,
): ExitsTimeValue {
  return {
    hours: Math.min(23, Math.max(0, value.hours)),
    minutes: snapMinutes(value.minutes, minuteStep),
  };
}

/** Local wall-clock Date from date-only + time parts (no TZ rewrite). */
export function combineDateAndTime(
  date: Date | null,
  time: ExitsTimeValue | null,
): Date | null {
  if (!date || !time) return null;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.hours,
    time.minutes,
    0,
    0,
  );
}

export function splitDateTime(value: Date | null): {
  date: Date | null;
  time: ExitsTimeValue | null;
} {
  if (!value) return { date: null, time: null };
  return {
    date: startOfDay(value),
    time: { hours: value.getHours(), minutes: value.getMinutes() },
  };
}

export function formatDisplayDateTime(
  value: Date | null,
  hour12 = true,
  locale = "en-PH",
): string {
  if (!value) return "";
  const datePart = formatDisplayDate(value, locale);
  const timePart = formatTimeValue(
    { hours: value.getHours(), minutes: value.getMinutes() },
    hour12,
  );
  return `${datePart} · ${timePart}`;
}

/**
 * Selected date & time header (LOCKED).
 * Empty: Select date & time / Choose a date and time
 * Date only: Sat, 28 Nov / 2026 · Choose a time
 * Time only: Select a date / 5:30 PM
 * Complete: Sat, 28 Nov / 2026 · 5:30 PM
 */
export function formatSelectedDateTimeHeader(
  date: Date | null,
  time: ExitsTimeValue | null,
  hour12 = true,
  locale = "en-PH",
): {
  primary: string;
  secondary: string;
  empty: boolean;
  partial: boolean;
} {
  if (!date && !time) {
    return {
      primary: "Select date & time",
      secondary: "Choose a date and time",
      empty: true,
      partial: false,
    };
  }

  if (date && time) {
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
      date,
    );
    const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(date);
    return {
      primary: `${weekday}, ${date.getDate()} ${month}`,
      secondary: `${date.getFullYear()} · ${formatTimeValue(time, hour12)}`,
      empty: false,
      partial: false,
    };
  }

  if (date) {
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
      date,
    );
    const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(date);
    return {
      primary: `${weekday}, ${date.getDate()} ${month}`,
      secondary: `${date.getFullYear()} · Choose a time`,
      empty: false,
      partial: true,
    };
  }

  return {
    primary: "Select a date",
    secondary: formatTimeValue(time!, hour12),
    empty: false,
    partial: true,
  };
}

export function isDateTimeBefore(a: Date, b: Date): boolean {
  return a.getTime() < b.getTime();
}

export function isDateTimeAfter(a: Date, b: Date): boolean {
  return a.getTime() > b.getTime();
}

export function clampDateTime(
  value: Date,
  min?: Date | null,
  max?: Date | null,
): Date {
  let next = value;
  if (min && isDateTimeBefore(next, min)) next = new Date(min.getTime());
  if (max && isDateTimeAfter(next, max)) next = new Date(max.getTime());
  return next;
}

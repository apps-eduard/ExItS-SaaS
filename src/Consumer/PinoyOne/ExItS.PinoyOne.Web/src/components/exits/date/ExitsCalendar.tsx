import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  addMonths,
  buildMonthGrid,
  buildYearWindow,
  compareDays,
  isDayInRange,
  isMonthFullyDisabled,
  isSameDay,
  isYearFullyDisabled,
  MONTH_LABELS_SHORT,
  monthStart,
  startOfDay,
  YEAR_WINDOW_SIZE,
  type ExitsDateRange,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;

export type ExitsCalendarView = "day" | "month" | "year";

type Mode = "single" | "range";

type Props = {
  mode?: Mode;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  selected?: Date | null;
  range?: ExitsDateRange;
  onSelectDay?: (day: Date) => void;
  /**
   * Optional feedback when the user activates a muted/unavailable day.
   * When set, unavailable days stay non-selectable but remain activatable
   * (aria-disabled) for keyboard/touch feedback. Without a callback, days
   * stay natively `disabled` (current behavior).
   */
  onUnavailableDayAttempt?: (day: Date) => void;
  minDate?: Date | null;
  maxDate?: Date | null;
  disabledDates?: ReadonlyArray<Date> | ((day: Date) => boolean);
  /** Reset navigation view when the picker opens. */
  openKey?: string | number | boolean;
  className?: string;
  testId?: string;
};

function isDayDisabled(
  day: Date,
  minDate?: Date | null,
  maxDate?: Date | null,
  disabledDates?: ReadonlyArray<Date> | ((day: Date) => boolean),
): boolean {
  if (minDate && compareDays(day, minDate) < 0) return true;
  if (maxDate && compareDays(day, maxDate) > 0) return true;
  if (typeof disabledDates === "function") return disabledDates(day);
  if (Array.isArray(disabledDates)) {
    return disabledDates.some((d) => isSameDay(d, day));
  }
  return false;
}

export function ExitsCalendar({
  mode = "single",
  month: monthProp,
  onMonthChange,
  selected = null,
  range,
  onSelectDay,
  onUnavailableDayAttempt,
  minDate,
  maxDate,
  disabledDates,
  openKey,
  className,
  testId = "exits-calendar",
}: Props) {
  const allowUnavailableAttempt = typeof onUnavailableDayAttempt === "function";
  const [internalMonth, setInternalMonth] = useState(() =>
    monthStart(
      (monthProp ?? selected ?? range?.from ?? new Date()).getFullYear(),
      (monthProp ?? selected ?? range?.from ?? new Date()).getMonth(),
    ),
  );
  const [navView, setNavView] = useState<ExitsCalendarView>("day");
  const [yearWindowAnchor, setYearWindowAnchor] = useState(
    () => (monthProp ?? new Date()).getFullYear(),
  );
  const gridRef = useRef<HTMLDivElement>(null);

  const view = monthProp ?? internalMonth;
  const year = view.getFullYear();
  const month = view.getMonth();
  const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const yearWindow = useMemo(() => buildYearWindow(yearWindowAnchor), [yearWindowAnchor]);
  const today = startOfDay(new Date());

  useEffect(() => {
    setNavView("day");
    setYearWindowAnchor(year);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset only when picker opens
  }, [openKey]);

  const setMonth = (next: Date) => {
    const normalized = monthStart(next.getFullYear(), next.getMonth());
    if (onMonthChange) onMonthChange(normalized);
    else setInternalMonth(normalized);
  };

  const monthLabel = new Intl.DateTimeFormat("en-PH", { month: "long" }).format(
    new Date(year, month, 1),
  );
  const yearRangeLabel = `${yearWindow[0]}–${yearWindow[yearWindow.length - 1]}`;
  const liveLabel =
    navView === "day"
      ? `${monthLabel} ${year}`
      : navView === "month"
        ? `Choose month · ${year}`
        : `Choose year · ${yearRangeLabel}`;

  const prevAria =
    navView === "year"
      ? `Previous ${YEAR_WINDOW_SIZE} years`
      : navView === "month"
        ? "Previous year"
        : "Previous month";
  const nextAria =
    navView === "year"
      ? `Next ${YEAR_WINDOW_SIZE} years`
      : navView === "month"
        ? "Next year"
        : "Next month";

  const goPrev = () => {
    if (navView === "year") {
      setYearWindowAnchor((y) => y - YEAR_WINDOW_SIZE);
      return;
    }
    if (navView === "month") {
      setMonth(monthStart(year - 1, month));
      return;
    }
    setMonth(addMonths(view, -1));
  };

  const goNext = () => {
    if (navView === "year") {
      setYearWindowAnchor((y) => y + YEAR_WINDOW_SIZE);
      return;
    }
    if (navView === "month") {
      setMonth(monthStart(year + 1, month));
      return;
    }
    setMonth(addMonths(view, 1));
  };

  const backToCalendar = () => setNavView("day");

  const focusOffset = (delta: number) => {
    const root = gridRef.current;
    if (!root) return;
    const cells = Array.from(
      root.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
    );
    const index = cells.findIndex((el) => el === document.activeElement);
    if (index < 0) {
      cells[0]?.focus();
      return;
    }
    const next = cells[Math.min(cells.length - 1, Math.max(0, index + delta))];
    next?.focus();
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const cols = navView === "day" ? 7 : navView === "year" ? 4 : 3;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusOffset(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusOffset(-1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOffset(cols);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOffset(-cols);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusOffset(-999);
    } else if (event.key === "End") {
      event.preventDefault();
      focusOffset(999);
    }
  };

  return (
    <div
      className={cn("exits-calendar", className)}
      data-testid={testId}
      data-view={navView}
    >
      {navView !== "day" ? (
        <div className="exits-calendar__picker-toolbar">
          <p
            className="exits-calendar__picker-label"
            data-testid={`${testId}-picker-label`}
          >
            {navView === "month" ? "Choose month" : "Choose year"}
          </p>
          <button
            type="button"
            className="exits-calendar__back"
            data-testid={`${testId}-back`}
            onClick={backToCalendar}
          >
            Back to Calendar
          </button>
        </div>
      ) : null}

      <div className="exits-calendar__header">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          tone="neutral"
          shape="pill"
          className="exits-calendar__chevron"
          aria-label={prevAria}
          data-testid={`${testId}-prev`}
          onClick={goPrev}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>

        <div className="exits-calendar__nav-labels" aria-live="polite">
          {navView === "day" ? (
            <>
              <button
                type="button"
                className="exits-calendar__nav-btn"
                data-testid={`${testId}-month-label`}
                aria-label={`Select month, currently ${monthLabel}`}
                onClick={() => setNavView("month")}
              >
                <span>{monthLabel}</span>
                <ChevronDown className="size-3.5 opacity-70" aria-hidden />
              </button>
              <button
                type="button"
                className="exits-calendar__nav-btn"
                data-testid={`${testId}-year-label`}
                aria-label={`Select year, currently ${year}`}
                onClick={() => {
                  setYearWindowAnchor(year);
                  setNavView("year");
                }}
              >
                <span>{year}</span>
                <ChevronDown className="size-3.5 opacity-70" aria-hidden />
              </button>
            </>
          ) : (
            <span
              className="exits-calendar__title"
              data-testid={`${testId}-nav-title`}
            >
              {navView === "month" ? year : yearRangeLabel}
            </span>
          )}
        </div>

        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          tone="neutral"
          shape="pill"
          className="exits-calendar__chevron"
          aria-label={nextAria}
          data-testid={`${testId}-next`}
          onClick={goNext}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>

      {navView === "day" ? (
        <>
          <div className="exits-calendar__weekdays" aria-hidden>
            {WEEKDAYS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div
            ref={gridRef}
            className="exits-calendar__grid"
            role="grid"
            aria-label={liveLabel}
            data-testid={`${testId}-day-grid`}
            onKeyDown={onGridKeyDown}
          >
            {grid.map((day) => {
              const inMonth = day.getMonth() === month;
              const unavailable = isDayDisabled(day, minDate, maxDate, disabledDates);
              const isToday = isSameDay(day, today);
              const isRangeStart =
                mode === "range" && Boolean(range?.from && isSameDay(day, range.from));
              const isRangeEnd =
                mode === "range" && Boolean(range?.to && isSameDay(day, range.to));
              const isSelected =
                mode === "single"
                  ? isSameDay(day, selected)
                  : isRangeStart || isRangeEnd;
              const inRange =
                mode === "range" &&
                range?.from &&
                range?.to &&
                isDayInRange(day, range.from, range.to);
              const rangeComplete = Boolean(range?.from && range?.to);
              const softUnavailable = unavailable && allowUnavailableAttempt;

              return (
                <button
                  key={`${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`}
                  type="button"
                  role="gridcell"
                  disabled={unavailable && !allowUnavailableAttempt}
                  aria-disabled={softUnavailable || undefined}
                  aria-selected={isSelected || undefined}
                  aria-current={isToday ? "date" : undefined}
                  tabIndex={isSelected || (isToday && !selected) ? 0 : -1}
                  className={cn(
                    "exits-calendar__day",
                    !inMonth && "exits-calendar__day--outside",
                    isToday && "exits-calendar__day--today",
                    isSelected && "exits-calendar__day--selected",
                    inRange && "exits-calendar__day--in-range",
                    isRangeStart && rangeComplete && "exits-calendar__day--range-start",
                    isRangeEnd && rangeComplete && "exits-calendar__day--range-end",
                    isRangeStart &&
                      isRangeEnd &&
                      "exits-calendar__day--range-single",
                    softUnavailable && "exits-calendar__day--unavailable",
                  )}
                  onClick={() => {
                    const next = startOfDay(day);
                    if (unavailable) {
                      onUnavailableDayAttempt?.(next);
                      return;
                    }
                    onSelectDay?.(next);
                  }}
                >
                  <span className="exits-calendar__day-num">{day.getDate()}</span>
                  {isToday ? (
                    <span className="exits-calendar__day-dot" aria-hidden />
                  ) : null}
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      {navView === "month" ? (
        <div
          ref={gridRef}
          className="exits-calendar__picker-grid exits-calendar__picker-grid--month"
          role="listbox"
          aria-label={`Months in ${year}`}
          data-testid={`${testId}-month-grid`}
          onKeyDown={onGridKeyDown}
        >
          {MONTH_LABELS_SHORT.map((label, index) => {
            const disabled = isMonthFullyDisabled(year, index, minDate, maxDate);
            const current = index === month;
            return (
              <button
                key={label}
                type="button"
                role="option"
                aria-selected={current}
                disabled={disabled}
                tabIndex={current ? 0 : -1}
                className={cn(
                  "exits-calendar__picker-cell",
                  current && "is-current",
                )}
                onClick={() => {
                  if (disabled) return;
                  setMonth(monthStart(year, index));
                  setNavView("day");
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}

      {navView === "year" ? (
        <div
          ref={gridRef}
          className="exits-calendar__picker-grid exits-calendar__picker-grid--year"
          role="listbox"
          aria-label={`Years ${yearWindow[0]} to ${yearWindow[yearWindow.length - 1]}`}
          data-testid={`${testId}-year-grid`}
          onKeyDown={onGridKeyDown}
        >
          {yearWindow.map((y) => {
            const disabled = isYearFullyDisabled(y, minDate, maxDate);
            const current = y === year;
            return (
              <button
                key={y}
                type="button"
                role="option"
                aria-selected={current}
                disabled={disabled}
                tabIndex={current ? 0 : -1}
                className={cn(
                  "exits-calendar__picker-cell",
                  current && "is-current",
                )}
                onClick={() => {
                  if (disabled) return;
                  setMonth(monthStart(y, month));
                  setYearWindowAnchor(y);
                  setNavView("month");
                }}
              >
                {y}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, ChevronDown, Clock3, X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/sheet";
import { ExitsCalendar } from "@/components/exits/date/ExitsCalendar";
import { ExitsTimeLivePreview } from "@/components/exits/date/ExitsTimePicker";
import { ExitsTimeWheel } from "@/components/exits/date/ExitsTimeWheel";
import {
  clampDateTime,
  combineDateAndTime,
  EXITS_DEFAULT_MINUTE_STEP,
  formatDisplayDate,
  formatDisplayDateTime,
  formatTimeValue,
  getLocalNowDateTime,
  isDateTimeAfter,
  isDateTimeBefore,
  isSameDay,
  monthStart,
  snapTimeValue,
  splitDateTime,
  startOfDay,
  type ExitsTimeValue,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

type ControlSize = "sm" | "md" | "lg" | "default";
type PanelTab = "date" | "time";

type Props = {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  label?: string;
  placeholder?: string;
  hour12?: boolean;
  minuteStep?: number;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  disabledDates?: ReadonlyArray<Date> | ((day: Date) => boolean);
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  invalid?: boolean;
  size?: ControlSize;
  className?: string;
  testId?: string;
  surface?: "auto" | "popover" | "sheet";
};

function useIsNarrow(enabled: boolean) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [enabled]);
  return narrow;
}

function useIsDesktop(enabled: boolean) {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [enabled]);
  return desktop;
}

const DEFAULT_TIME: ExitsTimeValue = { hours: 9, minutes: 0 };

export function ExitsDateTimePicker({
  value,
  defaultValue = null,
  onChange,
  label,
  placeholder = "Select date & time",
  hour12 = true,
  minuteStep = EXITS_DEFAULT_MINUTE_STEP,
  minDateTime = null,
  maxDateTime = null,
  disabledDates,
  disabled = false,
  readOnly = false,
  clearable = true,
  invalid = false,
  size = "md",
  className,
  testId = "exits-datetime-picker",
  surface = "auto",
}: Props) {
  const [uncontrolled, setUncontrolled] = useState<Date | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>("date");
  const split = splitDateTime(selected);
  const [draftDate, setDraftDate] = useState<Date | null>(split.date);
  const [draftTime, setDraftTime] = useState<ExitsTimeValue>(
    split.time ? snapTimeValue(split.time, minuteStep) : DEFAULT_TIME,
  );
  const [month, setMonth] = useState(() =>
    monthStart(
      (split.date ?? new Date()).getFullYear(),
      (split.date ?? new Date()).getMonth(),
    ),
  );
  const [nowError, setNowError] = useState<string | null>(null);
  const narrow = useIsNarrow(surface === "auto");
  const desktop = useIsDesktop(true);
  const useSheet = surface === "sheet" || (surface === "auto" && narrow);
  const sideBySide = !useSheet && desktop;
  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";

  const minDate = useMemo(
    () => (minDateTime ? startOfDay(minDateTime) : null),
    [minDateTime],
  );
  const maxDate = useMemo(
    () => (maxDateTime ? startOfDay(maxDateTime) : null),
    [maxDateTime],
  );

  const isDayBlocked = (day: Date) => {
    if (minDate && day.getTime() < minDate.getTime()) return true;
    if (maxDate && day.getTime() > maxDate.getTime()) return true;
    if (!disabledDates) return false;
    if (typeof disabledDates === "function") return disabledDates(day);
    return disabledDates.some((d) => isSameDay(d, day));
  };

  const summary = useMemo(() => {
    const combined = combineDateAndTime(draftDate, draftTime);
    if (!combined) {
      if (draftDate) return `${formatDisplayDate(draftDate)} · —`;
      return "No date selected";
    }
    return formatDisplayDateTime(combined, hour12);
  }, [draftDate, draftTime, hour12]);

  const commit = (next: Date | null) => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const resetDraftFromCommitted = () => {
    const next = splitDateTime(selected);
    setDraftDate(next.date);
    setDraftTime(next.time ? snapTimeValue(next.time, minuteStep) : DEFAULT_TIME);
    const anchor = next.date ?? new Date();
    setMonth(monthStart(anchor.getFullYear(), anchor.getMonth()));
    setTab("date");
    setNowError(null);
  };

  const applyNow = () => {
    const candidate = getLocalNowDateTime(new Date(), minuteStep);
    const day = startOfDay(candidate);
    if (isDayBlocked(day)) {
      setNowError("Now is outside the allowed dates for this field.");
      return;
    }
    if (minDateTime && isDateTimeBefore(candidate, minDateTime)) {
      setNowError("Now is before the earliest allowed date and time.");
      return;
    }
    if (maxDateTime && isDateTimeAfter(candidate, maxDateTime)) {
      setNowError("Now is after the latest allowed date and time.");
      return;
    }
    const parts = splitDateTime(candidate);
    setDraftDate(parts.date);
    setDraftTime(parts.time ?? DEFAULT_TIME);
    if (parts.date) {
      setMonth(monthStart(parts.date.getFullYear(), parts.date.getMonth()));
    }
    setNowError(null);
    if (!sideBySide) setTab("time");
  };

  const openPicker = () => {
    if (disabled || readOnly) return;
    resetDraftFromCommitted();
    setOpen(true);
  };

  const dismiss = (next: boolean) => {
    if (!next) resetDraftFromCommitted();
    else resetDraftFromCommitted();
    setOpen(next);
  };

  const apply = () => {
    if (!draftDate) return;
    let combined = combineDateAndTime(draftDate, draftTime);
    if (!combined) return;
    combined = clampDateTime(combined, minDateTime, maxDateTime);
    commit(combined);
    setOpen(false);
  };

  const trigger = (
    <button
      type="button"
      data-slot="exits-date-trigger"
      data-size={triggerSize}
      data-testid={`${testId}-trigger`}
      disabled={disabled || readOnly}
      aria-invalid={invalid || undefined}
      aria-haspopup="dialog"
      aria-expanded={open}
      className={cn("exits-date-field__trigger", className)}
      onClick={openPicker}
    >
      <CalendarClock className="size-4 shrink-0 opacity-70" aria-hidden />
      <span
        className={cn(
          "exits-date-field__value",
          !selected && "is-placeholder",
        )}
      >
        {selected ? formatDisplayDateTime(selected, hour12) : placeholder}
      </span>
      {clearable && selected && !disabled && !readOnly ? (
        <span
          role="button"
          tabIndex={0}
          aria-label="Clear date and time"
          className="exits-date-field__clear"
          data-testid={`${testId}-clear`}
          onClick={(event) => {
            event.stopPropagation();
            commit(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              commit(null);
            }
          }}
        >
          <X className="size-3.5" aria-hidden />
        </span>
      ) : null}
      <ChevronDown className="size-4 shrink-0 opacity-55" aria-hidden />
    </button>
  );

  const tabs = !sideBySide ? (
    <div className="exits-datetime__tabs" role="tablist" aria-label="Date and time">
      <button
        type="button"
        role="tab"
        aria-selected={tab === "date"}
        data-testid={`${testId}-tab-date`}
        className={cn("exits-datetime__tab", tab === "date" && "is-active")}
        onClick={() => setTab("date")}
      >
        Date
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === "time"}
        data-testid={`${testId}-tab-time`}
        className={cn("exits-datetime__tab", tab === "time" && "is-active")}
        onClick={() => setTab("time")}
      >
        Time
      </button>
    </div>
  ) : null;

  const datePane = (
    <div
      className="exits-datetime__pane"
      hidden={!sideBySide && tab !== "date"}
      data-testid={`${testId}-date-pane`}
    >
      <ExitsCalendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        selected={draftDate}
        minDate={minDate}
        maxDate={maxDate}
        disabledDates={disabledDates}
        openKey={open}
        onSelectDay={(day) => {
          setDraftDate(day);
          if (!sideBySide) setTab("time");
        }}
        testId={`${testId}-calendar`}
      />
    </div>
  );

  const timeVisible = sideBySide || tab === "time";
  const timePane = (
    <div
      className="exits-datetime__pane exits-datetime__pane--time"
      hidden={!timeVisible}
      data-testid={`${testId}-time-pane`}
    >
      {timeVisible ? (
        <>
          <ExitsTimeWheel
            key={`time-wheel-${hour12 ? "12" : "24"}-${minuteStep}`}
            value={draftTime}
            onChange={setDraftTime}
            hour12={hour12}
            minuteStep={minuteStep}
            testId={`${testId}-wheel`}
          />
          <ExitsTimeLivePreview
            value={draftTime}
            hour12={hour12}
            testId={`${testId}-time-preview`}
          />
        </>
      ) : null}
    </div>
  );

  const footerSecondary = (
    <div className="exits-datetime__secondary-actions">
      {!sideBySide && tab === "time" ? (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          data-testid={`${testId}-back-date`}
          onClick={() => setTab("date")}
        >
          Back
        </Button>
      ) : null}
      <Button
        type="button"
        size="sm"
        variant="ghost"
        data-testid={`${testId}-cancel`}
        onClick={() => {
          resetDraftFromCommitted();
          setOpen(false);
        }}
      >
        Cancel
      </Button>
    </div>
  );

  const footerPrimary =
    !sideBySide && tab === "date" ? (
      <Button
        type="button"
        size="sm"
        className="exits-date-field__action--primary"
        data-testid={`${testId}-next-time`}
        disabled={!draftDate}
        onClick={() => setTab("time")}
      >
        Next: Select time
      </Button>
    ) : (
      <Button
        type="button"
        size="sm"
        className="exits-date-field__action--primary"
        data-testid={`${testId}-set`}
        disabled={!draftDate}
        onClick={apply}
      >
        Set date & time
      </Button>
    );

  const footer = (
    <div className="exits-datetime__footer">
      <p className="exits-datetime__summary" aria-live="polite" data-testid={`${testId}-summary`}>
        {summary}
        {!draftDate ? null : (
          <span className="sr-only">
            {formatTimeValue(draftTime, hour12)}
          </span>
        )}
      </p>
      {nowError ? (
        <p className="exits-datetime__now-error" role="alert" data-testid={`${testId}-now-error`}>
          {nowError}
        </p>
      ) : null}
      <div className="exits-date-field__actions exits-date-field__actions--sticky exits-datetime__actions exits-datetime__actions--tri">
        {footerSecondary}
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="exits-time-field__footer-now"
          data-testid={`${testId}-now`}
          onClick={applyNow}
        >
          <Clock3 className="size-3.5 opacity-80" aria-hidden />
          Now
        </Button>
        {footerPrimary}
      </div>
    </div>
  );

  const panel = (
    <div
      className={cn(
        "exits-date-field__panel exits-datetime__panel",
        sideBySide && "exits-datetime__panel--split",
      )}
    >
      {tabs}
      <div className={cn("exits-datetime__body", sideBySide && "is-split")}>
        {datePane}
        {timePane}
      </div>
      {footer}
    </div>
  );

  return (
    <div className="exits-date-field exits-datetime-field" data-testid={testId}>
      {label ? (
        <label className="exits-date-field__label exs-type-label">{label}</label>
      ) : null}
      {useSheet ? (
        <>
          {trigger}
          <Sheet open={open} onOpenChange={dismiss}>
            <SheetContent side="bottom" className="exits-date-field__sheet">
              <SheetHeader>
                <SheetTitle>{label ?? "Select date & time"}</SheetTitle>
              </SheetHeader>
              {panel}
            </SheetContent>
          </Sheet>
        </>
      ) : (
        <Popover open={open} onOpenChange={dismiss}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            align="start"
            collisionPadding={12}
            className={cn(
              "w-auto p-3",
              sideBySide
                ? "max-w-[min(100vw-1.5rem,40rem)]"
                : "max-w-[min(100vw-1.5rem,23.75rem)]",
            )}
          >
            {panel}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarClock, CalendarDays, Clock3, X } from "lucide-react";
import "@/components/exits/date/exits-date-field.css";
import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/shadcn/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/shadcn/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { ExitsCalendar } from "@/components/exits/date/ExitsCalendar";
import { ExitsPickerCloseButton } from "@/components/exits/date/ExitsPickerCloseButton";
import { ExitsTimeWheel } from "@/components/exits/date/ExitsTimeWheel";
import {
  clampDateTime,
  combineDateAndTime,
  EXITS_DEFAULT_MINUTE_STEP,
  formatDisplayDateTime,
  formatSelectedDateTimeHeader,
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
import { exitsSpring, exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import {
  usePickerOverlayNesting,
  type PickerNestedOverlayMode,
} from "@/components/exits/exits-overlay-nesting";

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
  /**
   * Surface mode:
   * - `auto` — Floating Bottom Sheet ≤767px, 360px popover ≥768px
   * - `floating` / `sheet` / `dialog` / `popover` — forced
   */
  surface?: "auto" | "popover" | "sheet" | "dialog" | "floating";
  /** Nested overlay stacking. Default `auto` detects Form Sheet / Modal hosts. */
  nestedInOverlay?: PickerNestedOverlayMode;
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

const DEFAULT_TIME: ExitsTimeValue = { hours: 9, minutes: 0 };

function sameDateTime(a: Date | null, b: Date | null) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.getTime() === b.getTime();
}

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
  nestedInOverlay = "auto",
}: Props) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const nesting = usePickerOverlayNesting(nestedInOverlay);
  const [uncontrolled, setUncontrolled] = useState<Date | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<PanelTab>("date");
  const split = splitDateTime(selected);
  const [draftDate, setDraftDate] = useState<Date | null>(split.date);
  const [draftTime, setDraftTime] = useState<ExitsTimeValue | null>(
    split.time ? snapTimeValue(split.time, minuteStep) : null,
  );
  const [month, setMonth] = useState(() =>
    monthStart(
      (split.date ?? new Date()).getFullYear(),
      (split.date ?? new Date()).getMonth(),
    ),
  );
  const [nowError, setNowError] = useState<string | null>(null);
  /** Ignore wheel settle while empty time draft mounts. */
  const wheelArmedRef = useRef(false);
  const narrow = useIsNarrow(surface === "auto");
  const useFloating =
    surface === "floating" || (surface === "auto" && narrow);
  const useStandardSheet = surface === "sheet";
  const useSheet = useFloating || useStandardSheet;
  const useDialog = surface === "dialog";
  const density = useSheet || narrow ? "mobile" : "desktop";
  const sheetAppearance = useFloating ? "floating" : "standard";
  const compactConfirm = density === "mobile";
  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";

  const minDate = minDateTime ? startOfDay(minDateTime) : null;
  const maxDate = maxDateTime ? startOfDay(maxDateTime) : null;

  const isDayBlocked = (day: Date) => {
    if (minDate && day.getTime() < minDate.getTime()) return true;
    if (maxDate && day.getTime() > maxDate.getTime()) return true;
    if (!disabledDates) return false;
    if (typeof disabledDates === "function") return disabledDates(day);
    return disabledDates.some((d) => isSameDay(d, day));
  };

  const header = formatSelectedDateTimeHeader(draftDate, draftTime, hour12);
  const wheelValue = draftTime ?? DEFAULT_TIME;
  const draftCombined = combineDateAndTime(draftDate, draftTime);
  const clearDisabled =
    !clearable || (!draftDate && !draftTime && !selected);
  const setDisabled =
    !draftDate ||
    !draftTime ||
    sameDateTime(draftCombined, selected);

  useEffect(() => {
    if (!open) {
      wheelArmedRef.current = false;
      return;
    }
    wheelArmedRef.current = false;
    const timer = window.setTimeout(() => {
      wheelArmedRef.current = true;
    }, 220);
    return () => window.clearTimeout(timer);
  }, [open, tab]);

  const commit = (next: Date | null) => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const resetDraftFromCommitted = () => {
    const next = splitDateTime(selected);
    setDraftDate(next.date);
    setDraftTime(next.time ? snapTimeValue(next.time, minuteStep) : null);
    const anchor = next.date ?? new Date();
    setMonth(monthStart(anchor.getFullYear(), anchor.getMonth()));
    setTab("date");
    setNowError(null);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      resetDraftFromCommitted();
      setOpen(false);
      return;
    }
    if (disabled || readOnly) return;
    resetDraftFromCommitted();
    setOpen(true);
  };

  const openPicker = () => {
    if (disabled || readOnly) return;
    resetDraftFromCommitted();
    setOpen(true);
  };

  const onWheelChange = (next: ExitsTimeValue) => {
    if (!wheelArmedRef.current && draftTime === null) return;
    setDraftTime(snapTimeValue(next, minuteStep));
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
    setDraftTime(parts.time ? snapTimeValue(parts.time, minuteStep) : DEFAULT_TIME);
    if (parts.date) {
      setMonth(monthStart(parts.date.getFullYear(), parts.date.getMonth()));
    }
    setNowError(null);
  };

  const clearDraft = () => {
    if (clearDisabled) return;
    setDraftDate(null);
    setDraftTime(null);
    setNowError(null);
  };

  const apply = () => {
    if (!draftDate || !draftTime) return;
    let combined = combineDateAndTime(draftDate, draftTime);
    if (!combined) return;
    combined = clampDateTime(combined, minDateTime, maxDateTime);
    if (isDayBlocked(startOfDay(combined))) return;
    commit(combined);
    setOpen(false);
  };

  const trigger = (
    <button
      type="button"
      data-slot="exits-date-trigger"
      data-exits-field-trigger=""
      data-size={triggerSize}
      data-testid={`${testId}-trigger`}
      disabled={disabled}
      aria-readonly={readOnly || undefined}
      aria-invalid={invalid || undefined}
      aria-haspopup="dialog"
      aria-expanded={open}
      className={cn("exits-date-field__trigger", className)}
      onClick={openPicker}
    >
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
      <CalendarClock className="size-4 shrink-0 opacity-70" aria-hidden />
    </button>
  );

  const dismissClose = (
    <ExitsPickerCloseButton
      className="exits-picker-close--surface"
      testId={`${testId}-close`}
      onClick={() => handleOpenChange(false)}
    />
  );

  const selectedHeader = (
    <div
      className={cn(
        "exits-date-field__selected-header exits-datetime__selected-header",
        header.empty && "is-empty",
        header.partial && "is-partial",
      )}
      data-testid={`${testId}-selected-header`}
      data-empty={header.empty ? "true" : "false"}
      data-partial={header.partial ? "true" : "false"}
    >
      <div className="exits-date-field__selected-header-main">
        <p className="exits-date-field__selected-caption">Selected date & time</p>
        <div className="exits-date-field__selected-copy">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${header.primary}|${header.secondary}`}
              className="exits-date-field__selected-copy-inner"
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={reduceMotion ? exitsTween.fast : exitsSpring.soft}
            >
              <p
                className="exits-date-field__selected-primary"
                aria-live="polite"
                data-testid={`${testId}-selected-primary`}
              >
                {header.primary}
              </p>
              <p
                className="exits-date-field__selected-secondary"
                data-testid={`${testId}-selected-secondary`}
              >
                {header.secondary}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  const tabs = (
    <Tabs
      value={tab}
      onValueChange={(next) => setTab(next as PanelTab)}
      className="exits-datetime__tabs-root"
    >
      <TabsList
        appearance="filled-pill"
        className="exits-datetime__tabs"
        aria-label="Date and time"
        data-testid={`${testId}-tabs`}
      >
        <TabsTrigger
          value="date"
          data-testid={`${testId}-tab-date`}
          className="exits-datetime__tab"
        >
          <CalendarDays className="size-3.5" aria-hidden />
          Date
        </TabsTrigger>
        <TabsTrigger
          value="time"
          data-testid={`${testId}-tab-time`}
          className="exits-datetime__tab"
        >
          <Clock3 className="size-3.5" aria-hidden />
          Time
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );

  const datePane = (
    <div
      className="exits-datetime__pane exits-datetime__pane--date"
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
          setNowError(null);
        }}
        testId={`${testId}-calendar`}
      />
    </div>
  );

  const timePane = (
    <div
      className="exits-datetime__pane exits-datetime__pane--time"
      data-testid={`${testId}-time-pane`}
    >
      <ExitsTimeWheel
        key={`time-wheel-${hour12 ? "12" : "24"}-${minuteStep}`}
        value={wheelValue}
        onChange={onWheelChange}
        hour12={hour12}
        minuteStep={minuteStep}
        testId={`${testId}-wheel`}
      />
    </div>
  );

  const footer = (
    <div
      className="exits-date-field__footer exits-datetime__footer"
      data-testid={`${testId}-footer`}
    >
      <Button
        type="button"
        size="md"
        shape="auto"
        variant="outline"
        tone="neutral"
        className="exits-date-field__footer-btn"
        data-testid={`${testId}-footer-clear`}
        disabled={clearDisabled}
        onClick={clearDraft}
      >
        Clear
      </Button>
      <Button
        type="button"
        size="md"
        shape="auto"
        variant="soft"
        tone="primary"
        className="exits-date-field__footer-btn"
        data-testid={`${testId}-now`}
        onClick={applyNow}
      >
        Now
      </Button>
      <Button
        type="button"
        size="md"
        shape="auto"
        variant="solid"
        tone="primary"
        className="exits-date-field__footer-btn"
        data-testid={`${testId}-set`}
        disabled={setDisabled}
        onClick={apply}
      >
        {compactConfirm ? "Set" : "Set date & time"}
      </Button>
    </div>
  );

  const panel = (
    <div
      className="exits-date-field__panel exits-datetime__panel"
      data-density={density}
      data-tab={tab}
    >
      {useSheet ? null : dismissClose}
      {selectedHeader}
      <div className="exits-date-field__separator" role="separator" />
      {tabs}
      <div className="exits-datetime__body" data-tab={tab}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            className="exits-datetime__body-inner"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={reduceMotion ? exitsTween.fast : exitsTween.normal}
          >
            {tab === "date" ? datePane : timePane}
          </motion.div>
        </AnimatePresence>
      </div>
      {nowError ? (
        <p
          className="exits-datetime__now-error"
          role="alert"
          data-testid={`${testId}-now-error`}
        >
          {nowError}
        </p>
      ) : null}
      <div className="exits-date-field__separator" role="separator" />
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
          <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetContent
              side="bottom"
              appearance={sheetAppearance}
              showCloseButton={false}
              aria-labelledby={titleId}
              overlayClassName={cn("backdrop-blur-none", nesting.backdropClass)}
              {...nesting.surfaceProps}
              className={cn(
                "exits-date-field__sheet exits-datetime__sheet gap-0",
                nesting.contentClass,
                useFloating
                  ? "exits-date-field__sheet--floating max-h-[min(88dvh,42rem)]"
                  : "exits-date-field__sheet--premium",
              )}
            >
              <div className="exits-date-field__handle" aria-hidden>
                <span className="exits-date-field__handle-bar" />
              </div>
              {dismissClose}
              <SheetTitle id={titleId} className="sr-only">
                {label ?? "Select date & time"}
              </SheetTitle>
              {panel}
            </SheetContent>
          </Sheet>
        </>
      ) : useDialog ? (
        <>
          {trigger}
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
              showCloseButton={false}
              aria-labelledby={titleId}
              overlayClassName={nesting.backdropClass}
              {...nesting.surfaceProps}
              className={cn(
                "exits-date-field__dialog exits-datetime__dialog w-[360px] max-w-[min(100vw-1.5rem,360px)] gap-0 p-0 sm:max-w-[360px]",
                nesting.contentClass,
              )}
            >
              <DialogTitle id={titleId} className="sr-only">
                {label ?? "Select date & time"}
              </DialogTitle>
              {panel}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            align="start"
            collisionPadding={12}
            {...nesting.surfaceProps}
            className={cn(
              "exits-date-field__popover exits-datetime__popover w-[360px] max-w-[min(100vw-1.5rem,360px)] p-0 overflow-hidden",
              nesting.contentClass,
            )}
          >
            {panel}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

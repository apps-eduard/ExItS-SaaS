import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, X } from "lucide-react";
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
import { ExitsCalendar } from "@/components/exits/date/ExitsCalendar";
import { ExitsPickerCloseButton } from "@/components/exits/date/ExitsPickerCloseButton";
import {
  clampToMinMax,
  formatDisplayDate,
  formatSelectedDateHeader,
  isSameDay,
  monthStart,
  startOfDay,
} from "@/components/exits/date/exits-date-utils";
import { exitsSpring, exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import {
  usePickerOverlayNesting,
  type PickerNestedOverlayMode,
} from "@/components/exits/exits-overlay-nesting";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props = {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  label?: string;
  placeholder?: string;
  minDate?: Date | null;
  maxDate?: Date | null;
  disabledDates?: ReadonlyArray<Date> | ((day: Date) => boolean);
  /**
   * Optional feedback when the user activates an unavailable day (calendar cell
   * or Today). Selection is not applied; the picker stays open.
   */
  onUnavailableDateAttempt?: (day: Date) => void;
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  invalid?: boolean;
  size?: ControlSize;
  className?: string;
  testId?: string;
  /**
   * Surface mode:
   * - `auto` — Floating Bottom Sheet ≤767px, popover ≥768px
   * - `floating` / `sheet` / `dialog` / `popover` — forced
   */
  surface?: "auto" | "popover" | "sheet" | "dialog" | "floating";
  /**
   * Nested overlay stacking. Default `auto` detects Form Sheet / Modal hosts.
   * Prefer leaving this unset — pages must not hand-configure z-index.
   */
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

function isDisabledDay(
  day: Date,
  minDate?: Date | null,
  maxDate?: Date | null,
  disabledDates?: ReadonlyArray<Date> | ((day: Date) => boolean),
): boolean {
  if (!clampToMinMax(day, minDate, maxDate)) return true;
  if (typeof disabledDates === "function") return disabledDates(day);
  if (Array.isArray(disabledDates)) {
    return disabledDates.some((d) => isSameDay(d, day));
  }
  return false;
}

export function ExitsDatePicker({
  value,
  defaultValue = null,
  onChange,
  label,
  placeholder = "Select date",
  minDate,
  maxDate,
  disabledDates,
  onUnavailableDateAttempt,
  disabled = false,
  readOnly = false,
  clearable = true,
  invalid = false,
  size = "md",
  className,
  testId = "exits-date-picker",
  surface = "auto",
  nestedInOverlay = "auto",
}: Props) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const nesting = usePickerOverlayNesting(nestedInOverlay);
  const [uncontrolled, setUncontrolled] = useState<Date | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date | null>(selected);
  const [month, setMonth] = useState(() =>
    monthStart(
      (selected ?? new Date()).getFullYear(),
      (selected ?? new Date()).getMonth(),
    ),
  );
  const narrow = useIsNarrow(surface === "auto");
  const useFloating =
    surface === "floating" || (surface === "auto" && narrow);
  const useStandardSheet = surface === "sheet";
  const useSheet = useFloating || useStandardSheet;
  const useDialog = surface === "dialog";
  const density = useSheet || narrow ? "mobile" : "desktop";
  const sheetAppearance = useFloating ? "floating" : "standard";
  const nestedBackdropClass = nesting.backdropClass;
  const nestedContentClass = nesting.contentClass;

  const setValue = (next: Date | null) => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const syncDraftFromCommitted = (anchor = selected) => {
    setDraft(anchor);
    const focus = anchor ?? new Date();
    setMonth(monthStart(focus.getFullYear(), focus.getMonth()));
  };

  const openPicker = () => {
    if (disabled || readOnly) return;
    syncDraftFromCommitted();
    setOpen(true);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setDraft(selected);
      setOpen(false);
      return;
    }
    openPicker();
  };

  const today = startOfDay(new Date());
  const todayDisabled = isDisabledDay(today, minDate, maxDate, disabledDates);
  const header = formatSelectedDateHeader(draft);
  const draftInvalid =
    Boolean(draft) && isDisabledDay(draft!, minDate, maxDate, disabledDates);
  const draftUnchanged =
    Boolean(draft) && Boolean(selected) && isSameDay(draft!, selected!);
  const canConfirmClear = clearable && draft === null && selected !== null;
  const setDisabled = draft
    ? draftInvalid || draftUnchanged
    : !canConfirmClear;
  const clearDisabled = !clearable || (!draft && !selected);

  const commitDraft = () => {
    if (draft) {
      if (draftInvalid) return;
      setValue(draft);
      setOpen(false);
      return;
    }
    if (!canConfirmClear) return;
    setValue(null);
    setOpen(false);
  };

  const clearDraft = () => {
    if (clearDisabled) return;
    setDraft(null);
  };

  const pickToday = () => {
    if (todayDisabled) {
      onUnavailableDateAttempt?.(today);
      return;
    }
    setDraft(today);
    setMonth(monthStart(today.getFullYear(), today.getMonth()));
  };
  const todayAttemptable = todayDisabled && typeof onUnavailableDateAttempt === "function";

  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";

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
      <span className={cn("exits-date-field__value", !selected && "is-placeholder")}>
        {selected ? formatDisplayDate(selected) : placeholder}
      </span>
      {clearable && selected && !disabled && !readOnly ? (
        <span
          role="button"
          tabIndex={0}
          aria-label="Clear date"
          className="exits-date-field__clear"
          onClick={(event) => {
            event.stopPropagation();
            setValue(null);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              setValue(null);
              setDraft(null);
            }
          }}
        >
          <X className="size-3.5" aria-hidden />
        </span>
      ) : null}
      <CalendarDays className="size-4 shrink-0 opacity-70" aria-hidden />
    </button>
  );

  const selectedHeader = (
    <div
      className={cn(
        "exits-date-field__selected-header",
        header.empty && "is-empty",
      )}
      data-testid={`${testId}-selected-header`}
      data-empty={header.empty ? "true" : "false"}
    >
      <div className="exits-date-field__selected-header-main">
        <p className="exits-date-field__selected-caption">Selected date</p>
        <div className="exits-date-field__selected-copy">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={header.empty ? "empty" : header.primary}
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

  const dismissClose = (
    <ExitsPickerCloseButton
      className="exits-picker-close--surface"
      testId={`${testId}-close`}
      onClick={() => handleOpenChange(false)}
    />
  );

  const footer = (
    <div
      className="exits-date-field__footer"
      data-testid={`${testId}-footer`}
    >
      <Button
        type="button"
        size="md"
        shape="auto"
        variant="outline"
        tone="neutral"
        className="exits-date-field__footer-btn"
        data-testid={`${testId}-clear`}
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
        data-testid={`${testId}-today`}
        disabled={todayDisabled && !todayAttemptable}
        aria-disabled={todayDisabled || undefined}
        onClick={pickToday}
      >
        Today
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
        onClick={commitDraft}
      >
        Set date
      </Button>
    </div>
  );

  const panel = (
    <div
      className="exits-date-field__panel exits-date-field__panel--date"
      data-density={density}
    >
      {/* Sheet Close lives on SheetContent (handle row); popover/dialog Close lives here */}
      {useSheet ? null : dismissClose}
      {selectedHeader}
      <div className="exits-date-field__separator" role="separator" />
      <ExitsCalendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        selected={draft}
        minDate={minDate}
        maxDate={maxDate}
        disabledDates={disabledDates}
        openKey={open}
        onSelectDay={(day) => {
          setDraft(day);
        }}
        onUnavailableDayAttempt={onUnavailableDateAttempt}
        testId={`${testId}-calendar`}
      />
      <div className="exits-date-field__separator" role="separator" />
      {footer}
    </div>
  );

  return (
    <div className="exits-date-field" data-testid={testId}>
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
              overlayClassName={cn("backdrop-blur-none", nestedBackdropClass)}
              {...nesting.surfaceProps}
              className={cn(
                "exits-date-field__sheet gap-0",
                nestedContentClass,
                useFloating
                  ? "exits-date-field__sheet--floating max-h-[min(88dvh,40rem)]"
                  : "exits-date-field__sheet--premium",
              )}
            >
              <div className="exits-date-field__handle" aria-hidden>
                <span className="exits-date-field__handle-bar" />
              </div>
              {dismissClose}
              <SheetTitle id={titleId} className="sr-only">
                {label ?? "Select date"}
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
              overlayClassName={nestedBackdropClass}
              {...nesting.surfaceProps}
              className={cn(
                "exits-date-field__dialog w-[336px] max-w-[min(100vw-1.5rem,336px)] gap-0 p-0 sm:max-w-[336px]",
                nestedContentClass,
              )}
            >
              <DialogTitle id={titleId} className="sr-only">
                {label ?? "Select date"}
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
              "exits-date-field__popover w-[336px] max-w-[min(100vw-1.5rem,336px)] p-0 overflow-hidden",
              nestedContentClass,
            )}
          >
            {panel}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

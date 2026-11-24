import { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";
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
import {
  clampToMinMax,
  formatDisplayDate,
  isSameDay,
  monthStart,
  startOfDay,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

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
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  invalid?: boolean;
  size?: ControlSize;
  className?: string;
  testId?: string;
  /** Force surface: auto uses matchMedia max-width 767px → sheet */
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
  disabled = false,
  readOnly = false,
  clearable = true,
  invalid = false,
  size = "md",
  className,
  testId = "exits-date-picker",
  surface = "auto",
}: Props) {
  const [uncontrolled, setUncontrolled] = useState<Date | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() =>
    monthStart(
      (selected ?? new Date()).getFullYear(),
      (selected ?? new Date()).getMonth(),
    ),
  );
  const narrow = useIsNarrow(surface === "auto");
  const useSheet = surface === "sheet" || (surface === "auto" && narrow);

  const setValue = (next: Date | null) => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const openPicker = () => {
    if (disabled || readOnly) return;
    const anchor = selected ?? new Date();
    setMonth(monthStart(anchor.getFullYear(), anchor.getMonth()));
    setOpen(true);
  };

  const today = startOfDay(new Date());
  const todayDisabled = isDisabledDay(today, minDate, maxDate, disabledDates);

  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";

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
      <CalendarDays className="size-4 shrink-0 opacity-70" aria-hidden />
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
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              setValue(null);
            }
          }}
        >
          <X className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </button>
  );

  const panel = (
    <div className="exits-date-field__panel">
      <ExitsCalendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        selected={selected}
        minDate={minDate}
        maxDate={maxDate}
        disabledDates={disabledDates}
        openKey={open}
        onSelectDay={(day) => {
          setValue(day);
          setOpen(false);
        }}
        testId={`${testId}-calendar`}
      />
      <div className="exits-date-field__actions exits-date-field__actions--sticky">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="exits-date-field__action--primary"
          data-testid={`${testId}-today`}
          disabled={todayDisabled}
          onClick={() => {
            if (todayDisabled) return;
            setMonth(monthStart(today.getFullYear(), today.getMonth()));
            setValue(today);
            setOpen(false);
          }}
        >
          Today
        </Button>
        {clearable ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            data-testid={`${testId}-clear`}
            onClick={() => {
              setValue(null);
              setOpen(false);
            }}
          >
            Clear
          </Button>
        ) : null}
      </div>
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
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent side="bottom" className="exits-date-field__sheet">
              <SheetHeader>
                <SheetTitle>{label ?? "Select date"}</SheetTitle>
              </SheetHeader>
              {panel}
            </SheetContent>
          </Sheet>
        </>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            align="start"
            collisionPadding={12}
            className="w-auto max-w-[min(100vw-1.5rem,20rem)] p-3"
          >
            {panel}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

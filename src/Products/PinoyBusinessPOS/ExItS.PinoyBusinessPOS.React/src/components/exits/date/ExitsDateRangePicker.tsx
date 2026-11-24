import { useEffect, useMemo, useState } from "react";
import { CalendarRange, X } from "lucide-react";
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
  compareDays,
  formatDisplayRange,
  formatDraftRangePreview,
  matchRangePreset,
  monthStart,
  resolveRangePreset,
  type ExitsDateRange,
  type ExitsRangePresetId,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

type ControlSize = "sm" | "md" | "lg" | "default";

type PresetCell =
  | {
      kind: "preset";
      id: ExitsRangePresetId;
      label: string;
      ariaLabel?: string;
    }
  | { kind: "custom"; label: string; ariaLabel?: string }
  | { kind: "clear"; label: string; ariaLabel?: string };

/** Fixed 3×2 quick-preset grid (row-major). */
const PRESET_GRID: readonly PresetCell[] = [
  { kind: "preset", id: "this-week", label: "This week" },
  { kind: "preset", id: "this-month", label: "This month" },
  {
    kind: "preset",
    id: "previous-month",
    label: "Prev. month",
    ariaLabel: "Previous month",
  },
  { kind: "preset", id: "last-3-months", label: "Last 3 months" },
  { kind: "custom", label: "Custom", ariaLabel: "Custom date range" },
  { kind: "clear", label: "Clear", ariaLabel: "Clear draft range" },
] as const;

type Props = {
  value?: ExitsDateRange;
  defaultValue?: ExitsDateRange;
  onChange?: (value: ExitsDateRange) => void;
  label?: string;
  placeholder?: string;
  minDate?: Date | null;
  maxDate?: Date | null;
  disabledDates?: ReadonlyArray<Date> | ((day: Date) => boolean);
  disabled?: boolean;
  readOnly?: boolean;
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

const EMPTY: ExitsDateRange = { from: null, to: null };

export function ExitsDateRangePicker({
  value,
  defaultValue = EMPTY,
  onChange,
  label,
  placeholder = "Select date range",
  minDate,
  maxDate,
  disabledDates,
  disabled = false,
  readOnly = false,
  invalid = false,
  size = "md",
  className,
  testId = "exits-date-range-picker",
  surface = "auto",
}: Props) {
  const [uncontrolled, setUncontrolled] = useState<ExitsDateRange>(defaultValue);
  const range = value ?? uncontrolled;
  const [draft, setDraft] = useState<ExitsDateRange>(range);
  const [preferCustom, setPreferCustom] = useState(false);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() =>
    monthStart(
      (range.from ?? new Date()).getFullYear(),
      (range.from ?? new Date()).getMonth(),
    ),
  );
  const narrow = useIsNarrow(surface === "auto");
  const useSheet = surface === "sheet" || (surface === "auto" && narrow);
  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";

  const matchedPreset = useMemo(() => matchRangePreset(draft), [draft]);
  const activePreset: ExitsRangePresetId | "custom" | null = preferCustom
    ? "custom"
    : matchedPreset;

  const draftPreview = formatDraftRangePreview(draft);
  const canApply =
    (!draft.from && !draft.to) || Boolean(draft.from && draft.to);

  const commit = (next: ExitsDateRange) => {
    if (value === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const resetDraftFromCommitted = () => {
    setDraft(range);
    setPreferCustom(false);
    const anchor = range.from ?? new Date();
    setMonth(monthStart(anchor.getFullYear(), anchor.getMonth()));
  };

  const onSelectDay = (day: Date) => {
    setPreferCustom(true);
    if (!draft.from || (draft.from && draft.to)) {
      setDraft({ from: day, to: null });
      return;
    }
    if (compareDays(day, draft.from) < 0) {
      setDraft({ from: day, to: draft.from });
    } else {
      setDraft({ from: draft.from, to: day });
    }
  };

  const applyPreset = (id: ExitsRangePresetId) => {
    setPreferCustom(false);
    const next = resolveRangePreset(id);
    setDraft(next);
    if (next.from) {
      setMonth(monthStart(next.from.getFullYear(), next.from.getMonth()));
    }
  };

  const dismiss = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetDraftFromCommitted();
    } else {
      resetDraftFromCommitted();
    }
    setOpen(nextOpen);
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
      onClick={() => {
        if (!disabled && !readOnly) {
          resetDraftFromCommitted();
          setOpen(true);
        }
      }}
    >
      <CalendarRange className="size-4 shrink-0 opacity-70" aria-hidden />
      <span
        className={cn(
          "exits-date-field__value",
          !range.from && !range.to && "is-placeholder",
        )}
      >
        {range.from || range.to ? formatDisplayRange(range) : placeholder}
      </span>
      {(range.from || range.to) && !disabled && !readOnly ? (
        <span
          role="button"
          tabIndex={0}
          aria-label="Clear date range"
          className="exits-date-field__clear"
          onClick={(event) => {
            event.stopPropagation();
            commit(EMPTY);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              commit(EMPTY);
            }
          }}
        >
          <X className="size-3.5" aria-hidden />
        </span>
      ) : null}
    </button>
  );

  const panel = (
    <div className="exits-date-field__panel exits-date-field__panel--range">
      <div
        className="exits-date-range__presets"
        role="group"
        aria-label="Range presets"
        data-testid={`${testId}-presets`}
      >
        {PRESET_GRID.map((cell) => {
          if (cell.kind === "preset") {
            const selected = activePreset === cell.id;
            return (
              <Button
                key={cell.id}
                type="button"
                size="sm"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                aria-label={cell.ariaLabel ?? cell.label}
                data-testid={`${testId}-preset-${cell.id}`}
                className={cn(
                  "exits-date-range__preset-btn",
                  selected && "is-selected",
                )}
                onClick={() => applyPreset(cell.id)}
              >
                {cell.label}
              </Button>
            );
          }
          if (cell.kind === "custom") {
            const selected = activePreset === "custom";
            return (
              <Button
                key="custom"
                type="button"
                size="sm"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                aria-label={cell.ariaLabel ?? cell.label}
                data-testid={`${testId}-preset-custom`}
                className={cn(
                  "exits-date-range__preset-btn",
                  selected && "is-selected",
                )}
                onClick={() => setPreferCustom(true)}
              >
                {cell.label}
              </Button>
            );
          }
          return (
            <Button
              key="clear"
              type="button"
              size="sm"
              variant="outline"
              aria-label={cell.ariaLabel ?? cell.label}
              data-testid={`${testId}-preset-clear`}
              className="exits-date-range__preset-btn"
              onClick={() => {
                setPreferCustom(false);
                setDraft(EMPTY);
              }}
            >
              {cell.label}
            </Button>
          );
        })}
      </div>
      <ExitsCalendar
        mode="range"
        month={month}
        onMonthChange={setMonth}
        range={draft}
        minDate={minDate}
        maxDate={maxDate}
        disabledDates={disabledDates}
        openKey={open}
        onSelectDay={onSelectDay}
        testId={`${testId}-calendar`}
      />
      <div
        className="exits-date-field__actions exits-date-field__actions--sticky exits-date-field__actions--range"
        data-testid={`${testId}-footer`}
      >
        <p
          className="exits-date-range__preview"
          aria-live="polite"
          data-testid={`${testId}-preview`}
        >
          {draftPreview}
        </p>
        <div className="exits-date-range__footer-actions">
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
          <Button
            type="button"
            size="sm"
            className="exits-date-field__action--primary"
            data-testid={`${testId}-apply`}
            disabled={!canApply}
            onClick={() => {
              if (!canApply) return;
              commit(draft);
              setOpen(false);
            }}
          >
            Apply
          </Button>
        </div>
      </div>
      <p className="exits-date-range__note exs-type-caption">
        DEV sample only — does not call financial APIs.
      </p>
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
          <Sheet open={open} onOpenChange={dismiss}>
            <SheetContent side="bottom" className="exits-date-field__sheet">
              <SheetHeader>
                <SheetTitle>{label ?? "Select date range"}</SheetTitle>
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
            className="w-auto max-w-[min(100vw-1.5rem,24rem)] p-3"
          >
            {panel}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}

import { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarRange, X } from "lucide-react";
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
  compareDays,
  formatDisplayRange,
  formatSelectedRangeHeader,
  matchRangePreset,
  monthStart,
  resolveRangePreset,
  type ExitsDateRange,
  type ExitsRangePresetId,
} from "@/components/exits/date/exits-date-utils";
import { exitsSpring, exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import {
  usePickerOverlayNesting,
  type PickerNestedOverlayMode,
} from "@/components/exits/exits-overlay-nesting";

type ControlSize = "sm" | "md" | "lg" | "default";

type PresetCell =
  | {
      kind: "preset";
      id: ExitsRangePresetId;
      label: string;
      ariaLabel?: string;
    }
  | { kind: "custom"; label: string; ariaLabel?: string };

/** Fixed 3×2 quick-preset grid (row-major). */
const PRESET_GRID: readonly PresetCell[] = [
  { kind: "preset", id: "this-week", label: "This week" },
  { kind: "preset", id: "this-month", label: "This month" },
  {
    kind: "preset",
    id: "previous-month",
    label: "Last month",
    ariaLabel: "Last month",
  },
  { kind: "preset", id: "last-3-months", label: "Last 3 months" },
  { kind: "preset", id: "last-6-months", label: "Last 6 months" },
  { kind: "custom", label: "Custom", ariaLabel: "Custom date range" },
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
  nestedInOverlay = "auto",
}: Props) {
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const nesting = usePickerOverlayNesting(nestedInOverlay);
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
  const useFloating =
    surface === "floating" || (surface === "auto" && narrow);
  const useStandardSheet = surface === "sheet";
  const useSheet = useFloating || useStandardSheet;
  const useDialog = surface === "dialog";
  const density = useSheet || narrow ? "mobile" : "desktop";
  const sheetAppearance = useFloating ? "floating" : "standard";
  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";

  const matchedPreset = useMemo(() => matchRangePreset(draft), [draft]);
  const activePreset: ExitsRangePresetId | "custom" | null = preferCustom
    ? "custom"
    : matchedPreset;

  const header = formatSelectedRangeHeader(draft);
  const canApply =
    (!draft.from && !draft.to) || Boolean(draft.from && draft.to);
  const clearDisabled = !draft.from && !draft.to && !range.from && !range.to;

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

  const clearDraft = () => {
    if (clearDisabled) return;
    setPreferCustom(false);
    setDraft(EMPTY);
  };

  const applyDraft = () => {
    if (!canApply) return;
    commit(draft);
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
      onClick={() => handleOpenChange(true)}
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

  const selectedHeader = (
    <div
      className={cn(
        "exits-date-field__selected-header exits-date-range__selected-header",
        header.empty && "is-empty",
        header.partial && "is-partial",
      )}
      data-testid={`${testId}-selected-header`}
      data-empty={header.empty ? "true" : "false"}
      data-partial={header.partial ? "true" : "false"}
    >
      <div className="exits-date-field__selected-header-main">
        <p className="exits-date-field__selected-caption">Selected range</p>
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
      {/* Mobile sheet: caption-aligned Close. Desktop uses surface Close on the panel. */}
      {useSheet ? (
        <ExitsPickerCloseButton
          className="exits-date-range__close"
          testId={`${testId}-close`}
          onClick={() => handleOpenChange(false)}
        />
      ) : null}
    </div>
  );

  const dismissClose = (
    <ExitsPickerCloseButton
      className="exits-picker-close--surface"
      testId={`${testId}-close`}
      onClick={() => handleOpenChange(false)}
    />
  );

  const presets = (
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
            <button
              key={cell.id}
              type="button"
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
            </button>
          );
        }
        const selected = activePreset === "custom";
        return (
          <button
            key="custom"
            type="button"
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
          </button>
        );
      })}
    </div>
  );

  const footer = (
    <div
      className="exits-date-field__footer exits-date-range__footer"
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
        variant="solid"
        tone="primary"
        className="exits-date-field__footer-btn"
        data-testid={`${testId}-apply`}
        disabled={!canApply}
        onClick={applyDraft}
      >
        Apply range
      </Button>
    </div>
  );

  const panel = (
    <div
      className="exits-date-field__panel exits-date-field__panel--range"
      data-density={density}
    >
      {useSheet ? null : dismissClose}
      {selectedHeader}
      <div className="exits-date-field__separator" role="separator" />
      {presets}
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
              overlayClassName={cn("backdrop-blur-none", nesting.backdropClass)}
              {...nesting.surfaceProps}
              className={cn(
                "exits-date-field__sheet exits-date-range__sheet gap-0",
                nesting.contentClass,
                useFloating
                  ? "exits-date-field__sheet--floating max-h-[min(88dvh,40rem)]"
                  : "exits-date-field__sheet--premium",
              )}
            >
              <div className="exits-date-field__handle" aria-hidden>
                <span className="exits-date-field__handle-bar" />
              </div>
              <SheetTitle id={titleId} className="sr-only">
                {label ?? "Select date range"}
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
                "exits-date-field__dialog exits-date-range__dialog w-[360px] max-w-[min(100vw-1.5rem,360px)] gap-0 p-0 sm:max-w-[360px]",
                nesting.contentClass,
              )}
            >
              <DialogTitle id={titleId} className="sr-only">
                {label ?? "Select date range"}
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
              "exits-date-field__popover exits-date-range__popover w-[360px] max-w-[min(100vw-1.5rem,360px)] p-0 overflow-hidden",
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

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Clock3, X } from "lucide-react";
import "@/components/exits/date/exits-date-field.css";
import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";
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
import { ExitsPickerCloseButton } from "@/components/exits/date/ExitsPickerCloseButton";
import { ExitsTimeWheel } from "@/components/exits/date/ExitsTimeWheel";
import {
  EXITS_DEFAULT_MINUTE_STEP,
  formatTimeValue,
  getLocalNowTime,
  parseTimeInput,
  snapTimeValue,
  type ExitsTimeValue,
} from "@/components/exits/date/exits-date-utils";
import { exitsSpring, exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import {
  usePickerOverlayNesting,
  type PickerNestedOverlayMode,
} from "@/components/exits/exits-overlay-nesting";

type ControlSize = "sm" | "md" | "lg" | "default";

type Props = {
  value?: ExitsTimeValue | null;
  defaultValue?: ExitsTimeValue | null;
  onChange?: (value: ExitsTimeValue | null) => void;
  label?: string;
  placeholder?: string;
  hour12?: boolean;
  minuteStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  clearable?: boolean;
  invalid?: boolean;
  size?: ControlSize;
  className?: string;
  testId?: string;
  /**
   * Surface mode:
   * - `auto` — Floating Bottom Sheet ≤767px, 300px popover ≥768px
   * - `floating` — Floating Bottom Sheet
   * - `sheet` — Standard edge Sheet
   * - `dialog` / `popover` — forced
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

function sameTime(a: ExitsTimeValue | null, b: ExitsTimeValue | null) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.hours === b.hours && a.minutes === b.minutes;
}

/**
 * Selected-time header (LOCKED) — shared by Time Picker + DateTime time step.
 * Empty: Select a time. Selected: formatted time. Fixed height, no layout shift.
 * Time Picker uses surface Close (outside this header). DateTime may keep the Clock chip.
 */
export function ExitsTimeLivePreview({
  value,
  hour12,
  testId,
  className,
  emptyLabel = "Select a time",
  density = "mobile",
  showTrailingIcon = true,
}: {
  value: ExitsTimeValue | null;
  hour12: boolean;
  testId?: string;
  className?: string;
  emptyLabel?: string;
  density?: "mobile" | "desktop";
  /** Decorative Clock chip — off when the picker mounts a surface Close. */
  showTrailingIcon?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const empty = !value;
  const display = value ? formatTimeValue(value, hour12) : emptyLabel;

  return (
    <div
      className={cn(
        "exits-time-selected-header",
        empty && "is-empty",
        className,
      )}
      data-testid={testId}
      data-empty={empty ? "true" : "false"}
      data-density={density}
    >
      <div className="exits-time-selected-header__main">
        <p className="exits-time-selected-header__caption">Selected time</p>
        <div className="exits-time-selected-header__value-wrap">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={display}
              className="exits-time-selected-header__value"
              aria-live="polite"
              data-testid={testId ? `${testId}-value` : undefined}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
              transition={reduceMotion ? exitsTween.fast : exitsSpring.soft}
            >
              {display}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
      {showTrailingIcon ? (
        <div
          className={cn(
            "exits-time-selected-header__icon",
            empty ? "is-neutral" : "is-primary",
          )}
          aria-hidden
        >
          <Clock3 className="size-4" />
        </div>
      ) : null}
    </div>
  );
}

export function ExitsTimePicker({
  value,
  defaultValue = null,
  onChange,
  label,
  placeholder,
  hour12 = true,
  minuteStep = EXITS_DEFAULT_MINUTE_STEP,
  disabled = false,
  readOnly = false,
  clearable = true,
  invalid = false,
  size = "md",
  className,
  testId = "exits-time-picker",
  surface = "auto",
  nestedInOverlay = "auto",
}: Props) {
  const reactId = useId();
  const titleId = useId();
  const nesting = usePickerOverlayNesting(nestedInOverlay);
  const [uncontrolled, setUncontrolled] = useState<ExitsTimeValue | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ExitsTimeValue | null>(
    selected ? snapTimeValue(selected, minuteStep) : null,
  );
  const [fieldMode, setFieldMode] = useState<"trigger" | "type">("trigger");
  const [text, setText] = useState(() => formatTimeValue(selected, hour12));
  const [localInvalid, setLocalInvalid] = useState(false);
  const typeInputRef = useRef<HTMLInputElement>(null);
  /** Ignore wheel settle emissions while empty draft mounts (keeps empty header stable). */
  const wheelArmedRef = useRef(false);
  const narrow = useIsNarrow(surface === "auto");
  const useFloating =
    surface === "floating" || (surface === "auto" && narrow);
  const useStandardSheet = surface === "sheet";
  const useSheet = useFloating || useStandardSheet;
  const useDialog = surface === "dialog";
  const density = useSheet || narrow ? "mobile" : "desktop";
  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";
  const displayPlaceholder =
    placeholder ?? (hour12 ? "h:mm AM" : "HH:mm");
  const labelId = `${testId}-label-${reactId}`;
  const wheelValue = draft ?? DEFAULT_TIME;
  const clearDisabled = !clearable || (!draft && !selected);
  const setDisabled = !draft || sameTime(draft, selected);

  useEffect(() => {
    setText(formatTimeValue(selected, hour12));
  }, [selected, hour12]);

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
  }, [open]);

  const onWheelChange = (next: ExitsTimeValue) => {
    if (!wheelArmedRef.current && draft === null) return;
    setDraft(next);
  };

  const commit = (next: ExitsTimeValue | null) => {
    const normalized =
      next == null ? null : snapTimeValue(next, minuteStep);
    if (value === undefined) setUncontrolled(normalized);
    onChange?.(normalized);
    setText(formatTimeValue(normalized, hour12));
    setLocalInvalid(false);
  };

  const syncDraftFromCommitted = () => {
    setDraft(selected ? snapTimeValue(selected, minuteStep) : null);
  };

  const openPicker = () => {
    if (disabled || readOnly) return;
    syncDraftFromCommitted();
    setOpen(true);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      syncDraftFromCommitted();
      setOpen(false);
      return;
    }
    openPicker();
  };

  const applyDraft = () => {
    if (!draft) return;
    commit(draft);
    setOpen(false);
  };

  const clearDraft = () => {
    if (clearDisabled) return;
    setDraft(null);
  };

  const applyNow = () => {
    setDraft(getLocalNowTime(new Date(), minuteStep));
  };

  const enterTypeMode = () => {
    if (disabled || readOnly) return;
    setFieldMode("type");
    setText(formatTimeValue(selected, hour12));
    window.setTimeout(() => typeInputRef.current?.focus(), 0);
  };

  const commitTyped = () => {
    if (!text.trim()) {
      commit(null);
      setFieldMode("trigger");
      return;
    }
    const parsed = parseTimeInput(text, hour12);
    if (!parsed) {
      setLocalInvalid(true);
      return;
    }
    commit(parsed);
    setFieldMode("trigger");
  };

  const selectedHeader = (
    <ExitsTimeLivePreview
      value={draft}
      hour12={hour12}
      density={density}
      testId={`${testId}-preview`}
      showTrailingIcon={false}
    />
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
      className="exits-date-field__footer exits-time-field__footer"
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
        onClick={applyDraft}
      >
        Set time
      </Button>
    </div>
  );

  const panel = (
    <div
      className={cn(
        "exits-date-field__panel exits-time-field__panel exits-time-field__panel--compact",
        useSheet && "exits-time-field__panel--sheet exits-time-field__panel--flush",
      )}
      data-density={density}
    >
      {useSheet ? null : dismissClose}
      {selectedHeader}
      <div className="exits-date-field__separator" role="separator" />
      <ExitsTimeWheel
        value={wheelValue}
        onChange={onWheelChange}
        hour12={hour12}
        minuteStep={minuteStep}
        testId={`${testId}-wheel`}
      />
      <div className="exits-date-field__separator" role="separator" />
      {footer}
    </div>
  );

  const trigger = (
    <button
      type="button"
      data-slot="exits-date-trigger"
      data-exits-field-trigger=""
      data-size={triggerSize}
      data-testid={`${testId}-trigger`}
      disabled={disabled}
      aria-readonly={readOnly || undefined}
      aria-invalid={invalid || localInvalid || undefined}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : "Select time"}
      className={cn("exits-date-field__trigger exits-time-field__trigger", className)}
      onClick={openPicker}
      onKeyDown={(event) => {
        if (event.key === "F2") {
          event.preventDefault();
          enterTypeMode();
          return;
        }
        if (
          event.key.length === 1 &&
          /[0-9apm: ]/i.test(event.key) &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey
        ) {
          event.preventDefault();
          setFieldMode("type");
          setText(event.key);
          window.setTimeout(() => typeInputRef.current?.focus(), 0);
        }
      }}
    >
      <span
        className={cn(
          "exits-date-field__value",
          !selected && "is-placeholder",
        )}
      >
        {selected ? formatTimeValue(selected, hour12) : displayPlaceholder}
      </span>
      {clearable && selected && !disabled && !readOnly ? (
        <span
          role="button"
          tabIndex={0}
          aria-label="Clear time"
          className="exits-date-field__clear"
          data-testid={`${testId}-clear`}
          onClick={(event) => {
            event.stopPropagation();
            commit(null);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              commit(null);
              setDraft(null);
            }
          }}
        >
          <X className="size-3.5" aria-hidden />
        </span>
      ) : null}
      <Clock3 className="size-4 shrink-0 opacity-70" aria-hidden />
    </button>
  );

  const typeField = (
    <div className="exits-time-field__type-wrap">
      <Clock3 className="exits-time-field__icon size-4" aria-hidden />
      <Input
        ref={typeInputRef}
        id={`${testId}-input`}
        size={triggerSize === "md" ? "md" : triggerSize}
        className={cn("exits-time-field__input ps-9", className)}
        value={text}
        placeholder={displayPlaceholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || localInvalid || undefined}
        aria-labelledby={label ? labelId : undefined}
        data-testid={`${testId}-input`}
        onChange={(event) => {
          setText(event.target.value);
          setLocalInvalid(false);
        }}
        onBlur={commitTyped}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commitTyped();
          } else if (event.key === "Escape") {
            event.preventDefault();
            setText(formatTimeValue(selected, hour12));
            setLocalInvalid(false);
            setFieldMode("trigger");
          }
        }}
      />
    </div>
  );

  const sheetAppearance = useFloating ? "floating" : "standard";

  return (
    <div className="exits-date-field exits-time-field" data-testid={testId}>
      {label ? (
        <label className="exits-date-field__label exs-type-label" id={labelId}>
          {label}
        </label>
      ) : null}

      {fieldMode === "type" ? (
        typeField
      ) : useSheet ? (
        <>
          {trigger}
          <Sheet open={open} onOpenChange={handleOpenChange}>
            <SheetContent
              side="bottom"
              appearance={sheetAppearance}
              showCloseButton={false}
              aria-labelledby={titleId}
              overlayClassName={nesting.backdropClass}
              {...nesting.surfaceProps}
              className={cn(
                "exits-time-field__sheet gap-0",
                nesting.contentClass,
                useFloating
                  ? "exits-time-field__sheet--floating"
                  : "exits-date-field__sheet exits-time-field__sheet--standard",
              )}
            >
              <div className="exits-time-field__handle" aria-hidden>
                <span className="exits-time-field__handle-bar" />
              </div>
              {dismissClose}
              <SheetTitle id={titleId} className="sr-only">
                {label ?? "Select time"}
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
                "exits-time-field__dialog w-[300px] max-w-[min(100vw-1.5rem,300px)] gap-0 p-0 sm:max-w-[300px]",
                nesting.contentClass,
              )}
            >
              <DialogTitle id={titleId} className="sr-only">
                {label ?? "Select time"}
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
              "exits-time-field__popover w-[300px] max-w-[min(100vw-1.5rem,300px)] p-0 overflow-hidden",
              nesting.contentClass,
            )}
          >
            {panel}
          </PopoverContent>
        </Popover>
      )}

      {localInvalid ? (
        <p className="text-xs text-destructive" role="alert">
          Enter a valid time{hour12 ? " (e.g. 9:30 AM)" : " (e.g. 09:30)"}.
        </p>
      ) : null}
      {fieldMode === "trigger" ? (
        <p className="exits-time-field__hint exs-type-caption">
          Press F2 or type to enter time with the keyboard.
        </p>
      ) : null}
    </div>
  );
}

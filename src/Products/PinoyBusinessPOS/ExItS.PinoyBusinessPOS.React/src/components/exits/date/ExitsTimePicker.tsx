import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Clock3, X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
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
import { ExitsTimeWheel } from "@/components/exits/date/ExitsTimeWheel";
import {
  EXITS_DEFAULT_MINUTE_STEP,
  formatTimeValue,
  getLocalNowTime,
  parseTimeInput,
  snapTimeValue,
  type ExitsTimeValue,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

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

const DEFAULT_TIME: ExitsTimeValue = { hours: 9, minutes: 0 };

/** Shared large draft readout used by Time Picker + DateTime time step. */
export function ExitsTimeLivePreview({
  value,
  hour12,
  testId,
  className,
}: {
  value: ExitsTimeValue;
  hour12: boolean;
  testId?: string;
  className?: string;
}) {
  return (
    <div className={cn("exits-time-live-preview", className)} data-testid={testId}>
      <p className="exits-time-live-preview__caption">Live preview</p>
      <p
        className="exits-time-live-preview__value"
        aria-live="polite"
        data-testid={testId ? `${testId}-value` : undefined}
      >
        {formatTimeValue(value, hour12)}
      </p>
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
}: Props) {
  const reactId = useId();
  const [uncontrolled, setUncontrolled] = useState<ExitsTimeValue | null>(defaultValue);
  const selected = value !== undefined ? value : uncontrolled;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ExitsTimeValue>(
    selected ? snapTimeValue(selected, minuteStep) : DEFAULT_TIME,
  );
  const [fieldMode, setFieldMode] = useState<"trigger" | "type">("trigger");
  const [text, setText] = useState(() => formatTimeValue(selected, hour12));
  const [localInvalid, setLocalInvalid] = useState(false);
  const typeInputRef = useRef<HTMLInputElement>(null);
  const narrow = useIsNarrow(surface === "auto");
  const useSheet = surface === "sheet" || (surface === "auto" && narrow);
  const triggerSize =
    size === "sm" ? "sm" : size === "lg" ? "lg" : size === "default" ? "default" : "md";
  const displayPlaceholder =
    placeholder ?? (hour12 ? "h:mm AM" : "HH:mm");
  const labelId = `${testId}-label-${reactId}`;
  const sheetTitle = "Pick a time";

  useEffect(() => {
    setText(formatTimeValue(selected, hour12));
  }, [selected, hour12]);

  const commit = (next: ExitsTimeValue | null) => {
    const normalized =
      next == null ? null : snapTimeValue(next, minuteStep);
    if (value === undefined) setUncontrolled(normalized);
    onChange?.(normalized);
    setText(formatTimeValue(normalized, hour12));
    setLocalInvalid(false);
  };

  const openPicker = () => {
    if (disabled || readOnly) return;
    setDraft(selected ? snapTimeValue(selected, minuteStep) : DEFAULT_TIME);
    setOpen(true);
  };

  const dismiss = (next: boolean) => {
    if (!next) {
      setDraft(selected ? snapTimeValue(selected, minuteStep) : DEFAULT_TIME);
    }
    setOpen(next);
  };

  const applyDraft = () => {
    commit(draft);
    setOpen(false);
  };

  const cancelDraft = () => {
    setDraft(selected ? snapTimeValue(selected, minuteStep) : DEFAULT_TIME);
    setOpen(false);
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

  const panelBody = (
    <>
      <ExitsTimeWheel
        value={draft}
        onChange={setDraft}
        hour12={hour12}
        minuteStep={minuteStep}
        testId={`${testId}-wheel`}
      />
      <ExitsTimeLivePreview
        value={draft}
        hour12={hour12}
        testId={`${testId}-preview`}
      />
    </>
  );

  const footer = (
    <div className="exits-time-field__footer exits-time-field__footer--tri">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="exits-time-field__footer-cancel"
        data-testid={`${testId}-cancel`}
        onClick={cancelDraft}
      >
        Cancel
      </Button>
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
      <Button
        type="button"
        size="sm"
        className="exits-date-field__action--primary exits-time-field__footer-set"
        data-testid={`${testId}-set`}
        onClick={applyDraft}
      >
        Set time
      </Button>
    </div>
  );

  const panel = (
    <div
      className={cn(
        "exits-date-field__panel exits-time-field__panel exits-time-field__panel--v5",
        useSheet && "exits-time-field__panel--sheet exits-time-field__panel--flush",
      )}
    >
      {!useSheet ? (
        <p className="exits-time-field__panel-title" id={`${testId}-panel-title`}>
          {sheetTitle}
        </p>
      ) : null}
      {panelBody}
      {footer}
    </div>
  );

  const trigger = (
    <button
      type="button"
      data-slot="exits-date-trigger"
      data-size={triggerSize}
      data-testid={`${testId}-trigger`}
      disabled={disabled || readOnly}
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
      <Clock3 className="size-4 shrink-0 opacity-70" aria-hidden />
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
          <Sheet open={open} onOpenChange={dismiss}>
            <SheetContent
              side="bottom"
              showCloseButton
              className="exits-date-field__sheet exits-time-field__sheet"
            >
              <div className="exits-time-field__handle" aria-hidden>
                <span className="exits-time-field__handle-bar" />
              </div>
              <SheetTitle className="exits-time-field__sheet-title">
                {sheetTitle}
              </SheetTitle>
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
            className="w-[min(100vw-1.5rem,22rem)] max-w-[min(100vw-1.5rem,22rem)] p-0 overflow-hidden"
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

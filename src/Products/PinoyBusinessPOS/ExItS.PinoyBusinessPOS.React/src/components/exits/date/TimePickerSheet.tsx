import { useEffect, useId, useState } from "react";
import { Button } from "@/components/shadcn/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/shadcn/sheet";
import { ExitsTimeLivePreview } from "@/components/exits/date/ExitsTimePicker";
import { ExitsTimeWheel } from "@/components/exits/date/ExitsTimeWheel";
import {
  clampMinuteStep,
  getLocalNowTime,
  snapTimeValue,
  type ExitsTimeValue,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

/** Sheet-default step — 5 minutes; pass `minuteStep={1}` for exact minutes. */
export const TIME_PICKER_SHEET_DEFAULT_MINUTE_STEP = 5;

const FALLBACK_TIME: ExitsTimeValue = { hours: 9, minutes: 0 };

export type TimePickerSheetProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (value: ExitsTimeValue) => void;
  value?: ExitsTimeValue | null;
  defaultValue?: ExitsTimeValue | null;
  hour12?: boolean;
  minuteStep?: number;
  title?: string;
  className?: string;
  testId?: string;
};

/**
 * Mobile-first Time bottom sheet — compact wheel, selected-time header,
 * Clear / Now / Set time. Reuses ExitsTimeWheel + ExitsTimeLivePreview.
 */
export function TimePickerSheet({
  isOpen,
  onClose,
  onConfirm,
  value = null,
  defaultValue = null,
  hour12: hour12Prop = true,
  minuteStep = TIME_PICKER_SHEET_DEFAULT_MINUTE_STEP,
  title = "Select time",
  className,
  testId = "time-picker-sheet",
}: TimePickerSheetProps) {
  const titleId = useId();
  const step = clampMinuteStep(minuteStep);
  const [hour12, setHour12] = useState(hour12Prop);
  const [draft, setDraft] = useState<ExitsTimeValue>(() =>
    snapTimeValue(value ?? defaultValue ?? FALLBACK_TIME, step),
  );

  useEffect(() => {
    if (!isOpen) return;
    setHour12(hour12Prop);
    setDraft(snapTimeValue(value ?? defaultValue ?? FALLBACK_TIME, step));
  }, [isOpen, hour12Prop, value, defaultValue, step]);

  const dismiss = (next: boolean) => {
    if (!next) onClose();
  };

  const confirm = () => {
    onConfirm(snapTimeValue(draft, step));
    onClose();
  };

  const clearAll = () => {
    setDraft(FALLBACK_TIME);
    onClose();
  };

  return (
    <Sheet open={isOpen} onOpenChange={dismiss}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        data-testid={testId}
        aria-labelledby={titleId}
        className={cn(
          "exits-time-picker-sheet exits-time-field__sheet gap-0 border-0",
          "max-h-[min(92dvh,40rem)]",
          className,
        )}
      >
        <div className="exits-time-field__handle" aria-hidden>
          <span className="exits-time-field__handle-bar" />
        </div>

        <SheetTitle id={titleId} className="sr-only">
          {title}
        </SheetTitle>

        <div
          className="exits-time-picker-sheet__mode mb-3 inline-flex w-full justify-center rounded-[var(--exs-radius-button,0.6875rem)] bg-muted/70 p-1"
          role="group"
          aria-label="Hour format"
        >
          <button
            type="button"
            data-testid={`${testId}-mode-12h`}
            aria-pressed={hour12}
            className={cn(
              "min-h-9 flex-1 rounded-[calc(var(--exs-radius-button,0.6875rem)-2px)] px-3 text-sm font-semibold",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45",
              hour12
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setHour12(true)}
          >
            12H
          </button>
          <button
            type="button"
            data-testid={`${testId}-mode-24h`}
            aria-pressed={!hour12}
            className={cn(
              "min-h-9 flex-1 rounded-[calc(var(--exs-radius-button,0.6875rem)-2px)] px-3 text-sm font-semibold",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45",
              !hour12
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setHour12(false)}
          >
            24H
          </button>
        </div>

        <div className="exits-time-field__panel exits-time-field__panel--sheet exits-time-field__panel--flush exits-time-field__panel--compact">
          <ExitsTimeLivePreview
            value={draft}
            hour12={hour12}
            testId={`${testId}-preview`}
          />
          <div className="exits-date-field__separator" role="separator" />
          <ExitsTimeWheel
            value={draft}
            onChange={setDraft}
            hour12={hour12}
            minuteStep={step}
            testId={`${testId}-wheel`}
          />
          <div className="exits-date-field__separator" role="separator" />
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
              data-testid={`${testId}-cancel`}
              onClick={clearAll}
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
              onClick={() => setDraft(getLocalNowTime(new Date(), step))}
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
              data-testid={`${testId}-confirm`}
              onClick={confirm}
            >
              Set time
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

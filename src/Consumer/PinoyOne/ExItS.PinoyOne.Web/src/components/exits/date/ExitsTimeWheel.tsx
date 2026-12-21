import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  buildHourOptions,
  buildMinuteOptions,
  clampMinuteStep,
  EXITS_DEFAULT_MINUTE_STEP,
  fromHour12Parts,
  snapTimeValue,
  toHour12Parts,
  type ExitsTimeValue,
} from "@/components/exits/date/exits-date-utils";
import { cn } from "@/lib/utils";

/** Compact responsive Time Wheel (LOCKED): 5 rows · 32px desktop · 44px mobile. */
export const TIME_WHEEL_VISIBLE_ROWS = 5;
export const TIME_WHEEL_ITEM_HEIGHT_DESKTOP = 32;
export const TIME_WHEEL_ITEM_HEIGHT_MOBILE = 44;

type WheelColumnProps = {
  values: number[];
  value: number;
  onChange: (next: number) => void;
  format: (value: number) => string;
  ariaLabel: string;
  itemHeight: number;
  visibleRows: number;
  testId?: string;
  reducedMotion?: boolean;
  className?: string;
};

function WheelColumn({
  values,
  value,
  onChange,
  format,
  ariaLabel,
  itemHeight,
  visibleRows,
  testId,
  reducedMotion = false,
  className,
}: WheelColumnProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const settlingRef = useRef(false);
  const lastEmittedRef = useRef(value);
  const scrollEndTimer = useRef<number | null>(null);
  const padCount = Math.floor((visibleRows - 1) / 2);
  const viewportHeight = itemHeight * visibleRows;

  const indexOf = useCallback(
    (v: number) => {
      const idx = values.indexOf(v);
      return idx >= 0 ? idx : 0;
    },
    [values],
  );

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "auto") => {
      const el = scrollerRef.current;
      if (!el) return;
      settlingRef.current = true;
      el.scrollTo({ top: index * itemHeight, behavior });
      window.setTimeout(() => {
        settlingRef.current = false;
      }, behavior === "smooth" ? 260 : 32);
    },
    [itemHeight],
  );

  const emitIfChanged = useCallback(
    (next: number) => {
      if (next === lastEmittedRef.current) return;
      lastEmittedRef.current = next;
      onChange(next);
    },
    [onChange],
  );

  const nearestIndex = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return 0;
    const raw = Math.round(el.scrollTop / itemHeight);
    return Math.min(values.length - 1, Math.max(0, raw));
  }, [itemHeight, values.length]);

  const settle = useCallback(() => {
    const idx = nearestIndex();
    const next = values[idx] ?? values[0]!;
    const el = scrollerRef.current;
    if (el) {
      const target = idx * itemHeight;
      if (Math.abs(el.scrollTop - target) > 0.5) {
        scrollToIndex(idx, "smooth");
      }
    }
    emitIfChanged(next);
  }, [emitIfChanged, itemHeight, nearestIndex, scrollToIndex, values]);

  const updateTransforms = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const center = el.scrollTop + viewportHeight / 2;
    const items = el.querySelectorAll<HTMLElement>("[data-wheel-item]");
    items.forEach((item) => {
      const itemCenter = item.offsetTop + itemHeight / 2;
      const delta = (itemCenter - center) / itemHeight;
      const abs = Math.min(3, Math.abs(delta));
      if (reducedMotion) {
        item.style.removeProperty("transform");
        item.style.opacity = String(Math.max(0.38, 1 - abs * 0.2));
        item.style.fontWeight = abs < 0.35 ? "600" : "400";
        return;
      }
      const scale = Math.max(0.92, 1 - abs * 0.03);
      item.style.transform = `scale(${scale})`;
      item.style.opacity = String(Math.max(0.32, 1 - abs * 0.22));
      item.style.fontWeight = abs < 0.35 ? "600" : "400";
    });
  }, [itemHeight, reducedMotion, viewportHeight]);

  useLayoutEffect(() => {
    const idx = indexOf(value);
    scrollToIndex(idx, "auto");
    lastEmittedRef.current = value;
  }, [value, indexOf, scrollToIndex]);

  const onScroll = () => {
    updateTransforms();
    if (settlingRef.current) return;
    if (scrollEndTimer.current != null) window.clearTimeout(scrollEndTimer.current);
    scrollEndTimer.current = window.setTimeout(() => {
      settle();
    }, 90);
  };

  useEffect(() => {
    updateTransforms();
  }, [updateTransforms, values, value]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (el.clientHeight <= 0) return;
      scrollToIndex(indexOf(lastEmittedRef.current), "auto");
      updateTransforms();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [indexOf, scrollToIndex, updateTransforms]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScrollEnd = () => settle();
    el.addEventListener("scrollend", onScrollEnd);
    return () => el.removeEventListener("scrollend", onScrollEnd);
  }, [settle]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const idx = indexOf(lastEmittedRef.current);
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      const nextIdx = Math.min(values.length - 1, idx + (event.key === "PageDown" ? 3 : 1));
      const next = values[nextIdx]!;
      scrollToIndex(nextIdx, "smooth");
      emitIfChanged(next);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      const nextIdx = Math.max(0, idx - (event.key === "PageUp" ? 3 : 1));
      const next = values[nextIdx]!;
      scrollToIndex(nextIdx, "smooth");
      emitIfChanged(next);
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollToIndex(0, "smooth");
      emitIfChanged(values[0]!);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollToIndex(values.length - 1, "smooth");
      emitIfChanged(values[values.length - 1]!);
    }
  };

  const onItemPointerUp = (next: number) => (event: ReactPointerEvent) => {
    event.preventDefault();
    const idx = indexOf(next);
    scrollToIndex(idx, "smooth");
    emitIfChanged(next);
  };

  return (
    <div
      className={cn("exits-time-wheel__col", className)}
      data-testid={testId ? `${testId}-wrap` : undefined}
    >
      <div
        className="exits-time-wheel__column"
        style={{ height: viewportHeight }}
        data-testid={testId}
      >
        <div
          ref={scrollerRef}
          className="exits-time-wheel__scroller"
          role="listbox"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-activedescendant={`${testId ?? "wheel"}-${value}`}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
        >
          <div
            className="exits-time-wheel__spacer"
            style={{ height: padCount * itemHeight }}
            aria-hidden
          />
          {values.map((item) => {
            const selected = item === value;
            return (
              <button
                key={item}
                id={`${testId ?? "wheel"}-${item}`}
                type="button"
                role="option"
                aria-selected={selected}
                data-wheel-item
                className={cn(
                  "exits-time-wheel__item",
                  selected && "is-selected",
                )}
                style={{ height: itemHeight }}
                tabIndex={-1}
                onPointerUp={onItemPointerUp(item)}
              >
                {format(item)}
              </button>
            );
          })}
          <div
            className="exits-time-wheel__spacer"
            style={{ height: padCount * itemHeight }}
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
}

type MeridiemProps = {
  value: "AM" | "PM";
  onChange: (next: "AM" | "PM") => void;
  visibleRows: number;
  itemHeight: number;
  testId?: string;
  reducedMotion?: boolean;
};

/** Two-option selector — not a scroll wheel. Aligns selected option to center rail. */
function MeridiemSelector({
  value,
  onChange,
  visibleRows,
  itemHeight,
  testId,
  reducedMotion = false,
}: MeridiemProps) {
  const viewportHeight = itemHeight * visibleRows;
  const centerTop = (viewportHeight - itemHeight) / 2;
  const trackOffset = value === "AM" ? centerTop : centerTop - itemHeight;

  return (
    <div
      className="exits-time-wheel__col exits-time-wheel__col--meridiem"
      data-testid={testId ? `${testId}-wrap` : undefined}
    >
      <div
        className="exits-time-wheel__column exits-time-wheel__column--meridiem"
        style={{ height: viewportHeight }}
        data-testid={testId}
      >
        <div
          className="exits-time-wheel__meridiem"
          role="listbox"
          aria-label="AM/PM"
          style={{ height: viewportHeight }}
        >
          <div
            className={cn(
              "exits-time-wheel__meridiem-track",
              reducedMotion && "is-reduced",
            )}
            style={{ transform: `translateY(${trackOffset}px)` }}
          >
            {(["AM", "PM"] as const).map((slot) => (
              <button
                key={slot}
                type="button"
                role="option"
                aria-selected={value === slot}
                className={cn(
                  "exits-time-wheel__meridiem-option",
                  value === slot && "is-selected",
                )}
                style={{ height: itemHeight }}
                onClick={() => onChange(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

type Props = {
  value: ExitsTimeValue;
  onChange: (next: ExitsTimeValue) => void;
  hour12?: boolean;
  minuteStep?: number;
  /** @deprecated Compact wheel uses one continuous rail; kept for API compatibility. */
  emphasis?: "default" | "sheet";
  className?: string;
  testId?: string;
};

function useIsMobileWidth() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return mobile;
}

export function ExitsTimeWheel({
  value,
  onChange,
  hour12 = true,
  minuteStep = EXITS_DEFAULT_MINUTE_STEP,
  emphasis = "default",
  className,
  testId = "exits-time-wheel",
}: Props) {
  const step = clampMinuteStep(minuteStep);
  const hours = useMemo(() => buildHourOptions(hour12), [hour12]);
  const minutes = useMemo(() => buildMinuteOptions(step), [step]);
  const snapped = snapTimeValue(value, step);
  const { hour: hour12Value, meridiem } = toHour12Parts(snapped.hours);
  const [reducedMotion, setReducedMotion] = useState(false);
  const mobile = useIsMobileWidth();
  const itemHeight = mobile
    ? TIME_WHEEL_ITEM_HEIGHT_MOBILE
    : TIME_WHEEL_ITEM_HEIGHT_DESKTOP;
  const visibleRows = TIME_WHEEL_VISIBLE_ROWS;
  const viewportHeight = itemHeight * visibleRows;
  const selectionTop = (viewportHeight - itemHeight) / 2;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const setHoursFromDisplay = (displayHour: number) => {
    if (hour12) {
      onChange({
        hours: fromHour12Parts(displayHour, meridiem),
        minutes: snapped.minutes,
      });
      return;
    }
    onChange({ hours: displayHour, minutes: snapped.minutes });
  };

  const setMeridiem = (next: "AM" | "PM") => {
    onChange({
      hours: fromHour12Parts(hour12Value, next),
      minutes: snapped.minutes,
    });
  };

  return (
    <div
      className={cn("exits-time-wheel exits-time-wheel--compact", className)}
      data-testid={testId}
      data-hour12={hour12 ? "true" : "false"}
      data-rows={visibleRows}
      data-minute-step={step}
      data-item-height={itemHeight}
      data-density={mobile ? "mobile" : "desktop"}
      data-emphasis={emphasis}
      data-version="v7"
      aria-label="Time"
    >
      <div
        className="exits-time-wheel__surface"
        style={{ height: viewportHeight }}
        data-testid={`${testId}-drums`}
      >
        <div
          className="exits-time-wheel__selection"
          aria-hidden
          style={{ height: itemHeight, top: selectionTop }}
        />
        <div className="exits-time-wheel__drums">
          <WheelColumn
            values={hours}
            value={hour12 ? hour12Value : snapped.hours}
            onChange={setHoursFromDisplay}
            format={(h) => String(h).padStart(2, "0")}
            ariaLabel="Hour"
            itemHeight={itemHeight}
            visibleRows={visibleRows}
            reducedMotion={reducedMotion}
            testId={`${testId}-hour`}
            className="exits-time-wheel__col--hour"
          />
          <span
            className="exits-time-wheel__colon"
            aria-hidden
            style={{ height: itemHeight, marginTop: selectionTop }}
          >
            :
          </span>
          <WheelColumn
            values={minutes}
            value={snapped.minutes}
            onChange={(m) => onChange({ hours: snapped.hours, minutes: m })}
            format={(m) => String(m).padStart(2, "0")}
            ariaLabel="Minute"
            itemHeight={itemHeight}
            visibleRows={visibleRows}
            reducedMotion={reducedMotion}
            testId={`${testId}-minute`}
            className="exits-time-wheel__col--minute"
          />
          {hour12 ? (
            <MeridiemSelector
              value={meridiem}
              onChange={setMeridiem}
              visibleRows={visibleRows}
              itemHeight={itemHeight}
              reducedMotion={reducedMotion}
              testId={`${testId}-meridiem`}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

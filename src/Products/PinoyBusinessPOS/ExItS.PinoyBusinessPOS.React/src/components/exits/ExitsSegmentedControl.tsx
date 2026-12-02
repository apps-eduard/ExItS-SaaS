import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { CountBadge } from "@/components/exits/CountChip";
import { ExitsTabOverflow } from "@/components/exits/ExitsTabOverflow";
import {
  SEGMENTED_CONTROL_DEFAULT_APPEARANCE,
  SEGMENTED_CONTROL_DEFAULT_EQUAL_WIDTH,
  SEGMENTED_CONTROL_DEFAULT_HOVER_MOTION,
  SEGMENTED_CONTROL_DEFAULT_SELECTION_MOTION,
  SEGMENTED_CONTROL_DEFAULT_SHAPE,
  SEGMENTED_CONTROL_DEFAULT_SIZE,
  type SegmentedControlAppearance,
  type SegmentedControlShape,
} from "@/features/ui-standards/segmented-control-global-default";
import type {
  TabsFamilyHoverMotion,
  TabsFamilySelectionMotion,
} from "@/features/ui-standards/tabs-family-animation-global-default";
import { tabsFamilySelectionTween } from "@/features/ui-standards/tabs-family-animation-global-default";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-segmented-control.css";

export type ExitsSegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
  /** Optional CountBadge on the segment (Pending / History counts). */
  count?: number;
  /** Optional product test id on the segment button. */
  testId?: string;
  /** Soft-disable the segment (still visible; not selectable). */
  disabled?: boolean;
};

export type ExitsSegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: ExitsSegmentOption<T>[];
  onChange: (value: T) => void;
  /**
   * Optional feedback when the user activates a disabled segment.
   * When set, disabled options stay non-selectable but remain activatable
   * (`aria-disabled`) for keyboard/touch feedback.
   */
  onDisabledOptionAttempt?: (value: T) => void;
  hint?: string;
  /** Stable id fragment for a11y + layoutId (defaults from label). */
  id?: string;
  className?: string;
  /** Keep label for a11y but hide it visually (carousel / compact chrome). */
  hideLabel?: boolean;
  /**
   * Hug content width instead of equal fill columns.
   * Default false — equal-width segments (locked).
   * When true, uses shared `ExitsTabOverflow` for horizontal scroll.
   */
  fitContent?: boolean;
  /**
   * Equal-width minimum for each segment (px). With `fitContent`, keeps a
   * content-driven track while preventing squeezed labels (Checkout recipe).
   */
  minSegmentWidthPx?: number;
  /**
   * Auto overflow chevrons when `fitContent` (default true).
   * When false, fitContent still hugs labels but skips the scrollport/ResizeObserver shell
   * (compact heading switches that never overflow).
   */
  overflowChevrons?: boolean;
  appearance?: SegmentedControlAppearance;
  /**
   * Track / segment corner shape.
   * `auto` → Preferences button radius. `pill` → fixed capsule (ignores Soft/Standard).
   */
  shape?: SegmentedControlShape;
  size?: "sm" | "md" | "lg";
  selectionMotion?: TabsFamilySelectionMotion;
  hoverMotion?: TabsFamilyHoverMotion;
};

/**
 * ExItS 2030 Segmented Control — closely related views / preferences.
 * Default: Solid (soft neutral track · solid primary selection) · equal width · Sliding.
 * Styles: `exits-segmented-control.css`. Legacy `.exits-appearance__segment*` still works via class alias.
 */
export function ExitsSegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  onDisabledOptionAttempt,
  hint,
  id,
  className,
  hideLabel = false,
  fitContent = !SEGMENTED_CONTROL_DEFAULT_EQUAL_WIDTH,
  minSegmentWidthPx,
  overflowChevrons = true,
  appearance = SEGMENTED_CONTROL_DEFAULT_APPEARANCE,
  shape = SEGMENTED_CONTROL_DEFAULT_SHAPE,
  size = SEGMENTED_CONTROL_DEFAULT_SIZE,
  selectionMotion = SEGMENTED_CONTROL_DEFAULT_SELECTION_MOTION,
  hoverMotion = SEGMENTED_CONTROL_DEFAULT_HOVER_MOTION,
}: ExitsSegmentedControlProps<T>) {
  const groupId = id ?? `exits-seg-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const reduceMotion = useReducedMotion();
  const columns = Math.min(Math.max(options.length, 2), 5);
  const pillTransition =
    reduceMotion || selectionMotion === "none"
      ? { duration: 0 }
      : selectionMotion === "fade"
        ? { duration: 0.18, ease: tabsFamilySelectionTween.ease }
        : tabsFamilySelectionTween;
  const columnTrack =
    minSegmentWidthPx != null
      ? `minmax(${minSegmentWidthPx}px, 1fr)`
      : fitContent
        ? "max-content"
        : "minmax(0, 1fr)";
  const showPill =
    selectionMotion === "sliding" || selectionMotion === "pill-fill";
  const iconClass =
    size === "sm" ? "size-3.5 shrink-0" : "size-4 shrink-0";

  const allowDisabledAttempt = typeof onDisabledOptionAttempt === "function";

  const renderSegments = () =>
    options.map((option) => {
      const selected = value === option.value;
      const Icon = option.icon;
      const disabled = option.disabled === true;
      const softDisabled = disabled && allowDisabledAttempt;
      return (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={selected}
          aria-label={option.label}
          aria-disabled={disabled || undefined}
          disabled={disabled && !allowDisabledAttempt}
          data-slot="segmented-tab"
          data-state={selected ? "active" : "inactive"}
          data-testid={option.testId}
          className={cn(
            "exits-segmented__btn",
            "exits-appearance__segment-btn",
            selected && "is-selected",
            disabled && "is-disabled",
            softDisabled && "is-soft-disabled",
          )}
          onClick={() => {
            if (disabled) {
              onDisabledOptionAttempt?.(option.value);
              return;
            }
            onChange(option.value);
          }}
        >
          {selected && showPill && !disabled ? (
            <motion.span
              layoutId={`exits-seg-pill-${groupId}`}
              className={cn(
                "exits-segmented__pill",
                "exits-appearance__segment-pill",
              )}
              transition={pillTransition}
              aria-hidden
            />
          ) : selected ? (
            <span
              className={cn(
                "exits-segmented__pill",
                "exits-appearance__segment-pill",
              )}
              aria-hidden
            />
          ) : null}
          <span
            className={cn(
              "exits-segmented__label",
              "exits-appearance__segment-label",
            )}
          >
            {Icon ? <Icon className={iconClass} aria-hidden /> : null}
            {option.label}
            {typeof option.count === "number" ? (
              <CountBadge
                count={option.count}
                size="sm"
                hideZero={false}
                tone={selected ? "primary" : "neutral"}
                className={cn(
                  "exits-segmented__count",
                  selected && "exits-segmented__count--on-solid",
                )}
              />
            ) : null}
          </span>
        </button>
      );
    });

  const trackClassName = cn(
    "exits-segmented",
    "exits-appearance__segment",
    fitContent && "exits-segmented--fit",
    minSegmentWidthPx != null && "exits-segmented--equal-min",
  );

  const trackStyle = {
    gridTemplateColumns: `repeat(${columns}, ${columnTrack})`,
    ...(minSegmentWidthPx != null
      ? ({ "--exits-seg-min": `${minSegmentWidthPx}px` } as CSSProperties)
      : {}),
  } satisfies CSSProperties;

  return (
    <div
      className={cn("exits-appearance__field", className)}
      data-slot="exits-segmented-control"
    >
      <div
        className={cn("exits-appearance__label", hideLabel && "sr-only")}
        id={groupId}
      >
        {label}
      </div>
      {hint && !hideLabel ? <p className="exits-appearance__hint">{hint}</p> : null}
      {fitContent && overflowChevrons ? (
        <ExitsTabOverflow
          chevrons={overflowChevrons}
          activeScroll
          testId={`${groupId}-overflow`}
          className="exits-segmented-overflow"
        >
          {({ viewportRef, viewportClassName }) => (
            <div
              ref={viewportRef}
              className={cn(trackClassName, viewportClassName)}
              role="radiogroup"
              aria-labelledby={groupId}
              data-appearance={appearance}
              data-shape={shape}
              data-size={size}
              data-selection-motion={selectionMotion}
              data-hover-motion={hoverMotion}
              style={trackStyle}
            >
              {renderSegments()}
            </div>
          )}
        </ExitsTabOverflow>
      ) : (
        <div
          className={trackClassName}
          role="radiogroup"
          aria-labelledby={groupId}
          data-appearance={appearance}
          data-shape={shape}
          data-size={size}
          data-selection-motion={selectionMotion}
          data-hover-motion={hoverMotion}
          style={trackStyle}
        >
          {renderSegments()}
        </div>
      )}
    </div>
  );
}

import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { exitsMenuTransition } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";

export type ExitsSegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

export type ExitsSegmentedControlProps<T extends string> = {
  label: string;
  value: T;
  options: ExitsSegmentOption<T>[];
  onChange: (value: T) => void;
  hint?: string;
  /** Stable id fragment for a11y + layoutId (defaults from label). */
  id?: string;
  className?: string;
  /** Keep label for a11y but hide it visually (carousel / compact chrome). */
  hideLabel?: boolean;
  /** Hug content width instead of equal fill columns (compact heading switch). */
  fitContent?: boolean;
};

/**
 * ExItS 2030 segmented control — solid primary selected state + sliding pill.
 * Track / button / indicator radii follow `--exs-radius-button`.
 * Styles: `.exits-appearance__segment*` under ExItS 2030 design-system.
 */
export function ExitsSegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  id,
  className,
  hideLabel = false,
  fitContent = false,
}: ExitsSegmentedControlProps<T>) {
  const groupId = id ?? `exits-seg-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const reduceMotion = useReducedMotion();
  const columns = Math.min(Math.max(options.length, 2), 5);
  const pillTransition = reduceMotion ? { duration: 0 } : exitsMenuTransition;
  const columnTrack = fitContent ? "max-content" : "minmax(0, 1fr)";

  return (
    <div className={cn("exits-appearance__field", className)} data-slot="exits-segmented-control">
      <div className={cn("exits-appearance__label", hideLabel && "sr-only")} id={groupId}>
        {label}
      </div>
      {hint && !hideLabel ? <p className="exits-appearance__hint">{hint}</p> : null}
      <div
        className="exits-appearance__segment"
        role="radiogroup"
        aria-labelledby={groupId}
        style={{ gridTemplateColumns: `repeat(${columns}, ${columnTrack})` }}
      >
        {options.map((option) => {
          const selected = value === option.value;
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.label}
              className={cn("exits-appearance__segment-btn", selected && "is-selected")}
              onClick={() => onChange(option.value)}
            >
              {selected ? (
                <motion.span
                  layoutId={`exits-seg-pill-${groupId}`}
                  className="exits-appearance__segment-pill"
                  transition={pillTransition}
                  aria-hidden
                />
              ) : null}
              <span className="exits-appearance__segment-label">
                {Icon ? <Icon className="size-3.5 shrink-0" aria-hidden /> : null}
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

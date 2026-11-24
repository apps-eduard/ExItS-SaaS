import { motion, useReducedMotion } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { exitsMenuTransition } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";

export type StudioSegmentOption<T extends string> = {
  value: T;
  label: string;
  icon?: LucideIcon;
};

type Props<T extends string> = {
  label: string;
  value: T;
  options: StudioSegmentOption<T>[];
  onChange: (value: T) => void;
  hint?: string;
  /** Stable id fragment for a11y + layoutId (defaults from label). */
  id?: string;
  className?: string;
};

/**
 * Design Studio segmented control — solid primary selected state + sliding pill.
 * Track / button / indicator radii follow `--exs-radius-button` (Appearance → Buttons).
 * Scoped styles: `.exits-appearance__segment*` under ExItS 2030 design-system.
 */
export function StudioSegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  id,
  className,
}: Props<T>) {
  const groupId = id ?? `appearance-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const reduceMotion = useReducedMotion();
  const columns = Math.min(Math.max(options.length, 2), 5);
  const pillTransition = reduceMotion ? { duration: 0 } : exitsMenuTransition;

  return (
    <div className={cn("exits-appearance__field", className)}>
      <div className="exits-appearance__label" id={groupId}>
        {label}
      </div>
      {hint ? <p className="exits-appearance__hint">{hint}</p> : null}
      <div
        className="exits-appearance__segment"
        role="radiogroup"
        aria-labelledby={groupId}
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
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

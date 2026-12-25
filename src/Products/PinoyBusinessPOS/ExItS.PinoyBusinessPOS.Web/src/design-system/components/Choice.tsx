import type { ReactNode } from "react";

export type ChoiceItem<T extends string> = { value: T; label: string; icon: ReactNode };

/** A few choices of which one is always on, drawn as icons with names for screen readers and as tooltips. */
export function Choice<T extends string>({
  name,
  label,
  items,
  value,
  onChange,
}: {
  name: string;
  label: string;
  items: readonly ChoiceItem<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const at = Math.max(0, items.findIndex((item) => item.value === value));
  return (
    <div role="radiogroup" aria-label={label} className="ds-choice">
      <span className="ds-choice-mark" aria-hidden style={{ transform: `translateX(${at * 100}%)` }} />
      {items.map((item) => (
        <label key={item.value} className="ds-choice-item" title={item.label}>
          <input
            type="radio"
            name={name}
            value={item.value}
            checked={item.value === value}
            aria-label={item.label}
            onChange={() => onChange(item.value)}
          />
          {item.icon}
        </label>
      ))}
    </div>
  );
}

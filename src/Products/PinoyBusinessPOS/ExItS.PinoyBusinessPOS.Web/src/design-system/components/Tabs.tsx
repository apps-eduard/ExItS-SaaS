import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

export type TabItem = { key: string; label: string; testId?: string };

/** Tabs (D-018). The mark travels to the open tab. Arrow keys, Home and End move between tabs. */
export function Tabs({
  items,
  activeKey,
  onChange,
  label,
  idBase,
}: {
  items: readonly TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  label: string;
  /** Tab ids are `${idBase}-${key}`, for the panel's aria-labelledby. The panel's id is `${idBase}-panel`. */
  idBase: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const node = list.current;
    if (!node) return;
    const measure = () => {
      const tab = node.querySelector<HTMLElement>('[aria-selected="true"]');
      if (tab && tab.offsetWidth > 0) setMark({ x: tab.offsetLeft, width: tab.offsetWidth });
    };
    measure();
    // The words change width when the typeface arrives or the text size changes.
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    for (const tab of node.querySelectorAll('[role="tab"]')) watch.observe(tab);
    return () => watch.disconnect();
  }, [activeKey, items.length]);

  function handleKey(event: KeyboardEvent) {
    const at = items.findIndex((item) => item.key === activeKey);
    const next =
      event.key === "ArrowRight" ? (at + 1) % items.length
      : event.key === "ArrowLeft" ? (at - 1 + items.length) % items.length
      : event.key === "Home" ? 0
      : event.key === "End" ? items.length - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    onChange(items[next].key);
    list.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div ref={list} role="tablist" aria-label={label} className="ds-tabs" onKeyDown={handleKey}>
      {items.map((item) => {
        const selected = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            id={`${idBase}-${item.key}`}
            aria-selected={selected}
            aria-controls={selected ? `${idBase}-panel` : undefined}
            tabIndex={selected ? 0 : -1}
            className="ds-tab"
            data-testid={item.testId}
            onClick={() => onChange(item.key)}
          >
            {item.label}
          </button>
        );
      })}
      <span
        className="ds-tabs-mark"
        aria-hidden
        style={mark ? { width: mark.width, transform: `translateX(${mark.x}px)` } : { opacity: 0 }}
      />
    </div>
  );
}

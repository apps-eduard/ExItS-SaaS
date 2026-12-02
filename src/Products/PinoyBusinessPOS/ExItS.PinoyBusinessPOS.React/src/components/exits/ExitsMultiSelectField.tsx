"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, X } from "lucide-react";
import { Checkbox } from "@/components/shadcn/checkbox";
import {
  ExitsDropdownHoverGlide,
  ExitsDropdownHoverGlideItem,
  EXITS_DROPDOWN_OPTION_BASE_CLASS,
} from "@/components/exits/ExitsDropdownHoverGlide";
import { ExitsFieldTrigger } from "@/components/exits/ExitsFieldTrigger";
import type { ExitsFieldTriggerSize } from "@/components/exits/exits-field-trigger";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { DROPDOWN_PANEL_SIDE_OFFSET_PX } from "@/features/ui-standards/dropdown-panel-global-default";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { cn } from "@/lib/utils";

export type ExitsMultiSelectOption<T extends string = string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

export type ExitsMultiSelectFieldProps<T extends string = string> = {
  value?: ReadonlyArray<T>;
  defaultValue?: ReadonlyArray<T>;
  options: ReadonlyArray<ExitsMultiSelectOption<T>>;
  onChange?: (value: T[]) => void;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  /** Same size ladder as SelectTrigger (sm 36 · default 40 · lg 48). */
  size?: ExitsFieldTriggerSize;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

/**
 * ExItS 2030 multi-select — Popover + Checkbox (shared shadcn).
 * Searchable: integrated filter in the field (autofocus) — not a panel textbox.
 */
export function ExitsMultiSelectField<T extends string = string>({
  value: valueProp,
  defaultValue = [],
  options,
  onChange,
  placeholder = "Select…",
  searchable = true,
  searchPlaceholder = "Search…",
  disabled = false,
  invalid = false,
  size = "default",
  id,
  className,
  "aria-label": ariaLabel,
  "data-testid": testId = "exits-multi-select",
}: ExitsMultiSelectFieldProps<T>) {
  const reduceMotion = useExitsReducedMotion();
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<T[]>([...defaultValue]);
  const [query, setQuery] = useState("");

  const selected = valueProp ? [...valueProp] : uncontrolled;

  const setSelected = (next: T[]) => {
    if (valueProp === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLocaleLowerCase().includes(q));
  }, [options, query]);

  const labelByValue = useMemo(() => {
    const map = new Map<string, string>();
    for (const o of options) map.set(o.value, o.label);
    return map;
  }, [options]);

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length === 1
        ? (labelByValue.get(selected[0]) ?? selected[0])
        : `${selected.length} selected`;

  useEffect(() => {
    if (!open || !searchable) return;
    const t = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open, searchable]);

  const closeWithoutCommit = () => {
    setOpen(false);
    setQuery("");
  };

  const toggle = (v: T) => {
    if (selected.includes(v)) {
      setSelected(selected.filter((x) => x !== v));
    } else {
      setSelected([...selected, v]);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <ExitsFieldTrigger
          id={id}
          size={size}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-label={ariaLabel}
          aria-expanded={open}
          data-testid={testId}
          data-searchable={searchable ? "true" : undefined}
          className={cn(
            selected.length === 0 && !open && "text-muted-foreground",
            className,
          )}
        >
          {searchable && open ? (
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  closeWithoutCommit();
                  return;
                }
                e.stopPropagation();
              }}
              placeholder={searchPlaceholder}
              className="min-w-0 flex-1 bg-transparent text-start text-sm outline-none placeholder:text-muted-foreground"
              data-testid={
                testId ? `${testId}-search` : "exits-multi-select-search"
              }
              autoComplete="off"
            />
          ) : (
            <span className="min-w-0 flex-1 truncate text-start">{summary}</span>
          )}
          <span className="flex shrink-0 items-center gap-1">
            {selected.length > 0 && !(searchable && open) ? (
              <span
                role="button"
                tabIndex={-1}
                className="rounded p-0.5 hover:bg-muted"
                aria-label="Clear selection"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelected([]);
                }}
              >
                <X className="size-3.5 opacity-70" aria-hidden />
              </span>
            ) : null}
            <motion.span
              aria-hidden
              animate={reduceMotion ? undefined : { rotate: open ? 180 : 0 }}
              transition={exitsTween.fast}
              className="inline-flex"
            >
              <ChevronDown className="size-4 opacity-50" />
            </motion.span>
          </span>
        </ExitsFieldTrigger>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          "exits-field-menu w-[var(--radix-popover-trigger-width)] overflow-hidden p-0",
          "bg-[var(--exs-field-surface,var(--exs-popover,var(--popover)))]",
        )}
        align="start"
        side="bottom"
        sideOffset={DROPDOWN_PANEL_SIDE_OFFSET_PX}
        onOpenAutoFocus={(e) => {
          if (searchable) e.preventDefault();
        }}
        onEscapeKeyDown={() => setQuery("")}
      >
        <ExitsDropdownHoverGlide
          className="max-h-56 overflow-auto p-1.5"
          enabled={filtered.length > 0}
        >
          <ul
            className="space-y-0.5"
            role="listbox"
            aria-multiselectable
          >
            {filtered.length === 0 ? (
              <li className="px-2 py-3 text-center text-sm text-muted-foreground">
                No matches
              </li>
            ) : (
              filtered.map((opt) => {
                const checked = selected.includes(opt.value);
                return (
                  <li key={opt.value}>
                    <ExitsDropdownHoverGlideItem
                      value={opt.value}
                      disabled={opt.disabled}
                    >
                      <label
                        className={cn(
                          EXITS_DROPDOWN_OPTION_BASE_CLASS,
                          "cursor-pointer",
                          opt.disabled && "pointer-events-none opacity-50",
                          checked && "font-medium text-foreground",
                        )}
                      >
                        <Checkbox
                          checked={checked}
                          disabled={opt.disabled}
                          onCheckedChange={() => toggle(opt.value)}
                          aria-label={opt.label}
                        />
                        <span className="flex-1 truncate">{opt.label}</span>
                      </label>
                    </ExitsDropdownHoverGlideItem>
                  </li>
                );
              })
            )}
          </ul>
        </ExitsDropdownHoverGlide>
      </PopoverContent>
    </Popover>
  );
}

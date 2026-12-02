"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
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

export type ExitsComboboxOption<T extends string = string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

export type ExitsComboboxProps<T extends string = string> = {
  value?: T | null;
  defaultValue?: T | null;
  options: ReadonlyArray<ExitsComboboxOption<T>>;
  onChange?: (value: T | null) => void;
  /** When true, free-text values not in the list are allowed (creatable). */
  creatable?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: ExitsFieldTriggerSize;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

/**
 * Searchable Combobox — integrated search in the field (not a panel textbox).
 * Autofocus on open · filter · select closes · Escape discards draft query.
 */
export function ExitsCombobox<T extends string = string>({
  value: valueProp,
  defaultValue = null,
  options,
  onChange,
  creatable = false,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyLabel = "No matches",
  disabled = false,
  invalid = false,
  size = "default",
  id,
  className,
  "aria-label": ariaLabel,
  "data-testid": testId = "exits-combobox",
}: ExitsComboboxProps<T>) {
  const reduceMotion = useExitsReducedMotion();
  const glideId = useId();
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<T | null>(defaultValue);
  const [query, setQuery] = useState("");

  const value = valueProp !== undefined ? valueProp : uncontrolled;

  const setValue = (next: T | null) => {
    if (valueProp === undefined) setUncontrolled(next);
    onChange?.(next);
  };

  const selectedLabel =
    value == null
      ? null
      : (options.find((o) => o.value === value)?.label ?? String(value));

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLocaleLowerCase().includes(q));
  }, [options, query]);

  const canCreate =
    creatable &&
    query.trim().length > 0 &&
    !options.some(
      (o) =>
        o.label.toLocaleLowerCase() === query.trim().toLocaleLowerCase() ||
        o.value === query.trim(),
    );

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  const closeWithoutCommit = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (disabled) return;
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
          data-searchable="true"
          className={cn(
            !selectedLabel && !open && "text-muted-foreground",
            className,
          )}
        >
          {open ? (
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
              aria-autocomplete="list"
              data-testid={`${testId}-search`}
              autoComplete="off"
            />
          ) : (
            <span className="min-w-0 flex-1 truncate text-start">
              {selectedLabel ?? placeholder}
            </span>
          )}
          <motion.span
            aria-hidden
            animate={reduceMotion ? undefined : { rotate: open ? 180 : 0 }}
            transition={exitsTween.fast}
            className="inline-flex shrink-0"
          >
            <ChevronDown className="size-4 opacity-50" />
          </motion.span>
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
        onOpenAutoFocus={(e) => e.preventDefault()}
        onEscapeKeyDown={() => setQuery("")}
      >
        <ExitsDropdownHoverGlide
          className="max-h-56 overflow-auto p-1.5"
          enabled={filtered.length > 0 || canCreate}
        >
          <ul className="space-y-0.5" role="listbox" data-glide={glideId}>
            {canCreate ? (
              <li>
                <ExitsDropdownHoverGlideItem value="__create__">
                  <button
                    type="button"
                    className={EXITS_DROPDOWN_OPTION_BASE_CLASS}
                    onClick={() => {
                      const created = query.trim() as T;
                      setValue(created);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    Create “{query.trim()}”
                  </button>
                </ExitsDropdownHoverGlideItem>
              </li>
            ) : null}
            {filtered.length === 0 && !canCreate ? (
              <li className="px-2 py-3 text-center text-sm text-muted-foreground">
                {emptyLabel}
              </li>
            ) : (
              filtered.map((opt) => {
                const isSelected = value === opt.value;
                return (
                  <li key={opt.value}>
                    <ExitsDropdownHoverGlideItem
                      value={opt.value}
                      disabled={opt.disabled}
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        className={cn(
                          EXITS_DROPDOWN_OPTION_BASE_CLASS,
                          opt.disabled && "opacity-50",
                        )}
                        onClick={() => {
                          setValue(opt.value);
                          setOpen(false);
                          setQuery("");
                        }}
                      >
                        <span className="flex-1 truncate">{opt.label}</span>
                        <span className="inline-flex size-3.5 items-center justify-center text-primary">
                          <AnimatePresence initial={false}>
                            {isSelected ? (
                              <motion.span
                                key="check"
                                initial={
                                  reduceMotion
                                    ? false
                                    : { opacity: 0, scale: 0.6 }
                                }
                                animate={{ opacity: 1, scale: 1 }}
                                exit={
                                  reduceMotion
                                    ? undefined
                                    : { opacity: 0, scale: 0.6 }
                                }
                                transition={exitsTween.fast}
                                className="inline-flex text-primary"
                              >
                                <Check
                                  className="size-3.5 text-primary"
                                  aria-hidden
                                />
                              </motion.span>
                            ) : null}
                          </AnimatePresence>
                        </span>
                      </button>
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

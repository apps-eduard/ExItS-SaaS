"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { CountBadge } from "@/components/exits/CountChip";
import {
  EXITS_SELECT_TRIGGER_CLASS,
  type ExitsSelectOption,
} from "@/components/exits/ExitsSelect";
import {
  ExitsDropdownHoverGlide,
  ExitsDropdownHoverGlideItem,
  EXITS_DROPDOWN_OPTION_BASE_CLASS,
} from "@/components/exits/ExitsDropdownHoverGlide";
import { ExitsFieldTrigger } from "@/components/exits/ExitsFieldTrigger";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { DROPDOWN_PANEL_SIDE_OFFSET_PX } from "@/features/ui-standards/dropdown-panel-global-default";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { cn } from "@/lib/cn";

export type ExitsMultiSelectProps<T extends string = string> = {
  value: ReadonlyArray<T>;
  options: ReadonlyArray<ExitsSelectOption<T>>;
  onChange: (value: T[]) => void;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  triggerClassName?: string;
  menuLabel?: string;
  placeholder?: string;
  searchable?: boolean;
  /**
   * @deprecated Integrated field search is used when `searchable`. Kept for API compat.
   */
  searchField?: boolean;
  searchPlaceholder?: string;
  /** When false, hide Select all (empty selection already means “all”). Default true. */
  showSelectAll?: boolean;
  selectAllLabel?: string;
  clearAllLabel?: string;
  /**
   * `labels` — show option label when one selected (legacy).
   * `count` — always compact “placeholder · N” via selectedCountLabel (large option sets).
   */
  triggerMode?: "labels" | "count";
  selectedCountLabel?: (count: number) => string;
  testId?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

/**
 * Multi-select listbox — Field Foundation trigger + Animate UI Dropdown + Hover Glide.
 * Same closed chrome as ExitsSelect (opaque solid · 40px · Auto shape).
 */
export function ExitsMultiSelect<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
  invalid = false,
  id,
  className,
  triggerClassName,
  menuLabel,
  placeholder = "Select…",
  searchable = false,
  searchField: _searchField = false,
  searchPlaceholder = "Search…",
  showSelectAll = true,
  selectAllLabel = "Select all",
  clearAllLabel = "Clear",
  triggerMode = "labels",
  selectedCountLabel = (count) => `${count} selected`,
  testId,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ExitsMultiSelectProps<T>) {
  const reduceMotion = useExitsReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement | null>(null);
  const selected = useMemo(() => new Set(value), [value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) {
      return options;
    }
    return options.filter((option) => option.label.toLocaleLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open || !searchable) return;
    const t = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open, searchable]);

  const closeWithoutCommit = () => {
    setOpen(false);
    setQuery("");
  };

  const allSelected =
    options.length > 0 && options.every((option) => selected.has(option.value));
  const noneSelected = value.length === 0;

  const triggerText =
    value.length === 0
      ? placeholder
      : triggerMode === "count"
        ? selectedCountLabel(value.length)
        : value.length === 1
          ? (options.find((o) => o.value === value[0])?.label ?? value[0])
          : selectedCountLabel(value.length);

  function toggle(next: T) {
    if (selected.has(next)) {
      onChange(value.filter((item) => item !== next));
      return;
    }
    onChange([...value, next]);
  }

  return (
    <div className={cn("w-full min-w-0", className)}>
      <DropdownMenu
        open={open && !disabled}
        onOpenChange={(next) => {
          if (disabled) return;
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <DropdownMenuTrigger asChild>
          <ExitsFieldTrigger
            id={id}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-label={ariaLabel ?? menuLabel}
            aria-labelledby={ariaLabelledBy}
            aria-haspopup="menu"
            aria-expanded={open && !disabled}
            data-testid={testId}
            data-searchable={searchable ? "true" : undefined}
            className={cn(
              EXITS_SELECT_TRIGGER_CLASS,
              invalid && "border-destructive",
              triggerClassName,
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
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-start",
                  noneSelected && "text-muted-foreground",
                )}
              >
                {triggerText}
              </span>
            )}
            <motion.span
              aria-hidden
              animate={reduceMotion ? undefined : { rotate: open ? 180 : 0 }}
              transition={exitsTween.fast}
              className="inline-flex shrink-0"
            >
              <ChevronDown className="size-[1.125rem] opacity-50" />
            </motion.span>
          </ExitsFieldTrigger>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          side="bottom"
          sideOffset={DROPDOWN_PANEL_SIDE_OFFSET_PX}
          collisionPadding={8}
          className={cn(
            "exits-field-menu p-0",
            "w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)]",
            "bg-[var(--exs-field-surface,var(--exs-popover,var(--popover)))]",
          )}
          data-testid={testId ? `${testId}-menu` : "exits-multi-select-menu"}
          aria-label={menuLabel ?? ariaLabel}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={() => setQuery("")}
        >
          <div className="flex gap-1 border-b border-border px-1.5 py-1.5" role="group">
            {showSelectAll ? (
              <button
                type="button"
                className={cn(
                  EXITS_DROPDOWN_OPTION_BASE_CLASS,
                  "h-8 flex-1 justify-center text-xs font-medium",
                  allSelected && "opacity-50",
                )}
                disabled={allSelected}
                data-testid={testId ? `${testId}-select-all` : undefined}
                onClick={() => {
                  onChange(options.filter((o) => !o.disabled).map((o) => o.value));
                }}
              >
                {selectAllLabel}
              </button>
            ) : null}
            <button
              type="button"
              className={cn(
                EXITS_DROPDOWN_OPTION_BASE_CLASS,
                "h-8 flex-1 justify-center text-xs font-medium",
                noneSelected && "opacity-50",
              )}
              disabled={noneSelected}
              data-testid={testId ? `${testId}-clear` : undefined}
              onClick={() => onChange([])}
            >
              {clearAllLabel}
            </button>
          </div>
          <ExitsDropdownHoverGlide
            className="max-h-56 overflow-auto p-1.5"
            enabled={filtered.length > 0}
          >
            <ul className="space-y-0.5" role="group">
              {filtered.length === 0 ? (
                <li className="px-2 py-3 text-center text-sm text-muted-foreground">
                  No matches
                </li>
              ) : (
                filtered.map((option) => {
                  const checked = selected.has(option.value);
                  return (
                    <li key={option.value}>
                      <ExitsDropdownHoverGlideItem
                        value={option.value}
                        disabled={option.disabled}
                      >
                        <button
                          type="button"
                          role="menuitemcheckbox"
                          aria-checked={checked}
                          disabled={option.disabled}
                          className={cn(
                            EXITS_DROPDOWN_OPTION_BASE_CLASS,
                            option.disabled && "opacity-50",
                            checked && "font-medium text-foreground",
                          )}
                          data-testid={
                            testId ? `${testId}-option-${option.value}` : undefined
                          }
                          onClick={() => {
                            if (!option.disabled) toggle(option.value);
                          }}
                        >
                          <span className="inline-flex size-3.5 shrink-0 items-center justify-center text-primary">
                            <AnimatePresence initial={false}>
                              {checked ? (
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
                                    strokeWidth={2.5}
                                    aria-hidden
                                  />
                                </motion.span>
                              ) : null}
                            </AnimatePresence>
                          </span>
                          <span className="min-w-0 flex-1 truncate text-start">
                            {option.label}
                          </span>
                          {option.count != null ? (
                            <CountBadge
                              count={option.count}
                              tone={checked ? "primary" : "neutral"}
                            />
                          ) : null}
                        </button>
                      </ExitsDropdownHoverGlideItem>
                    </li>
                  );
                })
              )}
            </ul>
          </ExitsDropdownHoverGlide>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

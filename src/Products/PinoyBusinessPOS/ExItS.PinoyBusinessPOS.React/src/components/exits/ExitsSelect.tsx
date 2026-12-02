"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import {
  ExitsDropdownHoverGlide,
  ExitsDropdownHoverGlideItem,
  EXITS_DROPDOWN_OPTION_BASE_CLASS,
} from "@/components/exits/ExitsDropdownHoverGlide";
import { ExitsFieldTrigger } from "@/components/exits/ExitsFieldTrigger";
import { exitsFieldTriggerClassName } from "@/components/exits/exits-field-trigger";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { DROPDOWN_PANEL_SIDE_OFFSET_PX } from "@/features/ui-standards/dropdown-panel-global-default";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import type { ExitsShapeProp } from "@/lib/design/exits-token-inheritance";
import { cn } from "@/lib/cn";

export type ExitsSelectOption<T extends string = string> = {
  value: T;
  label: string;
  disabled?: boolean;
  /** Optional secondary count (e.g. category product totals). `0` renders; omit when unknown. */
  count?: number | null;
};

export type ExitsSelectProps<T extends string = string> = {
  value: T;
  options: ReadonlyArray<ExitsSelectOption<T>>;
  onChange: (value: T) => void;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  triggerClassName?: string;
  menuLabel?: string;
  /**
   * Integrated search in the Select field (not a second textbox in the panel).
   * When open, the trigger becomes a filterable input with autofocus.
   */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyLabel?: string;
  placeholder?: string;
  /** Auto (default) inherits Preferences Field Shape. */
  shape?: ExitsShapeProp;
  testId?: string;
  dataset?: Record<string, string>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export const EXITS_SELECT_TRIGGER_CLASS = exitsFieldTriggerClassName({
  className: "w-full",
});

/**
 * Themed single-select — Field Foundation trigger + Animate UI Dropdown + Hover Glide.
 * Searchable: type in the original field; panel lists filtered options only.
 */
export function ExitsSelect<T extends string>({
  value,
  options,
  onChange,
  disabled = false,
  invalid = false,
  id,
  className,
  triggerClassName,
  menuLabel,
  searchable = false,
  searchPlaceholder = "Search…",
  emptyLabel = "No matches",
  placeholder = "",
  shape = "auto",
  testId,
  dataset,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ExitsSelectProps<T>) {
  const reduceMotion = useExitsReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement | null>(null);
  const selected = options.find((option) => option.value === value);
  const label = selected?.label ?? (value || placeholder);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return options;
    return options.filter((option) =>
      option.label.toLocaleLowerCase().includes(q),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open || !searchable) return;
    const id = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open, searchable]);

  const closeWithoutCommit = () => {
    setOpen(false);
    setQuery("");
  };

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
            shape={shape}
            aria-invalid={invalid || undefined}
            aria-label={ariaLabel ?? menuLabel}
            aria-labelledby={ariaLabelledBy}
            aria-haspopup="listbox"
            aria-expanded={open && !disabled}
            data-testid={testId}
            data-searchable={searchable ? "true" : undefined}
            className={cn(
              "w-full",
              invalid && "border-destructive",
              triggerClassName,
            )}
            onKeyDown={(e) => {
              if (!searchable || !open) return;
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                closeWithoutCommit();
              }
            }}
            {...Object.fromEntries(
              Object.entries(dataset ?? {}).map(([key, entry]) => [
                `data-${key}`,
                entry,
              ]),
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
                  }
                  /* Keep arrows / Enter for menu; don't close on typing keys */
                  e.stopPropagation();
                }}
                placeholder={searchPlaceholder || placeholder || "Search…"}
                className="min-w-0 flex-1 bg-transparent text-start text-sm outline-none placeholder:text-muted-foreground"
                aria-autocomplete="list"
                aria-controls={testId ? `${testId}-menu` : undefined}
                data-testid={testId ? `${testId}-search` : "exits-select-search"}
                autoComplete="off"
              />
            ) : (
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-start",
                  !selected && placeholder ? "text-muted-foreground" : undefined,
                )}
              >
                {label}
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
          data-testid={testId ? `${testId}-menu` : "exits-select-menu"}
          aria-label={menuLabel ?? ariaLabel}
          onCloseAutoFocus={(e) => {
            /* Keep focus restoration predictable after Escape */
            if (searchable) e.preventDefault();
          }}
          onEscapeKeyDown={() => {
            setQuery("");
          }}
        >
          <ExitsDropdownHoverGlide
            className="max-h-56 overflow-auto p-1.5"
            enabled={filtered.length > 0}
          >
            <ul className="space-y-0.5" role="listbox">
              {filtered.length === 0 ? (
                <li className="px-2 py-3 text-center text-sm text-muted-foreground">
                  {emptyLabel}
                </li>
              ) : (
                filtered.map((option) => {
                  const checked = option.value === value;
                  const optionKey = option.value || "__empty__";
                  return (
                    <li key={optionKey}>
                      <ExitsDropdownHoverGlideItem
                        value={optionKey}
                        disabled={option.disabled}
                      >
                        <button
                          type="button"
                          role="option"
                          aria-selected={checked}
                          disabled={option.disabled}
                          className={cn(
                            EXITS_DROPDOWN_OPTION_BASE_CLASS,
                            option.disabled && "opacity-50",
                          )}
                          data-testid={
                            testId
                              ? `${testId}-option-${optionKey}`
                              : undefined
                          }
                          onClick={() => {
                            if (option.disabled) return;
                            onChange(option.value);
                            setOpen(false);
                            setQuery("");
                          }}
                        >
                          <span className="min-w-0 flex-1 truncate text-start">
                            {option.label}
                          </span>
                          {typeof option.count === "number" ? (
                            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                              {option.count}
                            </span>
                          ) : null}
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

"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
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
  id?: string;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

/**
 * ExItS 2030 combobox / autocomplete — Popover + filterable list.
 * Controlled and uncontrolled. Optional creatable free text.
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
  id,
  className,
  "aria-label": ariaLabel,
  "data-testid": testId = "exits-combobox",
}: ExitsComboboxProps<T>) {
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

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-label={ariaLabel}
          aria-expanded={open}
          data-testid={testId}
          className={cn(
            "h-9 w-full justify-between font-normal",
            !selectedLabel && "text-muted-foreground",
            className,
          )}
        >
          <span className="truncate">{selectedLabel ?? placeholder}</span>
          <ChevronsUpDown className="size-4 opacity-50" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-2" align="start">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="mb-2 h-8"
          aria-label={searchPlaceholder}
          autoFocus
        />
        <ul className="max-h-56 space-y-0.5 overflow-auto" role="listbox">
          {canCreate ? (
            <li>
              <button
                type="button"
                className="flex w-full items-center rounded-md px-2 py-1.5 text-left text-sm hover:bg-[var(--exs-state-hover)]"
                onClick={() => {
                  const created = query.trim() as T;
                  setValue(created);
                  setOpen(false);
                  setQuery("");
                }}
              >
                Create “{query.trim()}”
              </button>
            </li>
          ) : null}
          {filtered.length === 0 && !canCreate ? (
            <li className="px-2 py-3 text-center text-sm text-muted-foreground">
              {emptyLabel}
            </li>
          ) : (
            filtered.map((opt) => {
              const selected = value === opt.value;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    disabled={opt.disabled}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-[var(--exs-state-hover)]",
                      opt.disabled && "opacity-50",
                      selected && "bg-[var(--exs-state-selected)]",
                    )}
                    onClick={() => {
                      setValue(opt.value);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    <span className="flex-1 truncate">{opt.label}</span>
                    {selected ? (
                      <Check className="size-3.5 text-primary" aria-hidden />
                    ) : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

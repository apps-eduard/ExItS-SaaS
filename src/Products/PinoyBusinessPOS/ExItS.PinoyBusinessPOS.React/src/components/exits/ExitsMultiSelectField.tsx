"use client";

import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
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
  id?: string;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

/**
 * ExItS 2030 multi-select — Popover + Checkbox (shared shadcn).
 * Empty selection means “none selected” at the field level; product filters
 * may still treat empty as “all” when wiring tables.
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
  id,
  className,
  "aria-label": ariaLabel,
  "data-testid": testId = "exits-multi-select",
}: ExitsMultiSelectFieldProps<T>) {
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
            selected.length === 0 && "text-muted-foreground",
            className,
          )}
        >
          <span className="truncate">{summary}</span>
          <span className="flex items-center gap-1">
            {selected.length > 0 ? (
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
            <ChevronsUpDown className="size-4 opacity-50" aria-hidden />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-2" align="start">
        {searchable ? (
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="mb-2 h-8"
            aria-label={searchPlaceholder}
          />
        ) : null}
        <ul className="max-h-56 space-y-1 overflow-auto" role="listbox" aria-multiselectable>
          {filtered.length === 0 ? (
            <li className="px-2 py-3 text-center text-sm text-muted-foreground">
              No matches
            </li>
          ) : (
            filtered.map((opt) => {
              const checked = selected.includes(opt.value);
              return (
                <li key={opt.value}>
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-[var(--exs-state-hover)]",
                      opt.disabled && "pointer-events-none opacity-50",
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={opt.disabled}
                      onCheckedChange={() => toggle(opt.value)}
                      aria-label={opt.label}
                    />
                    <span className="flex-1 truncate">{opt.label}</span>
                    {checked ? (
                      <Check className="size-3.5 text-primary" aria-hidden />
                    ) : null}
                  </label>
                </li>
              );
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

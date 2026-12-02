"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/shadcn/input";
import {
  SEARCH_CLEAR_GLOBAL_COLOR,
  SEARCH_CLEAR_GLOBAL_ICON_SIZE,
  SEARCH_CLEAR_GLOBAL_STROKE,
} from "@/features/ui-standards/search-clear-global-default";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-embedded-search.css";

export type ExitsEmbeddedSearchInputProps = {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  clearable?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  inputClassName?: string;
  "aria-label"?: string;
  "data-testid"?: string;
};

/**
 * Minimal search for dropdown menus (Select / Multi-select / Combobox).
 * Soft neutral fill · 36px · 8px inset · 8px radius · one custom clear.
 * Standalone form fields keep Signature Accent Edge via ExitsSearchInput / Input.
 */
export function ExitsEmbeddedSearchInput({
  value,
  defaultValue = "",
  onChange,
  onClear,
  placeholder = "Search…",
  clearable = true,
  autoFocus = false,
  disabled = false,
  id,
  className,
  inputClassName,
  "aria-label": ariaLabel,
  "data-testid": testId = "exits-embedded-search",
}: ExitsEmbeddedSearchInputProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? String(value ?? "") : inner;
  const showClear = clearable && current.length > 0 && !disabled;

  const setValue = (next: string) => {
    if (!controlled) setInner(next);
    onChange?.(next);
  };

  return (
    <div
      data-slot="exits-embedded-search"
      data-testid={testId}
      className={cn(className)}
    >
      <div className="exits-embedded-search__shell">
        <Search
          className="pointer-events-none absolute start-2.5 top-1/2 z-[1] size-[16px] -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id={id}
          type="text"
          inputMode="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          role="searchbox"
          size="sm"
          focusMotion="none"
          disabled={disabled}
          autoFocus={autoFocus}
          value={controlled ? value : undefined}
          defaultValue={controlled ? undefined : defaultValue}
          placeholder={placeholder}
          aria-label={ariaLabel ?? placeholder}
          data-testid={testId ? `${testId}-input` : undefined}
          onChange={(event) => setValue(event.target.value)}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
          className={cn(
            "h-9 !border-0 !bg-transparent !shadow-none",
            "rounded-[var(--exs-radius-option,0.5rem)]",
            "hover:!border-transparent dark:!bg-transparent",
            "focus-visible:!border-transparent focus-visible:!ring-0 focus-visible:!shadow-none",
            "ps-9",
            showClear && "pe-9",
            inputClassName,
          )}
        />
        {showClear ? (
          <button
            type="button"
            className={cn(
              "absolute end-1.5 top-1/2 z-[1] inline-flex size-6 -translate-y-1/2 items-center justify-center",
              "rounded-[var(--exs-radius-option,0.5rem)]",
              "hover:text-foreground",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            )}
            style={{ color: SEARCH_CLEAR_GLOBAL_COLOR }}
            aria-label="Clear search"
            data-testid={testId ? `${testId}-clear` : undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              setValue("");
              onClear?.();
            }}
          >
            <X
              style={{ width: SEARCH_CLEAR_GLOBAL_ICON_SIZE, height: SEARCH_CLEAR_GLOBAL_ICON_SIZE }}
              strokeWidth={SEARCH_CLEAR_GLOBAL_STROKE}
              aria-hidden
            />
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** @deprecated Prefer EXITS_DROPDOWN_OPTION_BASE_CLASS + ExitsDropdownHoverGlide. */
export const EXITS_DROPDOWN_OPTION_CLASS =
  "flex h-9 min-h-9 w-full items-center gap-2 rounded-[var(--exs-radius-option,0.5rem)] px-2 text-left text-sm outline-none " +
  "focus-visible:outline-none";

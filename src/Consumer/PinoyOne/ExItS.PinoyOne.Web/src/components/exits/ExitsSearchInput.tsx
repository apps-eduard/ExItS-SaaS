import * as React from "react";
import { Search, X } from "lucide-react";
import { Input, type InputProps } from "@/components/shadcn/input";
import { cn } from "@/lib/utils";

export type ExitsSearchInputProps = Omit<InputProps, "type"> & {
  /** Clear button when value is non-empty. Default true. */
  clearable?: boolean;
  onClear?: () => void;
};

/**
 * ExItS 2030 search field — shared Input + search glyph (+ optional clear).
 * Prefer this over ad-hoc Input compositions in 2030 surfaces.
 */
export function ExitsSearchInput({
  className,
  clearable = true,
  onClear,
  value,
  defaultValue,
  onChange,
  ...props
}: ExitsSearchInputProps) {
  const [inner, setInner] = React.useState(
    () => (typeof defaultValue === "string" ? defaultValue : ""),
  );
  const controlled = value !== undefined;
  const current = controlled ? String(value ?? "") : inner;
  const showClear = clearable && current.length > 0;

  return (
    <div className={cn("relative w-full", className)} data-slot="exits-search-input">
      <Search
        className="pointer-events-none absolute start-3 top-1/2 z-[1] size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={controlled ? value : undefined}
        defaultValue={controlled ? undefined : defaultValue}
        onChange={(event) => {
          if (!controlled) setInner(event.target.value);
          onChange?.(event);
        }}
        className={cn("ps-10", showClear && "pe-9")}
        {...props}
      />
      {showClear ? (
        <button
          type="button"
          className="absolute end-2 top-1/2 z-[1] inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/45"
          aria-label="Clear search"
          onClick={() => {
            if (!controlled) setInner("");
            onClear?.();
            onChange?.({
              target: { value: "" },
            } as React.ChangeEvent<HTMLInputElement>);
          }}
        >
          <X className="size-3.5" strokeWidth={3} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

import type { ReactNode } from "react";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { cn } from "@/lib/utils";

export type InheritSource = "auto" | "custom";

type StudioInheritControlProps<T extends string> = {
  title: string;
  source: InheritSource;
  onSourceChange: (source: InheritSource) => void;
  /** Shown when Auto — the live global / inherited value. */
  resolvedLabel: string;
  /** Custom value when source is custom. */
  customValue: T;
  onCustomValueChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
  testId?: string;
  hint?: ReactNode;
};

/**
 * Auto / Custom property editor for unified component playgrounds.
 * Does not clutter the live preview — status lives in the props panel only.
 */
export function StudioInheritControl<T extends string>({
  title,
  source,
  onSourceChange,
  resolvedLabel,
  customValue,
  onCustomValueChange,
  options,
  testId,
  hint,
}: StudioInheritControlProps<T>) {
  const auto = source === "auto";
  return (
    <div
      className="studio-inherit space-y-1.5"
      data-testid={testId}
      data-source={source}
    >
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs font-medium">{title}</Label>
        <div
          className="inline-flex rounded-md border border-border p-0.5 text-[0.65rem]"
          role="group"
          aria-label={`${title} source`}
        >
          <button
            type="button"
            className={cn(
              "rounded px-2 py-0.5",
              auto ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
            aria-pressed={auto}
            onClick={() => onSourceChange("auto")}
          >
            Auto
          </button>
          <button
            type="button"
            className={cn(
              "rounded px-2 py-0.5",
              !auto ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
            aria-pressed={!auto}
            onClick={() => onSourceChange("custom")}
          >
            Custom
          </button>
        </div>
      </div>
      {auto ? (
        <p className="m-0 text-[0.7rem] text-muted-foreground" data-testid={testId ? `${testId}-resolved` : undefined}>
          Resolved: <span className="text-foreground">{resolvedLabel}</span>
          <span className="block">Follows global Appearance settings.</span>
        </p>
      ) : (
        <Select
          value={customValue}
          onValueChange={(v) => onCustomValueChange(v as T)}
        >
          <SelectTrigger size="sm" aria-label={`${title} custom value`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {hint ? <div className="text-[0.65rem] text-muted-foreground">{hint}</div> : null}
    </div>
  );
}

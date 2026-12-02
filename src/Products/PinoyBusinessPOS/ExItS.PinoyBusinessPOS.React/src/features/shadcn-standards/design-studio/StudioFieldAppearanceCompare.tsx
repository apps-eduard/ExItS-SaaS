"use client";

import { useState, type ReactNode } from "react";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Textarea } from "@/components/shadcn/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { ExitsCombobox } from "@/components/exits/ExitsCombobox";
import { ExitsMultiSelectField } from "@/components/exits/ExitsMultiSelectField";
import { ExitsSearchInput } from "@/components/exits/ExitsSearchInput";
import { ExitsSelectField } from "@/components/exits/ExitsSelectField";
import { ExitsDatePicker } from "@/components/exits/date/ExitsDatePicker";
import { ExitsTimePicker } from "@/components/exits/date/ExitsTimePicker";
import type { ExitsTimeValue } from "@/components/exits/date/exits-date-utils";
import { FIELD_APPEARANCE_DEFAULT_COMMAND } from "@/features/ui-standards/field-appearance-global-default";
import { mapAppearanceToControlSize } from "@/lib/design/exits-token-inheritance";
import { useDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";

const STATUS = [
  { value: "open", label: "Open" },
  { value: "settled", label: "Settled" },
  { value: "shared", label: "Shared" },
] as const;

type FieldSize = "sm" | "default" | "lg";

function sizeFromStudio(size: string, density: string): FieldSize {
  const resolved = mapAppearanceToControlSize({
    size: size as "sm" | "md" | "lg",
    density: density as "compact" | "comfortable" | "spacious",
  });
  if (resolved === "sm" || resolved === "lg") return resolved;
  return "default";
}

/**
 * Side-by-side unified field appearance — real shared components.
 * Demonstrates identical closed chrome across Input · Select family · Date/Time · Textarea.
 */
export function StudioFieldAppearanceCompare() {
  const controls = useDesignStudioControls();
  const fieldSize = sizeFromStudio(controls.size, controls.density);
  const [text, setText] = useState("Ana Reyes");
  const [select, setSelect] = useState("open");
  const [search, setSearch] = useState<string | null>("open");
  const [multi, setMulti] = useState<string[]>(["open"]);
  const [combo, setCombo] = useState<string | null>("ana");
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 28));
  const [time, setTime] = useState<ExitsTimeValue | null>({
    hours: 14,
    minutes: 30,
  });

  const cells: { id: string; label: string; node: ReactNode }[] = [
    {
      id: "text",
      label: "Text",
      node: (
        <Input
          size={fieldSize}
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Text field"
          data-testid="studio-field-compare-text"
        />
      ),
    },
    {
      id: "number",
      label: "Number",
      node: (
        <Input
          type="number"
          size={fieldSize}
          defaultValue={42}
          aria-label="Number field"
          data-testid="studio-field-compare-number"
        />
      ),
    },
    {
      id: "password",
      label: "Password",
      node: (
        <Input
          type="password"
          size={fieldSize}
          defaultValue="secret"
          aria-label="Password field"
          data-testid="studio-field-compare-password"
        />
      ),
    },
    {
      id: "search",
      label: "Search",
      node: (
        <ExitsSearchInput
          size={fieldSize}
          defaultValue="People"
          aria-label="Search field"
          data-testid="studio-field-compare-search"
        />
      ),
    },
    {
      id: "select",
      label: "Select",
      node: (
        <Select value={select} onValueChange={setSelect}>
          <SelectTrigger
            size={fieldSize}
            aria-label="Select field"
            data-testid="studio-field-compare-select"
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      id: "select-search",
      label: "Searchable combobox",
      node: (
        <ExitsSelectField
          size={fieldSize}
          value={search}
          onChange={setSearch}
          options={[...STATUS]}
          aria-label="Searchable combobox"
          searchPlaceholder="Search status…"
          data-testid="studio-field-compare-select-search"
        />
      ),
    },
    {
      id: "multi",
      label: "Multi-select",
      node: (
        <ExitsMultiSelectField
          size={fieldSize}
          value={multi}
          onChange={setMulti}
          options={[...STATUS]}
          searchable
          aria-label="Multi-select"
          searchPlaceholder="Filter…"
          data-testid="studio-field-compare-multi"
        />
      ),
    },
    {
      id: "combo",
      label: "Combobox · creatable",
      node: (
        <ExitsCombobox
          size={fieldSize}
          value={combo}
          onChange={setCombo}
          creatable
          options={[
            { value: "ana", label: "Ana Reyes" },
            { value: "ben", label: "Ben Cruz" },
          ]}
          aria-label="Combobox"
          data-testid="studio-field-compare-combo"
        />
      ),
    },
    {
      id: "date",
      label: "Date",
      node: (
        <ExitsDatePicker
          size={fieldSize}
          value={date}
          onChange={setDate}
          testId="studio-field-compare-date"
        />
      ),
    },
    {
      id: "time",
      label: "Time",
      node: (
        <ExitsTimePicker
          size={fieldSize}
          value={time}
          onChange={setTime}
          testId="studio-field-compare-time"
        />
      ),
    },
    {
      id: "textarea",
      label: "Textarea",
      node: (
        <Textarea
          size={fieldSize}
          defaultValue="Multiline notes keep height; same surface."
          aria-label="Textarea"
          data-testid="studio-field-compare-textarea"
        />
      ),
    },
  ];

  return (
    <div
      className="space-y-3"
      data-testid="studio-field-appearance-compare"
    >
      <div className="space-y-1">
        <p className="m-0 text-sm font-medium text-foreground">
          Unified field appearance
        </p>
        <p className="m-0 text-xs text-muted-foreground">
          {FIELD_APPEARANCE_DEFAULT_COMMAND} · opaque solid · 40px · 14px/400 ·
          12px pad · icon 18 · focus Auto (Appearance → Field focus) · real
          shared components
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cells.map((cell) => (
          <div key={cell.id} className="space-y-1.5" data-field-compare={cell.id}>
            <Label className="text-xs text-muted-foreground">{cell.label}</Label>
            {cell.node}
          </div>
        ))}
      </div>
    </div>
  );
}

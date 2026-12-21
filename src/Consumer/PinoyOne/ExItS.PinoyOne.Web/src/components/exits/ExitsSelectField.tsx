"use client";

import {
  ExitsCombobox,
  type ExitsComboboxOption,
  type ExitsComboboxProps,
} from "@/components/exits/ExitsCombobox";

export type ExitsSelectFieldOption<T extends string = string> =
  ExitsComboboxOption<T>;

export type ExitsSelectFieldProps<T extends string = string> = Omit<
  ExitsComboboxProps<T>,
  "creatable"
>;

/**
 * ExItS 2030 searchable single-select — Combobox chrome without creatable free text.
 * Integrated field search (autofocus when open) — not a panel textbox.
 */
export function ExitsSelectField<T extends string = string>({
  "data-testid": testId = "exits-select-field",
  ...props
}: ExitsSelectFieldProps<T>) {
  return <ExitsCombobox {...props} creatable={false} data-testid={testId} />;
}

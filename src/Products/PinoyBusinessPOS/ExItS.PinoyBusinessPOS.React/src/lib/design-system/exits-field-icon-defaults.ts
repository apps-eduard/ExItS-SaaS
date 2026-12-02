/**
 * ExItS 2030 — Field functional icon defaults (LOCKED).
 * Contextual defaults — optional icons stay optional. Reuse lucide-react.
 *
 * Icon size MD: 18px · gap 8px (see field-appearance-global-default).
 */

export type FieldIconPlacement = "none" | "leading" | "trailing";

export type FieldFunctionalIconName =
  | "Mail"
  | "Phone"
  | "Eye"
  | "EyeOff"
  | "Search"
  | "Calendar"
  | "Clock"
  | "ChevronDown"
  | "X";

export type FieldIconDefault = {
  id: string;
  label: string;
  icon: FieldFunctionalIconName | null;
  /** Currency uses a text symbol, not a Lucide mark. */
  currencySymbol?: boolean;
  placement: FieldIconPlacement;
  optional?: boolean;
};

export const FIELD_ICON_DEFAULTS = [
  {
    id: "text",
    label: "Text",
    icon: null,
    placement: "none",
  },
  {
    id: "number",
    label: "Number",
    icon: null,
    placement: "none",
  },
  {
    id: "textarea",
    label: "Textarea",
    icon: null,
    placement: "none",
  },
  {
    id: "email",
    label: "Email",
    icon: "Mail",
    placement: "leading",
    optional: true,
  },
  {
    id: "phone",
    label: "Phone",
    icon: "Phone",
    placement: "leading",
    optional: true,
  },
  {
    id: "password",
    label: "Password",
    icon: "Eye",
    placement: "trailing",
  },
  {
    id: "password-visible",
    label: "Password visible",
    icon: "EyeOff",
    placement: "trailing",
  },
  {
    id: "search",
    label: "Search",
    icon: "Search",
    placement: "leading",
  },
  {
    id: "currency",
    label: "Currency",
    icon: null,
    currencySymbol: true,
    placement: "leading",
  },
  {
    id: "date",
    label: "Date",
    icon: "Calendar",
    placement: "trailing",
  },
  {
    id: "time",
    label: "Time",
    icon: "Clock",
    placement: "trailing",
  },
  {
    id: "select",
    label: "Select",
    icon: "ChevronDown",
    placement: "trailing",
  },
  {
    id: "clearable",
    label: "Clearable",
    icon: "X",
    placement: "trailing",
  },
] as const satisfies readonly FieldIconDefault[];

export function resolveFieldIconDefault(
  fieldKind: string,
): (typeof FIELD_ICON_DEFAULTS)[number] | null {
  const key = fieldKind.trim().toLowerCase();
  return FIELD_ICON_DEFAULTS.find((item) => item.id === key) ?? null;
}

/** Approved exceptions — do not force Signature Accent / full field chrome. */
export const FIELD_ICON_EXCEPTIONS = {
  /** Multiline keeps min-height, not single-line 40px. */
  textareaMultiline: true,
  /** Embedded dropdown search stays minimal (36px, focusMotion none). */
  embeddedDropdownSearch: true,
} as const;

/**
 * ExItS 2030 — official Color Treatments (appearance variants).
 * Independent of elevation, shape, and motion. CSS tokens are source of truth at runtime.
 * @see styles/exits-color-treatments.css
 */

export const EXITS_COLOR_TREATMENTS = [
  "soft",
  "muted",
  "muted-gradient",
  "vibrant-solid",
  "vibrant-gradient-solid",
  "solid-gradient",
  "solid",
] as const;

export type ExitsColorTreatment = (typeof EXITS_COLOR_TREATMENTS)[number];

export const EXITS_COLOR_TREATMENT_META: ReadonlyArray<{
  id: ExitsColorTreatment;
  label: string;
  guidance: string;
  foreground: "colored" | "white";
}> = [
  {
    id: "soft",
    label: "Soft",
    guidance: "Pale tinted surface with colored foreground — chips, soft badges.",
    foreground: "colored",
  },
  {
    id: "muted",
    label: "Muted",
    guidance: "Medium-saturation flat surface — secondary emphasis without glare.",
    foreground: "white",
  },
  {
    id: "muted-gradient",
    label: "Muted Gradient",
    guidance: "Restrained 145° gradient using muted stops.",
    foreground: "white",
  },
  {
    id: "vibrant-solid",
    label: "Vibrant Solid",
    guidance: "Bright saturated flat fill — Home Quick Actions (production).",
    foreground: "white",
  },
  {
    id: "vibrant-gradient-solid",
    label: "Vibrant Gradient Solid",
    guidance: "Bright saturated 145° gradient — Studio / marketing accents.",
    foreground: "white",
  },
  {
    id: "solid-gradient",
    label: "Solid Gradient",
    guidance: "Richer deeper 145° gradient — premium panels.",
    foreground: "white",
  },
  {
    id: "solid",
    label: "Solid",
    guidance: "Rich darker flat surface — strong contrast chips.",
    foreground: "white",
  },
] as const;

/** Semantic / brand color families for treatments (independent of dynamic primary except `primary`). */
export const EXITS_COLOR_TREATMENT_FAMILIES = [
  "primary",
  "indigo",
  "teal",
  "green",
  "red",
  "rose",
  "orange",
  "amber",
  "yellow",
  "blue",
  "cyan",
  "violet",
  "neutral",
] as const;

export type ExitsColorTreatmentFamily = (typeof EXITS_COLOR_TREATMENT_FAMILIES)[number];

/** Showcase families used in Studio comparison grids (matches approved visual refs). */
export const EXITS_COLOR_TREATMENT_SHOWCASE_FAMILIES = [
  "indigo",
  "teal",
  "rose",
  "violet",
  "blue",
] as const satisfies readonly ExitsColorTreatmentFamily[];

export type ExitsColorTreatmentElevation = "flat" | "subtle" | "elevated";

export const EXITS_COLOR_TREATMENT_ELEVATIONS: ReadonlyArray<{
  id: ExitsColorTreatmentElevation;
  label: string;
  token: string;
}> = [
  { id: "flat", label: "Flat", token: "none" },
  { id: "subtle", label: "Slightly raised", token: "var(--exs-elev-subtle)" },
  { id: "elevated", label: "Elevated", token: "var(--exs-elev-2)" },
];

/** Production Home Quick Action → treatment family mapping. */
export const EXITS_HOME_QA_COLOR_MAP = {
  business: "indigo",
  lent: "teal",
  owe: "rose",
  stores: "violet",
  people: "blue",
} as const satisfies Record<string, ExitsColorTreatmentFamily>;

export const EXITS_HOME_QA_PRODUCTION_TREATMENT: ExitsColorTreatment = "vibrant-solid";
export const EXITS_HOME_QA_PRODUCTION_ELEVATION: ExitsColorTreatmentElevation = "subtle";

/** Attention item severity → semantic accent (edge / icon / badge only). */
export const EXITS_ATTENTION_SEVERITIES = [
  "critical",
  "warning",
  "information",
  "success",
] as const;

export type ExitsAttentionSeverity = (typeof EXITS_ATTENTION_SEVERITIES)[number];

export const EXITS_ATTENTION_SEVERITY_META: ReadonlyArray<{
  id: ExitsAttentionSeverity;
  label: string;
  usage: string;
  /** CSS custom property for accent edge / soft fills */
  accentVar: string;
}> = [
  {
    id: "critical",
    label: "Critical",
    usage: "Overdue or urgent items",
    accentVar: "var(--exs-danger-solid, var(--exs-danger, #e11d48))",
  },
  {
    id: "warning",
    label: "Warning",
    usage: "Pending action",
    accentVar: "var(--exits-warning, #ff5722)",
  },
  {
    id: "information",
    label: "Information",
    usage: "Informational requests",
    accentVar: "var(--exs-info-solid, var(--exs-info, #0284c7))",
  },
  {
    id: "success",
    label: "Success",
    usage: "Completed or resolved",
    accentVar: "var(--exs-success-solid, var(--exs-success, #15803d))",
  },
];

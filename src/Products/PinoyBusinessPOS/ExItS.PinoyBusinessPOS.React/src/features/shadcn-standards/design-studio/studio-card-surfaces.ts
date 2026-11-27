/**
 * Design Studio — Card surface style evaluation samples (not Global Preferences).
 * Identical content across styles so surfaces can be compared fairly.
 */

export type StudioCardSurfaceId =
  | "plain"
  | "soft-solid"
  | "gradient"
  | "chrome"
  | "mesh-gradient"
  | "accent-edge"
  | "elevated";

export type StudioCardSurfaceStatus = "existing" | "proposed";

export type StudioCardSurfaceSpec = {
  id: StudioCardSurfaceId;
  name: string;
  description: string;
  status: StudioCardSurfaceStatus;
};

/** Shared KPI sample — financial figures for surface comparison only. */
export const STUDIO_CARD_SURFACE_SAMPLE = {
  title: "Total Balance",
  amountLabel: "₱128,500.00",
  amount: 128_500,
  delta: "+8.5%",
  caption: "This month",
} as const;

/**
 * Plain / Gradient / Chrome = existing baseline treatments.
 * Soft Solid / Mesh Gradient / Accent Edge / Elevated = newly proposed.
 */
export const STUDIO_CARD_SURFACES: readonly StudioCardSurfaceSpec[] = [
  {
    id: "plain",
    name: "Plain",
    description: "Clean solid surface with minimal decoration.",
    status: "existing",
  },
  {
    id: "soft-solid",
    name: "Soft Solid",
    description: "Subtle tinted semantic background using the primary accent.",
    status: "proposed",
  },
  {
    id: "gradient",
    name: "Gradient",
    description: "Directional primary accent wash — richer tint to lighter surface.",
    status: "existing",
  },
  {
    id: "chrome",
    name: "Chrome",
    description: "Polished metal (silver / gunmetal) with multi-stop reflections.",
    status: "existing",
  },
  {
    id: "mesh-gradient",
    name: "Mesh Gradient",
    description: "Overlapping organic radials blending primary and complementary hues.",
    status: "proposed",
  },
  {
    id: "accent-edge",
    name: "Accent Edge",
    description: "Neutral surface with a thin semantic accent stripe on the leading edge.",
    status: "proposed",
  },
  {
    id: "elevated",
    name: "Elevated",
    description: "Solid surface with subtle, premium elevation shadows.",
    status: "proposed",
  },
] as const;

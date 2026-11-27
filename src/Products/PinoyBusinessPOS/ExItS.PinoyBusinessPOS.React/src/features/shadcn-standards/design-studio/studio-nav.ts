import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  Boxes,
  ChartColumn,
  Compass,
  Database,
  Home,
  Layers3,
  Palette,
  Navigation,
  Sparkles,
  Smartphone,
  Table2,
  Waves,
  ListChecks,
  WalletCards,
  Workflow,
} from "lucide-react";

export type StudioSectionId =
  | "overview"
  | "foundations"
  | "color-treatments"
  | "components"
  | "tables"
  | "enterprise-table"
  | "charts"
  | "navigation"
  | "motion"
  | "page-transitions"
  | "signature-financial"
  | "signature-background"
  | "animated-todo"
  | "mobile"
  | "accessibility"
  | "concepts";

export type StudioNavItem = {
  id: StudioSectionId;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Shown in mobile bottom nav (primary) */
  mobilePrimary?: boolean;
};

export const STUDIO_NAV: readonly StudioNavItem[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Studio orientation",
    icon: Home,
    mobilePrimary: true,
  },
  {
    id: "foundations",
    label: "Foundations",
    description: "Tokens and type",
    icon: Layers3,
    mobilePrimary: true,
  },
  {
    id: "color-treatments",
    label: "Color Treatments",
    description: "Icon surfaces & treatments",
    icon: Palette,
  },
  {
    id: "components",
    label: "Components",
    description: "Interactive primitives",
    icon: Boxes,
    mobilePrimary: true,
  },
  {
    id: "tables",
    label: "Tables",
    description: "shadcn table demos",
    icon: Table2,
  },
  {
    id: "enterprise-table",
    label: "Enterprise Table",
    description: "TanStack Table + Virtual",
    icon: Database,
  },
  {
    id: "charts",
    label: "Charts",
    description: "Recharts demos",
    icon: ChartColumn,
  },
  {
    id: "navigation",
    label: "Navigation",
    description: "Shell patterns",
    icon: Navigation,
  },
  {
    id: "motion",
    label: "Motion",
    description: "Motion presets",
    icon: Sparkles,
  },
  {
    id: "page-transitions",
    label: "Page Transitions",
    description: "Personal route enters",
    icon: Workflow,
  },
  {
    id: "signature-financial",
    label: "Signature Financial",
    description: "Gradient financial carousel",
    icon: WalletCards,
  },
  {
    id: "signature-background",
    label: "Signature Silk Ribbon",
    description: "Personal Home silk canvas",
    icon: Waves,
  },
  {
    id: "animated-todo",
    label: "Animated To-do",
    description: "Task checkbox & Home widget",
    icon: ListChecks,
  },
  {
    id: "mobile",
    label: "Mobile Patterns",
    description: "Touch and sheets",
    icon: Smartphone,
    mobilePrimary: true,
  },
  {
    id: "accessibility",
    label: "Accessibility",
    description: "Focus and a11y",
    icon: Accessibility,
  },
  {
    id: "concepts",
    label: "Home Concepts",
    description: "Personal Home ideas",
    icon: Compass,
  },
] as const;

export function studioSectionLabel(id: StudioSectionId): string {
  return STUDIO_NAV.find((item) => item.id === id)?.label ?? id;
}

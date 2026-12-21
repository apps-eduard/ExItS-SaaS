import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  type ExitsColorTreatment,
  type ExitsColorTreatmentElevation,
  type ExitsColorTreatmentFamily,
} from "@/lib/design-system/exits-color-treatments";
import { cn } from "@/lib/utils";
import "@/styles/exits-color-treatments.css";

export type ExitsIconSurfaceShape = "inherit" | "standard" | "soft" | "pill";

export type ExitsIconSurfaceProps = {
  color?: ExitsColorTreatmentFamily;
  treatment?: ExitsColorTreatment;
  elevation?: ExitsColorTreatmentElevation;
  shape?: ExitsIconSurfaceShape;
  size?: number;
  glyphSize?: number;
  icon?: LucideIcon;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-hidden"?: boolean | "true" | "false";
  testId?: string;
};

/**
 * Shared icon / chip surface — color treatment, elevation, and shape are independent.
 */
export function ExitsIconSurface({
  color = "primary",
  treatment = "soft",
  elevation = "flat",
  shape = "inherit",
  size = 52,
  glyphSize = 24,
  icon: Icon,
  children,
  className,
  style,
  "aria-hidden": ariaHidden = true,
  testId,
}: ExitsIconSurfaceProps) {
  return (
    <span
      className={cn("exits-icon-surface", className)}
      data-color={color}
      data-treatment={treatment}
      data-elevation={elevation}
      data-shape={shape}
      data-testid={testId}
      aria-hidden={ariaHidden}
      style={
        {
          "--exits-icon-surface-size": `${size}px`,
          "--exits-icon-surface-glyph": `${glyphSize}px`,
          ...style,
        } as CSSProperties
      }
    >
      {Icon ? <Icon strokeWidth={2} aria-hidden /> : children}
    </span>
  );
}

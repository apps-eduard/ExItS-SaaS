import type { HTMLAttributes, ReactNode } from "react";
import { DesignSystemRoot } from "@/design-system";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import { experienceThemeClass } from "@/lib/theme/exits-experience";
import "./business-shell.css";

/** Root of every signed-in Business page: the design system for the frame, and its colors for pages that have not moved yet. */
export function BusinessShellRoot({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  const calm = usePrefersReducedMotion();
  return (
    <DesignSystemRoot
      {...props}
      calm={calm}
      className={cn("bs-shell", experienceThemeClass("business"), className)}
    >
      {children}
    </DesignSystemRoot>
  );
}

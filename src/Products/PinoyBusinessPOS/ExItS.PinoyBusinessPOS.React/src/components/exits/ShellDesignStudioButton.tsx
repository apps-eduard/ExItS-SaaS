import { PanelsTopLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { cn } from "@/lib/cn";

export const DESIGN_STUDIO_HREF = "/ui-standards/shadcn";

export type ShellDesignStudioButtonProps = {
  label: string;
  testId?: string;
  className?: string;
};

/**
 * Dev-only shortcut to the Design Studio (`/ui-standards/shadcn`).
 * Stripped from production builds via `import.meta.env.DEV`.
 */
export function ShellDesignStudioButton({
  label,
  testId = "shell-design-studio-button",
  className,
}: ShellDesignStudioButtonProps) {
  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <ExitsTooltip content={label}>
      <Link
        to={DESIGN_STUDIO_HREF}
        data-testid={testId}
        aria-label={label}
        className={cn(
          "relative inline-flex size-11 min-w-11 shrink-0 items-center justify-center rounded-full text-foreground no-underline transition-colors hover:bg-[var(--exits-surface-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <PanelsTopLeft className="size-5" aria-hidden strokeWidth={2.25} />
        <span className="sr-only">{label}</span>
      </Link>
    </ExitsTooltip>
  );
}

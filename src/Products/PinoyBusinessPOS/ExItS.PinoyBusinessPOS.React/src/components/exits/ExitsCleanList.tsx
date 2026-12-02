import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION,
  type ExitsCleanListPresentation,
} from "@/features/ui-standards/clean-list-global-default";
import { cn } from "@/lib/cn";
import "@/components/exits/exits-clean-list.css";

export type { ExitsCleanListPresentation };

export type ExitsCleanListProps = {
  children: ReactNode;
  /** Default `clean`. `card` is reserved for a future preference — do not implement Card List yet. */
  presentation?: ExitsCleanListPresentation;
  /**
   * When true, the list owns the 16px inline inset and cancels PersonalShell body gutters
   * (People Directory / Deleted contacts pattern).
   */
  ownInlineInset?: boolean;
  className?: string;
  "data-testid"?: string;
} & Omit<ComponentPropsWithoutRef<"section">, "children" | "className">;

/**
 * Shared Clean List root — transparent record lists for Personal pages.
 * Pages supply summary / rows / actions; this owns chrome tokens only.
 */
export function ExitsCleanList({
  children,
  presentation = CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION,
  ownInlineInset = true,
  className,
  "data-testid": testId = "exits-clean-list",
  ...rest
}: ExitsCleanListProps) {
  return (
    <section
      {...rest}
      className={cn(
        "exits-clean-list",
        ownInlineInset && "exits-clean-list--own-inline",
        className,
      )}
      data-presentation={presentation}
      data-testid={testId}
    >
      {children}
    </section>
  );
}

export type ExitsCleanListSummaryProps = {
  icon: LucideIcon;
  countLabel: string;
  meta?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  "data-testid"?: string;
  "aria-label"?: string;
};

export function ExitsCleanListSummary({
  icon: Icon,
  countLabel,
  meta,
  trailing,
  className,
  "data-testid": testId = "exits-clean-list-summary",
  "aria-label": ariaLabel,
}: ExitsCleanListSummaryProps) {
  return (
    <div
      className={cn("exits-clean-list__summary", className)}
      data-testid={testId}
      aria-label={ariaLabel ?? countLabel}
    >
      <div className="exits-clean-list__summary-main">
        <span className="exits-clean-list__summary-icon" aria-hidden>
          <Icon strokeWidth={2.25} />
        </span>
        <div className="exits-clean-list__summary-text">
          <p className="exits-clean-list__summary-count" data-testid={`${testId}-count`}>
            {countLabel}
          </p>
          {meta ? <div className="exits-clean-list__summary-meta">{meta}</div> : null}
        </div>
      </div>
      {trailing}
    </div>
  );
}

export type ExitsCleanListRowsProps = {
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
};

export function ExitsCleanListRows({
  children,
  className,
  "data-testid": testId = "exits-clean-list-rows",
}: ExitsCleanListRowsProps) {
  return (
    <ul className={cn("exits-clean-list__rows", className)} data-testid={testId}>
      {children}
    </ul>
  );
}

export type ExitsCleanListRowProps = {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
  "data-testid"?: string;
};

export function ExitsCleanListRow({
  children,
  className,
  interactive = false,
  onClick,
  "data-testid": testId,
}: ExitsCleanListRowProps) {
  return (
    <li className="exits-clean-list__row-item" data-testid={testId}>
      <div
        className={cn(
          "exits-clean-list__row",
          interactive && "exits-clean-list__row--interactive",
          className,
        )}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        onClick={onClick}
        onKeyDown={
          interactive && onClick
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
      >
        {children}
      </div>
    </li>
  );
}

export type ExitsCleanListRowMainProps = {
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
};

export function ExitsCleanListRowMain({ title, meta, className }: ExitsCleanListRowMainProps) {
  return (
    <div className={cn("exits-clean-list__main", className)}>
      <p className="exits-clean-list__title">{title}</p>
      {meta ? <div className="exits-clean-list__meta">{meta}</div> : null}
    </div>
  );
}

export type ExitsCleanListRowTrailingProps = {
  children: ReactNode;
  className?: string;
};

export function ExitsCleanListRowTrailing({
  children,
  className,
}: ExitsCleanListRowTrailingProps) {
  return <div className={cn("exits-clean-list__trailing", className)}>{children}</div>;
}

/** Readable list date — e.g. `30 Nov 2026` (en-GB day · short month · year). */
export function formatCleanListDate(iso: string): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const date = dateOnly ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

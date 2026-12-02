import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ListChecks, Plus, ShieldCheck, type LucideIcon } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { cn } from "@/lib/utils";
import "@/components/exits/todo/exits-animated-task.css";

export type ExitsHomeTodoEmptyTab = "today" | "upcoming" | "overdue";

const EMPTY_META: Record<
  ExitsHomeTodoEmptyTab,
  { Icon: LucideIcon; tint: string; showAdd: boolean }
> = {
  today: { Icon: ListChecks, tint: "var(--exs-primary, #00c8b3)", showAdd: true },
  upcoming: { Icon: CalendarDays, tint: "var(--exs-info-accent, #00c0e8)", showAdd: true },
  overdue: { Icon: ShieldCheck, tint: "var(--exs-success-accent, #34c759)", showAdd: false },
};

export function ExitsHomeTodoEmpty({
  tab,
  title,
  detail,
  addLabel,
  addHref = "/personal/todo?add=1",
  className,
  testId,
  action,
}: {
  tab: ExitsHomeTodoEmptyTab;
  title: string;
  detail: string;
  addLabel?: string;
  addHref?: string;
  className?: string;
  testId?: string;
  action?: ReactNode;
}) {
  const meta = EMPTY_META[tab];
  const Icon = meta.Icon;

  return (
    <div
      className={cn("exits-home-todo-empty", className)}
      data-testid={testId}
      data-tab={tab}
      style={{ "--exits-todo-empty-tint": meta.tint } as CSSProperties}
    >
      <span className="exits-home-todo-empty__icon" aria-hidden>
        <Icon className="exits-home-todo-empty__glyph" strokeWidth={2} />
      </span>
      <p className="exits-home-todo-empty__title">{title}</p>
      <p className="exits-home-todo-empty__detail">{detail}</p>
      {action}
      {!action && meta.showAdd && addLabel ? (
        <span className="exits-home-todo-empty__action-hit">
          <Button
            type="button"
            variant="default"
            size="sm"
            className="exits-home-todo-empty__action"
            data-testid={testId ? `${testId}-add` : "exits-home-todo-empty-add"}
            asChild
          >
            <Link to={addHref}>
              <Plus className="exits-home-todo-empty__action-icon" aria-hidden strokeWidth={2.25} />
              {addLabel}
            </Link>
          </Button>
        </span>
      ) : null}
    </div>
  );
}

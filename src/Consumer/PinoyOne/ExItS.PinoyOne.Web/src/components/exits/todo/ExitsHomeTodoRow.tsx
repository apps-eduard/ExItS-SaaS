import type { ReactNode } from "react";
import { Ellipsis } from "lucide-react";
import { Link } from "react-router-dom";
import { ExitsAnimatedTaskCheckbox } from "@/components/exits/todo/ExitsAnimatedTaskCheckbox";
import { ExitsAnimatedTaskTitle } from "@/components/exits/todo/ExitsAnimatedTaskTitle";
import { ExitsAnimatedTodoListItem } from "@/components/exits/todo/ExitsAnimatedTodoList";
import { cn } from "@/lib/utils";

export type ExitsHomeTodoRowProps = {
  id: string;
  title: ReactNode;
  detail?: ReactNode;
  completed: boolean;
  busy?: boolean;
  completeLabel: string;
  reopenLabel: string;
  openLabel?: string;
  href?: string;
  forceReducedMotion?: boolean;
  layout?: boolean;
  className?: string;
  testId?: string;
  checkTestId?: string;
  onExited?: (id: string) => void;
  onCheckedChange: (checked: boolean) => void;
  /** When false, render plain content without motion.li (caller wraps). Default true. */
  asListItem?: boolean;
};

/**
 * Shared Home / Studio compact To-do row — checkbox, title, detail, menu.
 */
export function ExitsHomeTodoRow({
  id,
  title,
  detail,
  completed,
  busy,
  completeLabel,
  reopenLabel,
  openLabel,
  href,
  forceReducedMotion,
  layout = true,
  className,
  testId,
  checkTestId,
  onExited,
  onCheckedChange,
  asListItem = true,
}: ExitsHomeTodoRowProps) {
  const body = (
    <div className={cn("exits-home-todo-row", className)} data-testid={testId}>
      <ExitsAnimatedTaskCheckbox
        taskId={id}
        checked={completed}
        busy={busy}
        label={completed ? reopenLabel : completeLabel}
        forceReducedMotion={forceReducedMotion}
        testId={checkTestId}
        onCheckedChange={onCheckedChange}
      />
      {href ? (
        <Link to={href} className="exits-home-todo-row__main">
          <ExitsAnimatedTaskTitle
            taskId={id}
            completed={completed}
            forceReducedMotion={forceReducedMotion}
          >
            {title}
          </ExitsAnimatedTaskTitle>
          {detail ? <span className="exits-home-todo-row__detail">{detail}</span> : null}
        </Link>
      ) : (
        <div className="exits-home-todo-row__main">
          <ExitsAnimatedTaskTitle
            taskId={id}
            completed={completed}
            forceReducedMotion={forceReducedMotion}
          >
            {title}
          </ExitsAnimatedTaskTitle>
          {detail ? <span className="exits-home-todo-row__detail">{detail}</span> : null}
        </div>
      )}
      {href ? (
        <Link
          to={href}
          className="exits-home-todo-row__menu"
          aria-label={openLabel ?? reopenLabel}
        >
          <Ellipsis className="size-4" aria-hidden />
        </Link>
      ) : (
        <span className="exits-home-todo-row__menu" aria-hidden>
          <Ellipsis className="size-4" />
        </span>
      )}
    </div>
  );

  if (!asListItem) {
    return body;
  }

  return (
    <ExitsAnimatedTodoListItem
      id={id}
      layout={layout}
      forceReducedMotion={forceReducedMotion}
      onExited={onExited}
    >
      {body}
    </ExitsAnimatedTodoListItem>
  );
}

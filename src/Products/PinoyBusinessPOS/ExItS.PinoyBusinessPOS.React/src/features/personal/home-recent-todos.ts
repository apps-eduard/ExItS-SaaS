import {
  classifyTodoDue,
  type PersonalTodoDto,
  type TodoDueBucket,
} from "@/api/platform/personal-todo-client";
import type { MessageKey } from "@/i18n/messages";

/** Cap shown on Personal Home Recent To-do. */
export const HOME_RECENT_TODO_MAX_ITEMS = 5;

export type HomeRecentTodoItem = {
  id: string;
  title: string;
  dueAtUtc: string | null;
  dueBucket: TodoDueBucket;
  priority: string;
  createdAtUtc: string;
  version: number;
  href: string;
};

function parseTime(iso: string | null | undefined): number {
  if (!iso) return Number.NaN;
  return Date.parse(iso);
}

function formatShortDueDate(dueAtUtc: string): string | null {
  const time = Date.parse(dueAtUtc);
  if (!Number.isFinite(time)) return null;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(time));
}

/**
 * Unfinished (Open) tasks for Home: overdue first, then soonest due date,
 * then oldest created. Caps at {@link HOME_RECENT_TODO_MAX_ITEMS}.
 */
export function selectHomeRecentTodos(
  todos: ReadonlyArray<PersonalTodoDto> | undefined,
  now = new Date(),
  limit = HOME_RECENT_TODO_MAX_ITEMS,
): HomeRecentTodoItem[] {
  const open = (todos ?? []).filter(
    (todo) =>
      todo.id &&
      todo.title &&
      todo.status === "Open" &&
      Number.isFinite(parseTime(todo.createdAtUtc)),
  );

  const bucketRank = (bucket: TodoDueBucket): number => {
    if (bucket === "overdue") return 0;
    if (bucket === "today") return 1;
    if (bucket === "upcoming") return 2;
    return 3;
  };

  return open
    .map((todo) => {
      const dueBucket = classifyTodoDue(todo.dueAtUtc, now);
      return {
        id: todo.id,
        title: todo.title,
        dueAtUtc: todo.dueAtUtc ?? null,
        dueBucket,
        priority: todo.priority || "None",
        createdAtUtc: todo.createdAtUtc,
        version: todo.version,
        href: `/personal/todo/${todo.id}`,
      } satisfies HomeRecentTodoItem;
    })
    .sort((a, b) => {
      const rankDiff = bucketRank(a.dueBucket) - bucketRank(b.dueBucket);
      if (rankDiff !== 0) return rankDiff;

      const aDue = parseTime(a.dueAtUtc);
      const bDue = parseTime(b.dueAtUtc);
      const aDueKey = Number.isFinite(aDue) ? aDue : Number.POSITIVE_INFINITY;
      const bDueKey = Number.isFinite(bDue) ? bDue : Number.POSITIVE_INFINITY;
      if (aDueKey !== bDueKey) return aDueKey - bDueKey;

      const aCreated = parseTime(a.createdAtUtc) || 0;
      const bCreated = parseTime(b.createdAtUtc) || 0;
      if (aCreated !== bCreated) return aCreated - bCreated;

      return a.id.localeCompare(b.id);
    })
    .slice(0, Math.max(0, limit));
}

/** Compact due label for Home Recent To-do rows (English catalog keys). */
export function formatHomeRecentTodoDue(
  dueAtUtc: string | null,
  dueBucket: TodoDueBucket,
  t: (key: MessageKey) => string,
): string {
  const shortDate = dueAtUtc ? formatShortDueDate(dueAtUtc) : null;

  if (dueBucket === "overdue") {
    if (shortDate) {
      return `${t("personal.todo.countOverdue")} · ${shortDate}`;
    }
    return t("personal.todo.countOverdue");
  }
  if (dueBucket === "today") {
    return t("personal.todo.countToday");
  }
  if (!dueAtUtc || dueBucket === "none" || !shortDate) {
    return t("personal.todo.noDue");
  }
  return shortDate;
}

/** True when Home Recent To-do should show a priority at the meta-row end. */
export function homeRecentTodoHasPriority(priority: string | null | undefined): boolean {
  return Boolean(priority && priority !== "None");
}

export function homeRecentTodoPriorityLabelKey(priority: string): MessageKey {
  switch (priority) {
    case "Low":
      return "personal.todo.priorityLow";
    case "Normal":
      return "personal.todo.priorityNormal";
    case "High":
      return "personal.todo.priorityHigh";
    default:
      return "personal.todo.priorityNone";
  }
}

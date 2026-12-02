import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { LayoutGroup } from "motion/react";
import type { LucideIcon } from "lucide-react";
import {
  Calendar,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  CircleX,
  ClipboardList,
  Clock3,
  Ellipsis,
  ListTodo,
  Loader2,
  Pencil,
  RotateCcw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import type { PersonalTodoDto } from "@/api/platform/personal-todo-client";
import {
  classifyTodoDue,
  type PersonalTodoCounts,
  type TodoAgendaTab,
} from "@/api/platform/personal-todo-client";
import { Button } from "@/components/shadcn/button";
import {
  ExitsAnimatedTaskCheckbox,
  ExitsAnimatedTaskTitle,
  ExitsAnimatedTodoList,
  ExitsAnimatedTodoListItem,
} from "@/components/exits/todo";
import { Badge } from "@/components/shadcn/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import type { ExitsSemanticTone } from "@/lib/design-system/exits-semantic-tones";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { cn } from "@/lib/cn";

function priorityBadgeTone(priority: string): ExitsSemanticTone {
  switch (priority) {
    case "High":
      return "danger";
    case "Normal":
      return "info";
    case "Low":
      return "neutral";
    default:
      return "neutral";
  }
}

function capitalFirst(value: string): string {
  if (!value) {
    return value;
  }
  return value.charAt(0).toLocaleUpperCase() + value.slice(1);
}

export type PersonalTodoExpandAllCommand = {
  expanded: boolean;
  token: number;
};

export const PERSONAL_TODO_FILTER_TABS: {
  id: TodoAgendaTab;
  labelKey: MessageKey;
  icon: LucideIcon;
}[] = [
  { id: "all", labelKey: "personal.todo.filterAll", icon: ListTodo },
  { id: "open", labelKey: "personal.todo.filterOpen", icon: ClipboardList },
  { id: "overdue", labelKey: "personal.todo.filterOverdue", icon: TriangleAlert },
  { id: "today", labelKey: "personal.todo.filterToday", icon: Clock3 },
  { id: "upcoming", labelKey: "personal.todo.filterUpcoming", icon: Calendar },
  { id: "completed", labelKey: "personal.todo.filterCompleted", icon: CheckCheck },
  { id: "cancelled", labelKey: "personal.todo.filterCancelled", icon: Trash2 },
];

function countForTab(counts: PersonalTodoCounts | null, id: TodoAgendaTab): number | null {
  if (!counts) {
    return null;
  }
  return counts[id];
}

/**
 * Default Auto filter tabs — scroll lives on TabsList (shared `scrollable`)
 * so the sliding indicator and triggers share one coordinate system. No More dropdown.
 * Personal routes omit filled-pill (appearance Auto contract).
 */
export function PersonalTodoFilterRail({
  activeTab,
  counts,
  onChange,
}: {
  activeTab: TodoAgendaTab;
  counts: PersonalTodoCounts | null;
  onChange: (tab: TodoAgendaTab) => void;
}) {
  const { t } = useI18n();

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => onChange(value as TodoAgendaTab)}
      className="personal-todo-filter-tabs w-full min-w-0"
      data-testid="personal-todo-filters"
    >
      <TabsList
        scrollable
        aria-label={t("personal.todo.filters")}
        className="personal-todo-filter-tabs__list"
        data-testid="personal-todo-filter-scroll"
      >
        {PERSONAL_TODO_FILTER_TABS.map((item) => {
          const Icon = item.icon;
          const count = countForTab(counts, item.id);
          return (
            <TabsTrigger
              key={item.id}
              value={item.id}
              data-testid={`todo-tab-${item.id}`}
              className="personal-todo-filter-tabs__trigger"
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <span className="personal-todo-filter-tabs__label">{t(item.labelKey)}</span>
              {count != null ? (
                <span className="personal-todo-filter-tabs__count tabular-nums">{count}</span>
              ) : null}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}

type TodoCardTone = "primary" | "success" | "warning" | "danger";

function formatTaskDate(iso: string | null | undefined): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}.${date.getFullYear()}`;
}

function priorityLabelKey(priority: string): MessageKey {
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

function relatedLabelKey(type: string): MessageKey {
  switch (type) {
    case "PersonalContact":
      return "personal.todo.relatedContact";
    case "PersonalUtangRelationship":
      return "personal.todo.relatedUtang";
    case "CustomerOrder":
      return "personal.todo.relatedOrder";
    case "Organization":
      return "personal.todo.relatedOrg";
    default:
      return "personal.todo.relatedLinkLabel";
  }
}

function relatedHref(type: string, id: string): string | null {
  if (type === "PersonalContact") {
    return `/personal/people/${id}`;
  }
  if (type === "PersonalUtangRelationship") {
    return `/personal/utang/relationships/${id}`;
  }
  return null;
}

function todoCardTone(item: PersonalTodoDto): TodoCardTone {
  if (item.status === "Cancelled") return "danger";
  if (item.status === "Completed") return "success";
  if (item.status === "Open" && classifyTodoDue(item.dueAtUtc) === "overdue") return "warning";
  return "primary";
}

const TODO_BOARD_GROUPS: {
  id: TodoCardTone;
  labelKey: MessageKey;
  match: (item: PersonalTodoDto) => boolean;
}[] = [
  {
    id: "primary",
    labelKey: "personal.todo.statusInProgress",
    match: (item) => todoCardTone(item) === "primary",
  },
  {
    id: "warning",
    labelKey: "personal.todo.dueLabel",
    match: (item) => todoCardTone(item) === "warning",
  },
  {
    id: "success",
    labelKey: "personal.todo.statusCompleted",
    match: (item) => todoCardTone(item) === "success",
  },
  {
    id: "danger",
    labelKey: "personal.todo.statusCancelled",
    match: (item) => todoCardTone(item) === "danger",
  },
];

export function PersonalTodoBoard({
  items,
  grouped = false,
  renderItem,
}: {
  items: PersonalTodoDto[];
  grouped?: boolean;
  renderItem: (item: PersonalTodoDto) => ReactNode;
}) {
  const { t } = useI18n();
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  if (!grouped) {
    return (
      <LayoutGroup id="personal-todo-board">
        <div className="personal-todo-board personal-todo-board--flat" data-testid="todo-list">
          <ExitsAnimatedTodoList className="personal-todo-board__list m-0 list-none p-0">
            {items.map(renderItem)}
          </ExitsAnimatedTodoList>
        </div>
      </LayoutGroup>
    );
  }

  const groups = TODO_BOARD_GROUPS.map((group) => ({
    ...group,
    items: items.filter(group.match),
  })).filter((group) => group.items.length > 0);

  return (
    <LayoutGroup id="personal-todo-board">
      <div className="personal-todo-board personal-todo-board--grouped" data-testid="todo-list">
        {groups.map((group) => {
          const open = !closed[group.id];
          return (
            <section
              key={group.id}
              className={cn("personal-todo-tasklist-group", `personal-todo-tasklist-group--${group.id}`)}
            >
              <button
                type="button"
                className="personal-todo-tasklist-group__toggle"
                aria-expanded={open}
                onClick={() => setClosed((current) => ({ ...current, [group.id]: open }))}
              >
                <span className="personal-todo-tasklist-group__title">
                  {String(group.items.length)} {t(group.labelKey)}
                </span>
                <ChevronDown
                  className={cn(
                    "personal-todo-tasklist-group__chevron size-4 shrink-0",
                    open && "personal-todo-tasklist-group__chevron--open",
                  )}
                  aria-hidden
                />
              </button>
              {open ? (
                <ExitsAnimatedTodoList className="personal-todo-board__list m-0 list-none p-0">
                  {group.items.map(renderItem)}
                </ExitsAnimatedTodoList>
              ) : null}
            </section>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

export function PersonalTodoTaskRow({
  item,
  isActing,
  pendingLocal,
  offlineBlocked,
  peekMode,
  selected,
  expandAllCommand,
  onExpandedChange,
  onSelect,
  onComplete,
  onCancel,
  onReopen,
  onDelete,
  onEdit,
  visualCompleted,
  onExited,
}: {
  item: PersonalTodoDto;
  isActing: boolean;
  pendingLocal: boolean;
  offlineBlocked: boolean;
  peekMode: boolean;
  selected: boolean;
  expandAllCommand?: PersonalTodoExpandAllCommand | null;
  onExpandedChange?: (expanded: boolean) => void;
  onSelect: () => void;
  onComplete: () => void;
  onCancel: () => void;
  onReopen: () => void;
  onDelete: () => void;
  /** Open shared Edit sheet (Open tasks only). */
  onEdit?: () => void;
  /** Optimistic checkbox / strikethrough — overrides server status while animating. */
  visualCompleted?: boolean;
  onExited?: (id: string) => void;
}) {
  const { t } = useI18n();
  const [moreOpen, setMoreOpen] = useState(false);
  const serverCompleted = item.status === "Completed";
  const completed = visualCompleted ?? serverCompleted;
  const cancelled = item.status === "Cancelled";
  const open = item.status === "Open" && !completed;
  const dueLabel = formatTaskDate(item.dueAtUtc);
  const createdLabel = formatTaskDate(item.createdAtUtc);
  const hasReminder = Boolean(item.reminderAtUtc);
  const hasRelated = Boolean(item.relatedEntityType && item.relatedEntityId);
  const hasExtra = hasReminder || hasRelated;
  const linkedHref = hasRelated ? relatedHref(item.relatedEntityType ?? "", item.relatedEntityId ?? "") : null;
  void expandAllCommand;
  void onExpandedChange;

  const titleText = (
    <ExitsAnimatedTaskTitle
      taskId={item.id}
      completed={completed || cancelled}
      className={cn(
        "personal-todo-tasklist-row__title",
        (completed || cancelled) && "personal-todo-tasklist-row__title--done",
      )}
    >
      {capitalFirst(item.title)}
    </ExitsAnimatedTaskTitle>
  );
  const statusLabel = completed
    ? t("personal.todo.reopen")
    : cancelled
      ? t("personal.todo.reactivate")
      : t("personal.todo.complete");

  return (
    <ExitsAnimatedTodoListItem
      id={item.id}
      className="personal-todo-list__item"
      testId={`todo-item-${item.id}`}
      onExited={onExited}
    >
      <article
        className={cn(
          "personal-todo-tasklist-row",
          selected && "personal-todo-tasklist-row--selected",
        )}
      >
        <div className="personal-todo-tasklist-row__line">
          {cancelled ? (
            <button
              type="button"
              className={cn(
                "personal-todo-tasklist-row__check",
                "personal-todo-tasklist-row__check--cancelled",
              )}
              aria-pressed={false}
              aria-label={statusLabel}
              data-testid={`todo-reactivate-${item.id}`}
              disabled={isActing || offlineBlocked}
              onClick={onReopen}
            >
              {isActing ? (
                <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden />
              ) : (
                <CircleX className="size-4 shrink-0" aria-hidden />
              )}
            </button>
          ) : (
            <ExitsAnimatedTaskCheckbox
              taskId={item.id}
              checked={completed}
              busy={isActing}
              disabled={offlineBlocked}
              label={statusLabel}
              testId={completed ? `todo-reopen-${item.id}` : `todo-check-${item.id}`}
              onCheckedChange={(next) => {
                if (next && (open || item.status === "Open")) onComplete();
                if (!next && (completed || serverCompleted)) onReopen();
              }}
            />
          )}
          <div className="personal-todo-tasklist-row__body min-w-0">
            {peekMode ? (
              <button
                type="button"
                className="personal-todo-tasklist-row__title-button"
                onClick={onSelect}
                data-testid={`todo-select-${item.id}`}
              >
                {titleText}
              </button>
            ) : completed ? (
              <div
                className="personal-todo-tasklist-row__title-static text-foreground"
                data-testid={`todo-title-${item.id}`}
              >
                {titleText}
              </div>
            ) : (
              <Link
                to={`/personal/todo/${item.id}`}
                className="personal-todo-tasklist-row__title-link text-foreground no-underline"
              >
                {titleText}
              </Link>
            )}
            {item.notes ? (
              <p className="personal-todo-tasklist-row__notes" data-testid={`todo-notes-${item.id}`}>
                {item.notes}
              </p>
            ) : null}
            <div className="personal-todo-tasklist-row__dates exits-badge-group">
              <Badge tone="neutral" appearance="soft" size="xs" className="personal-todo-tasklist-row__date">
                <CalendarDays aria-hidden strokeWidth={2} />
                <span className="personal-todo-tasklist-row__date-value">
                  {createdLabel ?? "—"}
                </span>
              </Badge>
              <Badge tone="neutral" appearance="soft" size="xs" className="personal-todo-tasklist-row__date">
                <CalendarDays aria-hidden strokeWidth={2} />
                <span className="personal-todo-tasklist-row__date-value">
                  {dueLabel ?? t("personal.todo.noDue")}
                </span>
              </Badge>
              <Badge
                tone={priorityBadgeTone(item.priority)}
                appearance="soft"
                size="xs"
                className="personal-todo-tasklist-row__priority"
                data-testid={`todo-priority-${item.id}`}
              >
                {t(priorityLabelKey(item.priority))}
              </Badge>
              {hasExtra ? (
                <div className="personal-todo-tasklist-row__more">
                  <Button
                    type="button"
                    variant="soft"
                    tone="info"
                    size="sm"
                    shape="auto"
                    aria-label={moreOpen ? t("personal.todo.hideMoreOptions") : t("personal.todo.moreOptions")}
                    aria-expanded={moreOpen}
                    aria-controls={`todo-more-panel-${item.id}`}
                    data-testid={`todo-more-${item.id}`}
                    onClick={() => setMoreOpen((open) => !open)}
                  >
                    <Ellipsis className="size-4 shrink-0" aria-hidden />
                  </Button>
                  {moreOpen ? (
                    <div
                      id={`todo-more-panel-${item.id}`}
                      className="personal-todo-tasklist-row__more-panel"
                      data-testid={`todo-more-panel-${item.id}`}
                    >
                      {hasReminder && item.reminderAtUtc ? (
                        <p className="personal-todo-tasklist-row__more-line">
                          {t("personal.todo.reminderAt")}: {new Date(item.reminderAtUtc).toLocaleString()}
                          {" · "}
                          {item.reminderNotifiedAtUtc
                            ? t("personal.todo.reminderDelivered")
                            : t("personal.todo.reminderPending")}
                        </p>
                      ) : null}
                      {hasRelated ? (
                        <p className="personal-todo-tasklist-row__more-line">
                          {t("personal.todo.relatedLinkLabel")}:{" "}
                          {linkedHref ? (
                            <Link className="font-semibold text-primary no-underline" to={linkedHref}>
                              {t(relatedLabelKey(item.relatedEntityType ?? ""))}
                            </Link>
                          ) : (
                            <span>{t(relatedLabelKey(item.relatedEntityType ?? ""))}</span>
                          )}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
          <div className="personal-todo-tasklist-row__tools">
            {open && onEdit ? (
              <Button
                type="button"
                variant="ghost"
                tone="primary"
                size="sm"
                shape="auto"
                className="personal-todo-tasklist-row__icon-btn personal-todo-tasklist-row__icon-btn--edit"
                aria-label={t("personal.todo.edit")}
                data-testid={`todo-edit-${item.id}`}
                disabled={isActing || offlineBlocked}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onEdit();
                }}
              >
                <Pencil className="size-4 shrink-0" aria-hidden />
              </Button>
            ) : null}
            {cancelled ? (
              <Button
                type="button"
                variant="ghost"
                tone="info"
                size="sm"
                shape="auto"
                className="personal-todo-tasklist-row__icon-btn personal-todo-tasklist-row__icon-btn--reset"
                aria-label={t("personal.todo.reactivate")}
                data-testid={`todo-reset-${item.id}`}
                disabled={isActing || offlineBlocked}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onReopen();
                }}
              >
                <RotateCcw className="size-4 shrink-0" aria-hidden />
              </Button>
            ) : null}
            {cancelled ? (
              <Button
                type="button"
                variant="ghost"
                tone="danger"
                size="sm"
                shape="auto"
                className="personal-todo-tasklist-row__icon-btn personal-todo-tasklist-row__icon-btn--delete"
                aria-label={t("personal.todo.deletePermanentConfirm")}
                data-testid={`todo-delete-${item.id}`}
                disabled={isActing || offlineBlocked}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="size-4 shrink-0" aria-hidden />
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                tone="danger"
                size="sm"
                shape="auto"
                className="personal-todo-tasklist-row__icon-btn personal-todo-tasklist-row__icon-btn--delete"
                aria-label={t("personal.todo.delete")}
                data-testid={`todo-cancel-${item.id}`}
                disabled={isActing || offlineBlocked}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onCancel();
                }}
              >
                <Trash2 className="size-4 shrink-0" aria-hidden />
              </Button>
            )}
          </div>
        </div>
        {pendingLocal ? (
          <span className="personal-todo-waiting-chip" data-testid="todo-waiting-chip">
            {t("offline.personalWaitingBadge")}
          </span>
        ) : null}
      </article>
    </ExitsAnimatedTodoListItem>
  );
}

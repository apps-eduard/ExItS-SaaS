import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  CalendarArrowDown,
  CalendarArrowUp,
  CalendarDays,
  Group,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Ungroup,
  Users,
} from "lucide-react";
import {
  cancelPersonalTodo,
  completePersonalTodo,
  deletePersonalTodo,
  filterAndSortTodosForTab,
  getPersonalTodo,
  isTodoConcurrencyConflict,
  listPersonalTodos,
  parseTodoAgendaTab,
  reopenPersonalTodo,
  summarizeTodoCounts,
  todoEmptyStateKeys,
  type PersonalTodoDto,
  type TodoAgendaTab,
} from "@/api/platform/personal-todo-client";
import { TodoRelatedEntityLink } from "@/features/personal/todo/TodoFormFields";
import { PersonalTodoFormSheet } from "@/features/personal/todo/PersonalTodoFormSheet";
import { PlatformApiError } from "@/api/platform/platform-http";
import { Button } from "@/components/shadcn/button";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsConfirmDialogSupport } from "@/components/exits/ExitsConfirmDialogSupport";
import { EXITS_SELECT_ITEM_HIGHLIGHT_CLASS } from "@/components/exits/ExitsDropdownHoverGlide";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { Notice } from "@/components/exits/Notice";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { PageHeader } from "@/components/exits/PageHeader";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import {
  ExitsAnimatedTaskCheckbox,
  ExitsAnimatedTaskTitle,
} from "@/components/exits/todo";
import { Badge } from "@/components/shadcn/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import type { ExitsSemanticTone } from "@/lib/design-system/exits-semantic-tones";
import { cn } from "@/lib/cn";
import {
  PersonalTodoBoard,
  PersonalTodoFilterRail,
  PersonalTodoTaskRow,
} from "@/features/personal/todo/PersonalTodoTasklistUi";
import { useExitsTodoPresentation } from "@/components/exits/todo";
import { usePersonalTodoStatusUndo } from "@/features/personal/todo/usePersonalTodoStatusUndo";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { usePersonalOfflineContext } from "@/features/personal/local-store/personal-local-store";
import {
  cachePersonalTodo,
  cachePersonalTodos,
  getCachedPersonalTodo,
  listCachedPersonalTodos,
  removeCachedPersonalTodo,
  type CachedPersonalTodo,
} from "@/features/personal/local-store/personal-todo-cache";
import { type PersonalTodoTransition } from "@/features/personal/local-store/personal-todo-cache";
import "@/features/personal/todo/personal-todo-detail.css";
import "@/features/personal/todo/personal-todo-clean-list.css";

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

function statusLabelKey(status: string): MessageKey {
  switch (status) {
    case "Completed":
      return "personal.todo.statusCompleted";
    case "Cancelled":
      return "personal.todo.statusCancelled";
    default:
      return "personal.todo.statusOpen";
  }
}

function TodoConflictBanner({
  onReload,
}: {
  onReload: () => void;
}) {
  const { t } = useI18n();
  return (
    <div
      className="personal-todo-conflict-banner exits-animate-toolbar flex flex-col gap-2 rounded-[var(--exits-radius-md)] border border-border bg-surface p-3"
      role="alert"
      data-testid="todo-conflict-banner"
    >
      <p className="m-0 text-[length:var(--exits-text-sm)]">{t("personal.todo.concurrencyConflictDetail")}</p>
      <Button type="button" variant="solid" tone="primary" size="md" shape="auto" className="w-full sm:w-auto" onClick={onReload}>
        <RefreshCw className="size-4 shrink-0" aria-hidden />
        {t("personal.todo.reloadAndRetry")}
      </Button>
    </div>
  );
}

function mutationErrorMessage(error: unknown, t: (key: MessageKey) => string): string {
  if (isTodoConcurrencyConflict(error)) return t("personal.todo.concurrencyConflict");
  if (error instanceof PlatformApiError) return error.message;
  return t("personal.todo.genericError");
}

function loadErrorDetail(error: unknown, t: (key: MessageKey) => string): string {
  if (error instanceof PlatformApiError) {
    return error.problem.detail ?? error.message;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return t("personal.todo.loadErrorDetail");
}

/** Marks a to-do whose local change is still waiting in the outbox. */
function WaitingChip({ pending }: { pending: boolean }) {
  const { t } = useI18n();
  if (!pending) return null;
  return (
    <span className="personal-todo-waiting-chip" data-testid="todo-waiting-chip">
      {t("offline.personalWaitingBadge")}
    </span>
  );
}

function OfflineNotice({ message }: { message: string }) {
  return (
    <p
      className="m-0 text-[length:var(--exits-text-sm)] text-muted"
      data-testid="todo-offline-notice"
    >
      {message}
    </p>
  );
}

function todoLeavesListOnComplete(tab: TodoAgendaTab): boolean {
  return tab !== "all" && tab !== "completed";
}

function todoLeavesListOnReopen(tab: TodoAgendaTab): boolean {
  return tab === "completed" || tab === "cancelled";
}

export function PersonalTodoHubPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const reduceMotion = useReducedMotion();
  const online = useBrowserOnline();
  const offline = usePersonalOfflineContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState<TodoAgendaTab>(() => parseTodoAgendaTab(searchParams.get("tab")));
  const [formSheetOpen, setFormSheetOpen] = useState(() => searchParams.get("add") === "1");
  const [editingTodo, setEditingTodo] = useState<PersonalTodoDto | null>(null);
  const [createPrefill, setCreatePrefill] = useState<{
    relatedType: string | null;
    relatedId: string | null;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [grouped, setGrouped] = useState(true);
  const [createdSort, setCreatedSort] = useState<"newest" | "oldest" | "none">(
    "newest",
  );
  const [conflictBanner, setConflictBanner] = useState(false);
  const [cachedTodos, setCachedTodos] = useState<CachedPersonalTodo[]>([]);
  const [activeTodoId, setActiveTodoId] = useState<string | null>(null);
  const [pendingSoftDelete, setPendingSoftDelete] = useState<PersonalTodoDto | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PersonalTodoDto | null>(null);
  const toast = useExitsToast();
  const todoPresentation = useExitsTodoPresentation({
    reduceMotion: Boolean(reduceMotion),
  });
  const statusUndo = usePersonalTodoStatusUndo();

  useEffect(() => {
    setTab(parseTodoAgendaTab(searchParams.get("tab")));
  }, [searchParams]);

  useEffect(() => {
    if (searchParams.get("add") !== "1") {
      return;
    }
    setEditingTodo(null);
    setFormSheetOpen(true);
    setSearchParams(
      (prev) => {
        const nextParams = new URLSearchParams(prev);
        nextParams.delete("add");
        return nextParams;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const relatedType = searchParams.get("relatedType");
    const relatedId = searchParams.get("relatedId");
    if (!relatedType || !relatedId) {
      return;
    }
    setEditingTodo(null);
    setCreatePrefill({ relatedType, relatedId });
    setFormSheetOpen(true);
    setSearchParams(
      (prev) => {
        const nextParams = new URLSearchParams(prev);
        nextParams.delete("relatedType");
        nextParams.delete("relatedId");
        return nextParams;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams]);

  function changeTab(next: TodoAgendaTab) {
    setTab(next);
    setGrouped(true);
    setCreatedSort("newest");
    setSearchOpen(false);
    setSearchParams(
      (prev) => {
        const nextParams = new URLSearchParams(prev);
        nextParams.set("tab", next);
        return nextParams;
      },
      { replace: true },
    );
  }

  const todosQuery = useQuery({
    queryKey: ["personal", "todos"],
    queryFn: ({ signal }) => listPersonalTodos(signal),
    enabled: online,
    staleTime: 30_000,
    meta: { suppressGlobalError: true, operation: "list personal todos" },
  });

  useEffect(() => {
    if (!offline || !todosQuery.data) {
      return;
    }
    void cachePersonalTodos(offline.db, offline.scopeBinding, todosQuery.data);
  }, [offline, todosQuery.data]);

  useEffect(() => {
    if (!offline) {
      return;
    }
    let cancelled = false;
    void listCachedPersonalTodos(offline.db, offline.scopeBinding).then((rows) => {
      if (!cancelled) {
        setCachedTodos(rows);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [offline, todosQuery.dataUpdatedAt]);

  const usingCache = !online || todosQuery.isError;

  function openCreateSheet() {
    setEditingTodo(null);
    setCreatePrefill(null);
    setFormSheetOpen(true);
  }

  function openEditSheet(todo: PersonalTodoDto) {
    setCreatePrefill(null);
    setEditingTodo(todo);
    setFormSheetOpen(true);
  }

  const actionMutation = useMutation({
    mutationFn: async ({
      action,
      todo,
    }: {
      action: PersonalTodoTransition;
      todo: PersonalTodoDto;
      fromUndo?: boolean;
    }) => {
      if (!online) {
        throw new Error("online-required");
      }
      const body = { expectedVersion: todo.version };
      if (action === "complete") {
        return {
          kind: "status" as const,
          todo: await completePersonalTodo(todo.id, body),
        };
      }
      if (action === "reopen") {
        return {
          kind: "status" as const,
          todo: await reopenPersonalTodo(todo.id, body),
        };
      }
      const cancelledTodo = await cancelPersonalTodo(todo.id, body);
      return { kind: "cancel" as const, todo: cancelledTodo };
    },
    onMutate: (variables) => {
      setActiveTodoId(variables.todo.id);
      let generation: number | undefined;
      if (
        variables.action === "complete" ||
        variables.action === "reopen" ||
        variables.action === "cancel"
      ) {
        const claimed = statusUndo.beginStatusAttempt(variables.todo.id);
        if (claimed == null) {
          throw new Error("status-pending");
        }
        generation = claimed;
        if (variables.action === "complete") {
          todoPresentation.beginComplete(variables.todo.id, {
            willLeaveList: todoLeavesListOnComplete(tab),
            snapshot: variables.todo,
          });
        } else if (variables.action === "reopen") {
          todoPresentation.beginReopen(variables.todo.id, {
            willLeaveList: todoLeavesListOnReopen(tab),
            snapshot: variables.todo,
          });
        } else if (variables.action === "cancel") {
          if (tab !== "all" && tab !== "cancelled") {
            todoPresentation.beginExit(variables.todo.id, {
              completed: false,
              snapshot: variables.todo,
            });
          }
        }
      }
      return { generation };
    },
    onSuccess: async (data, variables, context) => {
      setPendingSoftDelete(null);
      await queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
      if (variables.action === "cancel") {
        if (!variables.fromUndo && data?.kind === "cancel" && context?.generation != null) {
          const generation = context.generation;
          toast.show({
            title: t("personal.todo.deletedToast"),
            tone: "success",
            durationMs: 5000,
            action: {
              label: t("personal.todo.undo"),
              onClick: () => {
                if (
                  !statusUndo.isCurrentAttempt(data.todo.id, generation) ||
                  statusUndo.isStatusPending(data.todo.id)
                ) {
                  return;
                }
                actionMutation.mutate({
                  action: "reopen",
                  todo: data.todo,
                  fromUndo: true,
                });
              },
            },
          });
        }
        if (tab !== "cancelled") {
          changeTab("cancelled");
        }
        return;
      }
      if (
        !variables.fromUndo &&
        data?.kind === "status" &&
        context?.generation != null &&
        (variables.action === "complete" || variables.action === "reopen")
      ) {
        const generation = context.generation;
        if (variables.action === "reopen" && variables.todo.status === "Cancelled") {
          toast.success(t("personal.todo.restoredToast"));
          return;
        }
        statusUndo.showStatusSuccessToast({
          todoId: variables.todo.id,
          generation,
          completed: variables.action === "complete",
          afterTodo: data.todo,
          onUndo: (afterTodo) => {
            if (statusUndo.isStatusPending(afterTodo.id)) {
              return;
            }
            actionMutation.mutate({
              action: variables.action === "complete" ? "reopen" : "complete",
              todo: afterTodo,
              fromUndo: true,
            });
          },
        });
      }
    },
    onSettled: (_data, error, variables) => {
      if (
        (variables.action === "complete" ||
          variables.action === "reopen" ||
          variables.action === "cancel") &&
        !(error instanceof Error && error.message === "status-pending")
      ) {
        statusUndo.endStatusAttempt(variables.todo.id);
      }
      setActiveTodoId(null);
    },
    onError: (error, variables) => {
      if (error instanceof Error && error.message === "status-pending") {
        return;
      }
      todoPresentation.rollback(
        variables.todo.id,
        variables.todo.status === "Completed",
      );
      if (variables.action === "complete" || variables.action === "reopen") {
        statusUndo.showStatusErrorToast(
          error instanceof Error && error.message !== "online-required"
            ? mutationErrorMessage(error, t)
            : t("offline.requiredPersonalTodo"),
        );
        return;
      }
      if (error instanceof Error && error.message === "online-required") {
        statusUndo.showStatusErrorToast(t("offline.requiredPersonalTodo"));
        return;
      }
      if (isTodoConcurrencyConflict(error)) {
        setConflictBanner(true);
      }
      statusUndo.showStatusErrorToast(mutationErrorMessage(error, t));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (todo: PersonalTodoDto) => {
      if (!online) {
        throw new Error("online-required");
      }
      await deletePersonalTodo(todo.id, { expectedVersion: todo.version });
    },
    onMutate: (todo) => {
      setActiveTodoId(todo.id);
      todoPresentation.beginExit(todo.id, {
        completed: todo.status === "Completed",
        snapshot: todo,
      });
    },
    onSuccess: async (_data, todo) => {
      setPendingDelete(null);
      if (offline) {
        await removeCachedPersonalTodo(offline.db, todo.id);
        setCachedTodos((prev) => prev.filter((row) => row.id !== todo.id));
      }
      await queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
      toast.success(t("personal.todo.permanentlyDeletedToast"));
    },
    onSettled: () => {
      setActiveTodoId(null);
    },
    onError: (error, todo) => {
      todoPresentation.rollback(todo.id, todo.status === "Completed");
      if (error instanceof Error && error.message === "online-required") {
        statusUndo.showStatusErrorToast(t("offline.requiredPersonalTodo"));
        return;
      }
      if (isTodoConcurrencyConflict(error)) {
        setConflictBanner(true);
      }
      statusUndo.showStatusErrorToast(mutationErrorMessage(error, t));
    },
  });

  const todos: CachedPersonalTodo[] | PersonalTodoDto[] = usingCache
    ? cachedTodos.length > 0
      ? cachedTodos
      : (todosQuery.data ?? [])
    : (todosQuery.data ?? []);

  const filtered = useMemo(
    () => filterAndSortTodosForTab([...todos], tab, { search: searchQuery }),
    [todos, tab, searchQuery],
  );
  const canGroup = tab === "all" || tab === "open";
  /** Created sort on any tab with 2+ rows (All, Completed, etc.). */
  const showCreatedSort = filtered.length > 1;
  const listedSorted = useMemo(() => {
    if (!showCreatedSort || createdSort === "none") {
      return filtered;
    }
    return [...filtered].sort((left, right) => {
      const newestFirst =
        new Date(right.createdAtUtc).getTime() - new Date(left.createdAtUtc).getTime();
      return createdSort === "newest" ? newestFirst : -newestFirst;
    });
  }, [filtered, showCreatedSort, createdSort]);
  const listed = useMemo(
    () => todoPresentation.mergeVisible(listedSorted, [...todos]),
    [listedSorted, todoPresentation, todos],
  );
  const emptyState = todoEmptyStateKeys(tab, searchQuery.trim().length > 0);
  const counts = useMemo(() => summarizeTodoCounts([...todos]), [todos]);
  const pendingById = useMemo(
    () => new Set(cachedTodos.filter((row) => row.pendingLocalChange).map((row) => row.id)),
    [cachedTodos],
  );

  if (online && todosQuery.isPending) {
    return <LoadingSkeleton label={t("personal.todo.loading")} />;
  }
  const offlineBlocked = !online;

  if (online && todosQuery.isError && cachedTodos.length === 0) {
    return (
      <div className="personal-page exits-page flex min-w-0 flex-col gap-3" data-testid="personal-todo-hub-error">
        <PageHeader
          variant="compact"
          contextual
          title={t("personal.todo.title")}
          backTo={personalPageBackNav.home.to}
          backLabel={t(personalPageBackNav.home.labelKey)}
          backTestId="page-header-back-todo-hub"
        />
        <ErrorState
          title={t("personal.todo.loadErrorTitle")}
          detail={loadErrorDetail(todosQuery.error, t)}
          error={todosQuery.error}
          operation="list personal todos"
        />
        <div className="exits-animate-toolbar flex w-full justify-center">
          <Button
            type="button"
            variant="solid"
            tone="primary"
            size="md"
            shape="auto"
            className="personal-error-retry w-full"
            onClick={() => void todosQuery.refetch()}
            data-testid="todo-hub-retry"
          >
            <RefreshCw className="size-4 shrink-0" aria-hidden />
            {t("personal.home.retry")}
          </Button>
        </div>
      </div>
    );
  }

  function renderTodoRow(item: PersonalTodoDto) {
    const isActing =
      (actionMutation.isPending || deleteMutation.isPending) && activeTodoId === item.id;
    return (
      <PersonalTodoTaskRow
        key={item.id}
        item={item}
        isActing={isActing}
        pendingLocal={pendingById.has(item.id)}
        offlineBlocked={offlineBlocked}
        peekMode={false}
        selected={false}
        visualCompleted={todoPresentation.visualCompleted(
          item.id,
          item.status === "Completed",
        )}
        onExited={todoPresentation.onExited}
        onSelect={() => undefined}
        onComplete={() => {
          if (statusUndo.isStatusPending(item.id)) return;
          actionMutation.mutate({ action: "complete", todo: item });
        }}
        onCancel={() => setPendingSoftDelete(item)}
        onReopen={() => {
          if (statusUndo.isStatusPending(item.id)) return;
          actionMutation.mutate({ action: "reopen", todo: item });
        }}
        onDelete={() => setPendingDelete(item)}
        onEdit={item.status === "Open" ? () => openEditSheet(item) : undefined}
      />
    );
  }

  return (
    <div
      className="personal-page personal-todo-hub personal-todo-hub--clean-list exits-page flex min-w-0 flex-col"
      data-testid="personal-todo-hub"
      data-design="clean-list"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.todo.title")}
        backTo={personalPageBackNav.home.to}
        backLabel={t(personalPageBackNav.home.labelKey)}
        backTestId="page-header-back-todo-hub"
        actions={
          <Button
            type="button"
            variant="solid"
            tone="primary"
            size="sm"
            className="personal-todo-hub__add"
            data-testid="todo-new-todo"
            aria-label={t("personal.todo.newTask")}
            aria-pressed={formSheetOpen && !editingTodo}
            onClick={() => openCreateSheet()}
          >
            <Plus className="size-5 shrink-0" aria-hidden strokeWidth={2.5} />
          </Button>
        }
      />

      {usingCache ? <OfflineNotice message={t("offline.todoCachedNotice")} /> : null}

      {conflictBanner ? (
        <TodoConflictBanner
          onReload={() => {
            setConflictBanner(false);
            void queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
          }}
        />
      ) : null}

      <PersonalTopBarExtension
        className="personal-todo-clean-sticky"
        data-testid="personal-todo-sticky-header"
      >
        <div
          className={cn(
            "personal-todo-clean-sticky__controls",
            searchOpen && "personal-todo-clean-sticky__controls--search-open",
          )}
        >
          <div className="personal-todo-clean-sticky__search min-w-0">
            <ExitsExpandableSearch
              layoutGroupId="personal-todo-hub"
              collapsedWidth="100%"
              value={searchQuery}
              onValueChange={setSearchQuery}
              expanded={searchOpen}
              onExpandedChange={setSearchOpen}
              label={t("personal.todo.searchShort")}
              placeholder={t("personal.todo.searchPlaceholder")}
              searchAriaLabel={t("personal.todo.searchLabel")}
              clearAriaLabel={t("personal.todo.searchClear")}
              closeAriaLabel={t("personal.todo.searchClose")}
              data-testid="todo-search"
            />
          </div>
          <AnimatePresence mode="popLayout" initial={false}>
            {canGroup && !searchOpen ? (
              <motion.div
                key="todo-group-slot"
                className="personal-todo-clean-sticky__toolbar"
                layout={!reduceMotion}
                initial={
                  reduceMotion ? false : { opacity: 0, scale: 0.96 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96 }
                }
                transition={reduceMotion ? { duration: 0 } : exitsTween.normal}
              >
                <Button
                  type="button"
                  variant="ghost"
                  tone="primary"
                  size="sm"
                  shape="auto"
                  className="personal-todo-clean-sticky__tool"
                  data-testid="todo-group"
                  aria-pressed={grouped}
                  onClick={() => setGrouped((current) => !current)}
                >
                  {grouped ? (
                    <Ungroup className="personal-todo-clean-sticky__icon" aria-hidden strokeWidth={2} />
                  ) : (
                    <Group className="personal-todo-clean-sticky__icon" aria-hidden strokeWidth={2} />
                  )}
                  <span className="personal-todo-clean-sticky__tool-label">
                    {grouped ? t("personal.todo.ungroupButton") : t("personal.todo.groupButton")}
                  </span>
                </Button>
              </motion.div>
            ) : null}
            {showCreatedSort && !searchOpen ? (
              <motion.div
                key="todo-created-slot"
                className="personal-todo-clean-sticky__created"
                layout={!reduceMotion}
                initial={
                  reduceMotion ? false : { opacity: 0, scale: 0.96 }
                }
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96 }
                }
                transition={reduceMotion ? { duration: 0 } : exitsTween.normal}
              >
                <Button
                  type="button"
                  variant="ghost"
                  tone="primary"
                  size="sm"
                  shape="auto"
                  className="personal-todo-clean-sticky__tool"
                  data-testid="todo-sort-created"
                  aria-pressed={createdSort !== "none"}
                  data-sort={createdSort}
                  aria-label={
                    createdSort === "newest"
                      ? t("personal.todo.dateCreatedNew")
                      : createdSort === "oldest"
                        ? t("personal.todo.dateCreatedOld")
                        : t("personal.todo.dateCreatedNone")
                  }
                  onClick={() =>
                    setCreatedSort((current) =>
                      current === "newest"
                        ? "oldest"
                        : current === "oldest"
                          ? "none"
                          : "newest",
                    )
                  }
                >
                  {createdSort === "newest" ? (
                    <CalendarArrowDown
                      className="personal-todo-clean-sticky__icon"
                      aria-hidden
                      strokeWidth={2}
                    />
                  ) : createdSort === "oldest" ? (
                    <CalendarArrowUp
                      className="personal-todo-clean-sticky__icon"
                      aria-hidden
                      strokeWidth={2}
                    />
                  ) : (
                    <CalendarDays
                      className="personal-todo-clean-sticky__icon"
                      aria-hidden
                      strokeWidth={2}
                    />
                  )}
                  <span className="personal-todo-clean-sticky__tool-label">
                    {t("personal.todo.createdShort")}
                  </span>
                </Button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
        <PersonalTodoFilterRail activeTab={tab} counts={counts} onChange={changeTab} />
      </PersonalTopBarExtension>

      <div className="personal-todo-clean-layout" data-testid="personal-todo-tasklist-layout">
        <section
          className="personal-todo-clean-list"
          data-testid="personal-todo-tasklist-card"
          aria-label={t("personal.todo.cardTitle")}
        >
          {listed.length === 0 ? (
            <EmptyState
              align="center"
              appearance="clean"
              icon={<Users className="size-5" strokeWidth={1.75} />}
              title={t(emptyState.titleKey)}
              detail={t(emptyState.detailKey)}
              className="personal-todo-clean-empty"
            />
          ) : (
            <PersonalTodoBoard
              items={listed}
              grouped={canGroup && grouped}
              renderItem={renderTodoRow}
            />
          )}
        </section>
      </div>

      <PersonalTodoFormSheet
        open={formSheetOpen}
        mode={editingTodo ? "edit" : "create"}
        todo={editingTodo}
        createPrefill={createPrefill}
        onOpenChange={(next) => {
          setFormSheetOpen(next);
          if (!next) {
            setEditingTodo(null);
            setCreatePrefill(null);
          }
        }}
        onSaved={() => setConflictBanner(false)}
      />

      <ExitsConfirmDialog
        open={Boolean(pendingSoftDelete)}
        onOpenChange={(next) => {
          if (!next && !actionMutation.isPending) {
            setPendingSoftDelete(null);
          }
        }}
        variant="danger"
        icon={Trash2}
        title={t("personal.todo.deleteConfirmTitle")}
        description={t("personal.todo.deleteConfirmDetail")}
        supporting={
          <ExitsConfirmDialogSupport>
            {t("personal.todo.deleteConfirmSupport")}
          </ExitsConfirmDialogSupport>
        }
        confirmLabel={t("personal.todo.deleteConfirm")}
        cancelLabel={t("people.add.cancel")}
        pending={actionMutation.isPending}
        onConfirm={() => {
          if (pendingSoftDelete) {
            actionMutation.mutate({ action: "cancel", todo: pendingSoftDelete });
          }
        }}
        data-testid="todo-soft-delete-confirm"
      />

      <ExitsConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(next) => {
          if (!next && !deleteMutation.isPending) {
            setPendingDelete(null);
          }
        }}
        variant="danger"
        icon={Trash2}
        title={t("personal.todo.deletePermanentConfirmTitle")}
        description={t("personal.todo.deletePermanentConfirmDetail")}
        supporting={
          <ExitsConfirmDialogSupport icon={AlertTriangle}>
            {t("personal.todo.deletePermanentConfirmSupport")}
          </ExitsConfirmDialogSupport>
        }
        confirmLabel={t("personal.todo.deletePermanentConfirm")}
        cancelLabel={t("people.add.cancel")}
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (pendingDelete) {
            deleteMutation.mutate(pendingDelete);
          }
        }}
        data-testid="todo-delete-confirm"
      />
    </div>
  );
}

function statusBadgeTone(status: string): ExitsSemanticTone {
  switch (status) {
    case "Completed":
      return "success";
    case "Cancelled":
      return "neutral";
    default:
      return "info";
  }
}

export function PersonalTodoDetailPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { todoId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const wantsEdit = searchParams.get("edit") === "1";
  const queryClient = useQueryClient();
  const online = useBrowserOnline();
  const offline = usePersonalOfflineContext();
  /** Blocks ?edit=1 from re-opening after Save/Cancel while the URL is still catching up. */
  const suppressAutoEditRef = useRef(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [conflictBanner, setConflictBanner] = useState(false);
  const [formSheetOpen, setFormSheetOpen] = useState(false);
  const [cachedTodo, setCachedTodo] = useState<CachedPersonalTodo | null>(null);
  const [softDeleteConfirmOpen, setSoftDeleteConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const toast = useExitsToast();
  const statusUndo = usePersonalTodoStatusUndo();

  function clearEditQueryParam() {
    if (searchParams.get("edit") !== "1") {
      return;
    }
    setSearchParams(
      (prev) => {
        const nextParams = new URLSearchParams(prev);
        nextParams.delete("edit");
        return nextParams;
      },
      { replace: true },
    );
  }

  function openEditSheet() {
    suppressAutoEditRef.current = true;
    clearEditQueryParam();
    setFormSheetOpen(true);
  }

  async function applyTodoUpdate(updated: PersonalTodoDto) {
    queryClient.setQueryData(["personal", "todos", updated.id], updated);
    queryClient.setQueryData<PersonalTodoDto[]>(["personal", "todos"], (previous) =>
      previous
        ? previous.map((row) => (row.id === updated.id ? updated : row))
        : previous,
    );
    if (offline) {
      await cachePersonalTodo(offline.db, offline.scopeBinding, updated);
      setCachedTodo({
        ...updated,
        origin: "Server",
        serverId: updated.id,
        pendingLocalChange: false,
      });
    }
  }

  const todoQuery = useQuery({
    queryKey: ["personal", "todos", todoId],
    queryFn: ({ signal }) => getPersonalTodo(todoId, signal),
    enabled: Boolean(todoId) && online,
    meta: { suppressGlobalError: true, operation: "get personal todo" },
  });

  useEffect(() => {
    if (!offline || !todoQuery.data) {
      return;
    }
    void cachePersonalTodo(offline.db, offline.scopeBinding, todoQuery.data);
  }, [offline, todoQuery.data]);

  useEffect(() => {
    if (!offline || !todoId) {
      return;
    }
    let cancelled = false;
    void getCachedPersonalTodo(offline.db, offline.scopeBinding, todoId).then((row) => {
      if (!cancelled) {
        setCachedTodo(row);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [offline, todoId, todoQuery.dataUpdatedAt]);

  const usingCache = !online || todoQuery.isError;

  useEffect(() => {
    if (!wantsEdit) {
      suppressAutoEditRef.current = false;
      return;
    }
    if (formSheetOpen || suppressAutoEditRef.current) {
      return;
    }
    const todo = usingCache
      ? cachedTodo ?? todoQuery.data ?? null
      : (todoQuery.data ?? null);
    if (!todo || todo.status !== "Open") {
      return;
    }
    setFormSheetOpen(true);
    clearEditQueryParam();
  }, [cachedTodo, formSheetOpen, todoQuery.data, usingCache, wantsEdit]);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
    await queryClient.invalidateQueries({ queryKey: ["personal", "todos", todoId] });
  };

  const actionMutation = useMutation({
    mutationFn: async ({
      action,
      todo,
    }: {
      action: PersonalTodoTransition;
      todo: PersonalTodoDto;
      fromUndo?: boolean;
    }) => {
      if (!online) {
        throw new Error("online-required");
      }
      const body = { expectedVersion: todo.version };
      if (action === "complete") {
        return completePersonalTodo(todo.id, body);
      }
      if (action === "reopen") {
        return reopenPersonalTodo(todo.id, body);
      }
      return cancelPersonalTodo(todo.id, body);
    },
    onMutate: (variables) => {
      if (
        variables.action === "complete" ||
        variables.action === "reopen" ||
        variables.action === "cancel"
      ) {
        const generation = statusUndo.beginStatusAttempt(variables.todo.id);
        if (generation == null) {
          throw new Error("status-pending");
        }
        return { generation };
      }
      return {};
    },
    onSuccess: async (updated, variables, context) => {
      setSoftDeleteConfirmOpen(false);
      await applyTodoUpdate(updated);
      await invalidate();
      if (variables.action === "cancel") {
        if (!variables.fromUndo && context?.generation != null) {
          const generation = context.generation;
          toast.show({
            title: t("personal.todo.deletedToast"),
            tone: "success",
            durationMs: 5000,
            action: {
              label: t("personal.todo.undo"),
              onClick: () => {
                if (
                  !statusUndo.isCurrentAttempt(updated.id, generation) ||
                  statusUndo.isStatusPending(updated.id)
                ) {
                  return;
                }
                actionMutation.mutate({
                  action: "reopen",
                  todo: updated,
                  fromUndo: true,
                });
              },
            },
          });
        }
        return;
      }
      if (
        !variables.fromUndo &&
        context?.generation != null &&
        (variables.action === "complete" || variables.action === "reopen")
      ) {
        const generation = context.generation;
        if (variables.action === "reopen" && variables.todo.status === "Cancelled") {
          toast.success(t("personal.todo.restoredToast"));
          return;
        }
        statusUndo.showStatusSuccessToast({
          todoId: variables.todo.id,
          generation,
          completed: variables.action === "complete",
          afterTodo: updated,
          onUndo: (afterTodo) => {
            if (statusUndo.isStatusPending(afterTodo.id)) {
              return;
            }
            actionMutation.mutate({
              action: variables.action === "complete" ? "reopen" : "complete",
              todo: afterTodo,
              fromUndo: true,
            });
          },
        });
      }
    },
    onSettled: (_data, error, variables) => {
      if (
        (variables.action === "complete" ||
          variables.action === "reopen" ||
          variables.action === "cancel") &&
        !(error instanceof Error && error.message === "status-pending")
      ) {
        statusUndo.endStatusAttempt(variables.todo.id);
      }
    },
    onError: (error, variables) => {
      if (error instanceof Error && error.message === "status-pending") {
        return;
      }
      if (
        variables.action === "complete" ||
        variables.action === "reopen" ||
        variables.action === "cancel"
      ) {
        statusUndo.showStatusErrorToast(
          error instanceof Error && error.message !== "online-required"
            ? mutationErrorMessage(error, t)
            : undefined,
        );
      }
      if (error instanceof Error && error.message === "online-required") {
        setFormError(t("offline.requiredPersonalTodo"));
        return;
      }
      if (isTodoConcurrencyConflict(error)) {
        setConflictBanner(true);
      }
      setFormError(mutationErrorMessage(error, t));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (todo: PersonalTodoDto) => {
      if (!online) {
        throw new Error("online-required");
      }
      await deletePersonalTodo(todo.id, { expectedVersion: todo.version });
    },
    onSuccess: async (_data, todo) => {
      setDeleteConfirmOpen(false);
      if (offline) {
        await removeCachedPersonalTodo(offline.db, todo.id);
      }
      await queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
      await queryClient.removeQueries({ queryKey: ["personal", "todos", todo.id] });
      toast.success(t("personal.todo.permanentlyDeletedToast"));
      navigate(personalPageBackNav.todo.to);
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "online-required") {
        setFormError(t("offline.requiredPersonalTodo"));
        toast.error(t("error.title"), t("offline.requiredPersonalTodo"));
        return;
      }
      if (isTodoConcurrencyConflict(error)) {
        setConflictBanner(true);
      }
      const message = mutationErrorMessage(error, t);
      setFormError(message);
      toast.error(t("error.title"), message);
    },
  });

  if (online && todoQuery.isPending) return <LoadingSkeleton label={t("personal.todo.loading")} />;

  const todo: PersonalTodoDto | null = usingCache
    ? cachedTodo ?? todoQuery.data ?? null
    : (todoQuery.data ?? null);
  if (!todo) {
    return (
      <div className="personal-todo-detail personal-page exits-page flex min-w-0 flex-col">
        <PageHeader
          variant="compact"
          contextual
          title={t("personal.todo.detailTitle")}
          backTo={personalPageBackNav.todo.to}
          backLabel={t("personal.todo.back")}
          backTestId="page-header-back-todo-detail"
        />
        <div className="personal-todo-detail__body">
          <ErrorState
            title={t("personal.todo.loadErrorTitle")}
            detail={
              usingCache && !todoQuery.data
                ? t("offline.todoNotCached")
                : loadErrorDetail(todoQuery.error, t)
            }
            error={usingCache ? undefined : todoQuery.error}
            operation="get personal todo"
          />
        </div>
      </div>
    );
  }

  const offlineBlocked = !online;
  const completed = todo.status === "Completed";
  const checkboxDisabled =
    todo.status === "Cancelled" || actionMutation.isPending || offlineBlocked;

  type TodoMoreAction = {
    id: string;
    title: string;
    Icon: LucideIcon;
    testId: string;
    disabled?: boolean;
    destructive?: boolean;
    iconClassName?: string;
    onSelect: () => void;
  };

  const moreActions: TodoMoreAction[] = [];
  if (todo.status === "Open") {
    moreActions.push({
      id: "edit",
      title: t("personal.todo.edit"),
      Icon: Pencil,
      testId: "todo-detail-edit",
      iconClassName: "text-[var(--exs-info,#0ea5e9)]",
      onSelect: () => openEditSheet(),
    });
    moreActions.push({
      id: "cancel",
      title: t("personal.todo.delete"),
      Icon: Trash2,
      testId: "todo-detail-cancel",
      disabled: offlineBlocked || actionMutation.isPending,
      destructive: true,
      onSelect: () => setSoftDeleteConfirmOpen(true),
    });
  } else if (todo.status === "Completed") {
    moreActions.push({
      id: "cancel-completed",
      title: t("personal.todo.delete"),
      Icon: Trash2,
      testId: "todo-detail-cancel-completed",
      disabled: offlineBlocked || actionMutation.isPending,
      destructive: true,
      onSelect: () => setSoftDeleteConfirmOpen(true),
    });
  } else if (todo.status === "Cancelled") {
    moreActions.push({
      id: "reactivate",
      title: t("personal.todo.reactivate"),
      Icon: RotateCcw,
      testId: "todo-detail-reactivate",
      disabled: offlineBlocked || actionMutation.isPending || deleteMutation.isPending,
      iconClassName: "text-[var(--exs-info,#0ea5e9)]",
      onSelect: () => actionMutation.mutate({ action: "reopen", todo }),
    });
    moreActions.push({
      id: "delete",
      title: t("personal.todo.deletePermanentConfirm"),
      Icon: Trash2,
      testId: "todo-detail-delete",
      disabled: offlineBlocked || actionMutation.isPending || deleteMutation.isPending,
      destructive: true,
      onSelect: () => setDeleteConfirmOpen(true),
    });
  }

  return (
    <div
      className="personal-todo-detail personal-page exits-page flex min-w-0 flex-col"
      data-testid="personal-todo-detail"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.todo.detailTitle")}
        backTo={personalPageBackNav.todo.to}
        backLabel={t("personal.todo.back")}
        backTestId="page-header-back-todo-detail"
        actions={
          moreActions.length > 0 ? (
            <DropdownMenu open={moreOpen} onOpenChange={setMoreOpen}>
              <ExitsTooltip
                content={t("personal.todo.moreOptions")}
                placement="bottom"
                disabled={moreOpen}
              >
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    shape="pill"
                    variant="ghost"
                    tone="neutral"
                    aria-label={t("personal.todo.moreOptions")}
                    aria-haspopup="menu"
                    data-testid="todo-detail-more"
                  >
                    <MoreHorizontal className="size-[1.125rem]" aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
              </ExitsTooltip>
              <DropdownMenuContent
                align="end"
                side="bottom"
                sideOffset={8}
                collisionPadding={12}
                className="min-w-[11.5rem]"
                data-testid="todo-detail-more-menu"
              >
                {moreActions.map((action) => {
                  const Icon = action.Icon;
                  return (
                    <DropdownMenuItem
                      key={action.id}
                      disabled={action.disabled}
                      variant={action.destructive ? "destructive" : "default"}
                      data-testid={action.testId}
                      className={cn(
                        "h-9 min-h-9 gap-2 rounded-[var(--exs-radius-option,0.5rem)] px-2.5 py-0",
                        !action.destructive && EXITS_SELECT_ITEM_HIGHLIGHT_CLASS,
                        !action.destructive && "focus:bg-[color-mix(in_srgb,var(--exs-primary)_12%,transparent)]",
                      )}
                      onSelect={() => {
                        action.onSelect();
                      }}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          action.destructive ? undefined : action.iconClassName,
                        )}
                        aria-hidden
                      />
                      {action.title}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null
        }
      />

      <div className="personal-todo-detail__body">
        {usingCache ? <OfflineNotice message={t("offline.todoCachedNotice")} /> : null}

        {conflictBanner ? (
          <TodoConflictBanner
            onReload={() => {
              setConflictBanner(false);
              void invalidate();
            }}
          />
        ) : null}

        <section className="personal-todo-detail__summary" aria-label={t("personal.todo.detailTitle")}>
          <div className="personal-todo-detail__title-row">
            <ExitsAnimatedTaskCheckbox
              taskId={todo.id}
              checked={completed}
              disabled={checkboxDisabled}
              busy={actionMutation.isPending}
              label={
                completed ? t("personal.todo.reopen") : t("personal.todo.complete")
              }
              testId="todo-detail-complete-check"
              onCheckedChange={(nextChecked) => {
                if (checkboxDisabled) return;
                if (statusUndo.isStatusPending(todo.id)) return;
                if (nextChecked && todo.status === "Open") {
                  actionMutation.mutate({ action: "complete", todo });
                } else if (!nextChecked && todo.status === "Completed") {
                  actionMutation.mutate({ action: "reopen", todo });
                }
              }}
            />
            <ExitsAnimatedTaskTitle
              taskId={todo.id}
              completed={completed}
              className="personal-todo-detail__title"
              testId="todo-detail-title"
            >
              {todo.title}
            </ExitsAnimatedTaskTitle>
          </div>
          <div className="exits-badge-group">
            <Badge tone={statusBadgeTone(todo.status)} appearance="soft" size="sm">
              {t(statusLabelKey(todo.status))}
            </Badge>
            <Badge tone={priorityBadgeTone(todo.priority)} appearance="soft" size="sm">
              {t(priorityLabelKey(todo.priority))}
            </Badge>
          </div>
          <WaitingChip pending={cachedTodo?.pendingLocalChange === true} />
        </section>

        <section className="personal-todo-detail__meta">
          {todo.notes ? (
            <div>
              <p className="personal-todo-detail__meta-label">{t("personal.todo.notes")}</p>
              <p className="personal-todo-detail__meta-value">{todo.notes}</p>
            </div>
          ) : null}
          <div>
            <p className="personal-todo-detail__meta-label">{t("personal.todo.dueLabel")}</p>
            <p className="personal-todo-detail__meta-value">
              {todo.dueAtUtc
                ? new Date(todo.dueAtUtc).toLocaleString()
                : t("personal.todo.noDue")}
            </p>
          </div>
          {todo.reminderAtUtc ? (
            <div>
              <p className="personal-todo-detail__meta-label">{t("personal.todo.reminderAt")}</p>
              <p className="personal-todo-detail__meta-value">
                {new Date(todo.reminderAtUtc).toLocaleString()}
                {" · "}
                {todo.reminderNotifiedAtUtc
                  ? t("personal.todo.reminderDelivered")
                  : t("personal.todo.reminderPending")}
              </p>
              {online ? (
                <p className="personal-todo-detail__meta-label mt-1">
                  {t("personal.todo.reminderServerHint")}
                </p>
              ) : (
                <OfflineNotice message={t("offline.todoNoReminders")} />
              )}
            </div>
          ) : null}
          {todo.relatedEntityType && todo.relatedEntityId ? (
            <TodoRelatedEntityLink
              relatedEntityType={todo.relatedEntityType}
              relatedEntityId={todo.relatedEntityId}
              label={todo.relatedEntityId}
            />
          ) : null}
          {formError ? (
            <Notice tone="danger" testId="todo-detail-error">
              {formError}
            </Notice>
          ) : null}
        </section>
      </div>

      <PersonalTodoFormSheet
        open={formSheetOpen}
        mode="edit"
        todo={todo}
        onOpenChange={(next) => {
          setFormSheetOpen(next);
          if (!next) {
            suppressAutoEditRef.current = true;
            clearEditQueryParam();
          }
        }}
        onSaved={async (updated) => {
          setConflictBanner(false);
          await applyTodoUpdate(updated);
        }}
      />

      <ExitsConfirmDialog
        open={softDeleteConfirmOpen}
        onOpenChange={(next) => {
          if (!actionMutation.isPending) {
            setSoftDeleteConfirmOpen(next);
          }
        }}
        variant="danger"
        icon={Trash2}
        title={t("personal.todo.deleteConfirmTitle")}
        description={t("personal.todo.deleteConfirmDetail")}
        supporting={
          <ExitsConfirmDialogSupport>
            {t("personal.todo.deleteConfirmSupport")}
          </ExitsConfirmDialogSupport>
        }
        confirmLabel={t("personal.todo.deleteConfirm")}
        cancelLabel={t("people.add.cancel")}
        pending={actionMutation.isPending}
        onConfirm={() => {
          actionMutation.mutate({ action: "cancel", todo });
        }}
        data-testid="todo-detail-soft-delete-confirm"
      />

      <ExitsConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={(next) => {
          if (!deleteMutation.isPending) {
            setDeleteConfirmOpen(next);
          }
        }}
        variant="danger"
        icon={Trash2}
        title={t("personal.todo.deletePermanentConfirmTitle")}
        description={t("personal.todo.deletePermanentConfirmDetail")}
        supporting={
          <ExitsConfirmDialogSupport icon={AlertTriangle}>
            {t("personal.todo.deletePermanentConfirmSupport")}
          </ExitsConfirmDialogSupport>
        }
        confirmLabel={t("personal.todo.deletePermanentConfirm")}
        cancelLabel={t("people.add.cancel")}
        pending={deleteMutation.isPending}
        onConfirm={() => {
          deleteMutation.mutate(todo);
        }}
        data-testid="todo-detail-delete-confirm"
      />
    </div>
  );
}

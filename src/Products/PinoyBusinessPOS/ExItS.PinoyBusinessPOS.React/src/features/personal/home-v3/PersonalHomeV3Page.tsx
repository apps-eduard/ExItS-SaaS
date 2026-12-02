import { useLayoutEffect, useMemo, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useReducedMotion } from "motion/react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  BriefcaseBusiness,
  ChevronRight,
  HandCoins,
  History,
  Info,
  ListChecks,
  ListTodo,
  Plus,
  Store,
  TriangleAlert,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { MessageKey } from "@/i18n/messages";
import {
  completePersonalTodo,
  reopenPersonalTodo,
  type PersonalTodoDto,
} from "@/api/platform/personal-todo-client";
import { Button } from "@/components/shadcn/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { ErrorState } from "@/components/exits/ErrorState";
import {
  ExitsQuickActions,
  type ExitsQuickActionItem,
} from "@/components/exits/ExitsQuickActions";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { ExitsSignatureFinancialCarousel } from "@/components/exits/signature-financial";
import {
  ExitsAnimatedTodoList,
  ExitsHomeTodoEmpty,
  ExitsHomeTodoRow,
  useExitsTodoPresentation,
} from "@/components/exits/todo";
import { usePersonalTodoStatusUndo } from "@/features/personal/todo/usePersonalTodoStatusUndo";
import { usePreferences } from "@/hooks/usePreferences";
import { usePersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { usePersonalPageChrome } from "@/features/personal/personal-page-chrome";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import { PersonalHomeV3Shell } from "@/features/personal/home-v3/PersonalHomeV3Shell";
import { usePersonalHomeV3Model } from "@/features/personal/home-v3/use-personal-home-v3-model";
import {
  formatHomeActivityWhen,
  type HomeRecentActivityIcon,
} from "@/features/personal/home-recent-activity";
import {
  EXITS_DESIGN_SYSTEM_VALUE,
  mapPrimaryPreferenceToExs,
  resolveExsTheme,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { buildStudioShapeCssVars } from "@/features/shadcn-standards/design-studio/studio-shapes";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveUserDisplayName } from "@/lib/user-display";
import { useSession } from "@/session/SessionProvider";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import "@/features/personal/home-v3/personal-home-v3-page.css";

function activityIcon(kind: HomeRecentActivityIcon): LucideIcon {
  switch (kind) {
    case "notification":
      return BellRing;
    case "utang-loan":
      return HandCoins;
    case "utang-payment":
      return Wallet;
    case "order":
      return Store;
    case "todo":
      return ListTodo;
    default:
      return History;
  }
}

function activityTone(kind: HomeRecentActivityIcon): "lent" | "owe" | "neutral" {
  if (kind === "utang-loan" || kind === "utang-payment") return "lent";
  if (kind === "order") return "owe";
  return "neutral";
}

/**
 * Official Personal Home — premium fintech dashboard + navigation shell (Home V3).
 * Canonical route: `/personal/home`.
 * Greeting Top Bar + UI Standards Appearance host are owned by PersonalShell.
 */
export function PersonalHomeV3Page() {
  const { t } = useI18n();
  const { session } = useSession();
  const reduceMotion = useReducedMotion();
  const queryClient = useQueryClient();
  const model = usePersonalHomeV3Model();
  const displayName = resolveUserDisplayName(session) || t("account.signedIn");
  const avatarPhotoSrc = profilePhotoSrc(usePersonalAvatarPhoto());
  const { setHomeGreeting } = usePersonalPageChrome();
  const { preferences: prefs } = usePreferences();
  const studio = useOptionalDesignStudioControls();
  const palette = studio?.palette ?? mapPrimaryPreferenceToExs(prefs.primaryColor);
  const previewTheme = studio?.resolvedTheme ?? resolveExsTheme(prefs.theme);
  const shapeVars = useMemo(
    () =>
      studio
        ? buildStudioShapeCssVars({
            buttonShape: studio.buttonShape,
            fieldShape: studio.fieldShape,
            badgeShape: studio.badgeShape,
          })
        : undefined,
    [studio],
  );
  const [todoTab, setTodoTab] = useState<"today" | "upcoming" | "overdue">("today");
  const [todoActingId, setTodoActingId] = useState<string | null>(null);
  const todoPresentation = useExitsTodoPresentation({
    reduceMotion: Boolean(reduceMotion),
  });
  const statusUndo = usePersonalTodoStatusUndo();

  const todoActionMutation = useMutation({
    mutationFn: async ({
      todo,
      complete,
    }: {
      todo: PersonalTodoDto;
      complete: boolean;
      fromUndo?: boolean;
    }) => {
      const body = { expectedVersion: todo.version };
      if (complete) {
        return completePersonalTodo(todo.id, body);
      }
      return reopenPersonalTodo(todo.id, body);
    },
    onMutate: (variables) => {
      setTodoActingId(variables.todo.id);
      const generation = statusUndo.beginStatusAttempt(variables.todo.id);
      if (generation == null) {
        throw new Error("status-pending");
      }
      if (variables.complete) {
        todoPresentation.beginComplete(variables.todo.id, {
          willLeaveList: true,
          snapshot: variables.todo,
        });
      } else {
        todoPresentation.beginReopen(variables.todo.id, {
          willLeaveList: false,
          snapshot: variables.todo,
        });
      }
      return { generation };
    },
    onError: (error, variables) => {
      if (error instanceof Error && error.message === "status-pending") {
        return;
      }
      todoPresentation.rollback(
        variables.todo.id,
        variables.todo.status === "Completed",
      );
      statusUndo.showStatusErrorToast();
    },
    onSuccess: async (updated, variables, context) => {
      /* Invalidate immediately — presentation hold keeps the row mounted for Motion. */
      await queryClient.invalidateQueries({ queryKey: ["personal", "todos"] });
      if (!variables.fromUndo && context?.generation != null) {
        const generation = context.generation;
        statusUndo.showStatusSuccessToast({
          todoId: variables.todo.id,
          generation,
          completed: variables.complete,
          afterTodo: updated,
          onUndo: (afterTodo) => {
            if (statusUndo.isStatusPending(afterTodo.id)) {
              return;
            }
            todoActionMutation.mutate({
              todo: afterTodo,
              complete: !variables.complete,
              fromUndo: true,
            });
          },
        });
      }
    },
    onSettled: (_data, error, variables) => {
      if (!(error instanceof Error && error.message === "status-pending")) {
        statusUndo.endStatusAttempt(variables.todo.id);
      }
      setTodoActingId(null);
    },
  });
  const hour = new Date().getHours();
  const greetingKey: MessageKey =
    hour < 12
      ? "personal.home.greetingMorning"
      : hour < 17
        ? "personal.home.greetingAfternoon"
        : "personal.home.greetingEvening";

  useLayoutEffect(() => {
    setHomeGreeting({
      displayName,
      greetingKey,
      avatarPhotoSrc,
    });
    return () => setHomeGreeting(null);
  }, [avatarPhotoSrc, displayName, greetingKey, setHomeGreeting]);

  if (model.dashboardQuery.isPending) {
    return (
      <PersonalHomeV3Shell reduceMotion={Boolean(reduceMotion)}>
        <div className="home-v3-page" data-testid="personal-home-v3-page" data-state="loading">
          <LoadingSkeleton label={t("personal.home.loading")} />
        </div>
      </PersonalHomeV3Shell>
    );
  }

  if (model.dashboardQuery.isError || !model.dashboardQuery.data || !model.financial) {
    return (
      <PersonalHomeV3Shell reduceMotion={Boolean(reduceMotion)}>
        <div className="home-v3-page flex flex-col gap-3" data-testid="personal-home-v3-page" data-state="error">
          <ErrorState
            title={t("personal.home.loadErrorTitle")}
            detail={t("personal.home.loadErrorDetail")}
          />
          <Button type="button" onClick={() => void model.dashboardQuery.refetch()}>
            {t("personal.home.retry")}
          </Button>
          <Link to="/personal/home" className="text-sm text-muted-foreground">
            {t("personal.nav.home")}
          </Link>
        </div>
      </PersonalHomeV3Shell>
    );
  }

  const dashboard = model.dashboardQuery.data;
  const financial = model.financial;
  const storeCount = model.storesToPayQuery.data?.storeCount ?? 0;
  const peopleCount = dashboard.contactCount ?? 0;
  const lentCount = model.utangQuickActionCounts.lent;
  const oweCount = model.utangQuickActionCounts.owe;

  const attentionTotal = model.attentionItems.reduce((sum, item) => sum + item.count, 0);
  const attentionSubtitle =
    attentionTotal === 1
      ? t("personal.home.attentionItemRequireOne")
      : t("personal.home.attentionItemsRequire").replace("{count}", String(attentionTotal));

  function formatAttentionDueDate(iso: string | null | undefined): string | null {
    if (!iso) return null;
    const due = new Date(iso);
    if (Number.isNaN(due.getTime())) return null;
    return due.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function attentionRowTitle(item: (typeof model.attentionItems)[number]): string {
    if (item.kind === "pendingConfirmation") return t("personal.home.attentionPending");
    if (item.kind === "overdue") return t("personal.home.attentionOverdue");
    return t("personal.home.attentionDueSoon");
  }

  function attentionRowMeta(item: (typeof model.attentionItems)[number]): string {
    if (item.kind === "pendingConfirmation") {
      return item.count === 1
        ? t("personal.home.attentionEntryMetaOne")
        : t("personal.home.attentionEntriesMeta").replace("{count}", String(item.count));
    }

    const dueLabel = formatAttentionDueDate(item.dueDateUtc);
    if (item.displayName) {
      return dueLabel ? `${item.displayName} · ${dueLabel}` : item.displayName;
    }

    if (item.kind === "overdue") {
      return item.count === 1
        ? t("personal.home.attentionPaymentMetaOne")
        : t("personal.home.attentionPaymentsMeta").replace("{count}", String(item.count));
    }

    return item.count === 1
      ? t("personal.home.attentionPaymentMetaOne")
      : t("personal.home.attentionPaymentsMeta").replace("{count}", String(item.count));
  }

  function attentionRowTone(
    item: (typeof model.attentionItems)[number],
  ): "critical" | "warning" | "information" {
    if (item.kind === "overdue") return "critical";
    if (item.kind === "dueSoon") return "warning";
    return "information";
  }

  return (
    <PersonalHomeV3Shell reduceMotion={Boolean(reduceMotion)}>
      <div
        className="home-v3-page"
        data-testid="personal-home-v3-page"
        data-exits-design-system={EXITS_DESIGN_SYSTEM_VALUE}
        data-exs-primary={palette}
        data-exs-theme={previewTheme}
        style={shapeVars as CSSProperties | undefined}
      >
        <div className="home-v3-dash">
          <div
            className="home-v3-dash__finance home-v3-dash__finance--responsive"
            data-testid="personal-home-v3-finance"
          >
            <ExitsSignatureFinancialCarousel
              lent={financial.lent}
              owe={financial.owe}
              store={
                model.storeFinancial ?? {
                  total: 0,
                  unpaidOrders: null,
                  creditLimit: null,
                  creditUsed: null,
                  availableCredit: null,
                  utilizationPercent: null,
                  panel: model.storeFinancialError ? "unavailable" : "no-credit",
                }
              }
              storeState={
                model.storeFinancialError || model.storeFinancial?.panel === "unavailable"
                  ? "unavailable"
                  : "ok"
              }
              storeLoading={model.storeFinancialLoading && !model.storeFinancial}
              title={t("personal.home.financialOverview")}
              lentLabel={t("personal.home.switchLent")}
              oweLabel={t("personal.home.switchOwe")}
              storeLabel={t("personal.home.switchStore")}
              totalLentLabel={t("personal.home.totalILent")}
              totalOweLabel={t("personal.home.totalIOwe")}
              totalStoreLabel={t("personal.home.totalStoreToPay")}
              myRecordsLabel={t("personal.home.kpiScopeMyRecord")}
              sharedLabel={t("personal.home.kpiScopeShared")}
              unpaidOrdersLabel={t("personal.home.unpaidOrders")}
              creditLimitLabel={t("personal.home.creditLimit")}
              creditUsedLabel={t("personal.home.creditUsed")}
              availableCreditLabel={t("personal.home.availableCredit")}
              noCreditTitle={t("personal.home.storeNoCreditTitle")}
              noCreditDetail={t("personal.home.storeNoCreditDetail")}
              lentEmptyTitle={t("personal.home.lentEmptyTitle")}
              lentEmptyDetail={t("personal.home.lentEmptyDetail")}
              oweEmptyTitle={t("personal.home.oweEmptyTitle")}
              oweEmptyDetail={t("personal.home.oweEmptyDetail")}
              debtNoCreditTitle={t("personal.home.storeDebtNoCreditTitle")}
              debtNoCreditDetail={t("personal.home.storeDebtNoCreditDetail")}
              unavailableTitle={t("personal.home.financialUnavailableTitle")}
              unavailableDetail={t("personal.home.financialUnavailableDetail")}
              ordersUnavailableLabel={t("personal.home.ordersUnavailable")}
              segmentAriaLabel={t("personal.home.financialSide")}
              lentDotLabel={t("personal.home.showILentCard")}
              oweDotLabel={t("personal.home.showIOweCard")}
              storeDotLabel={t("personal.home.showStoreCard")}
              forceReducedMotion={Boolean(reduceMotion)}
              testId="personal-home-v3"
            />
          </div>

          <div className="home-v3-dash__side">
            <ExitsQuickActions
              testId="personal-home-v3-quick-actions"
              ariaLabel={t("personal.home.quickActions")}
              actions={
                [
                  {
                    id: "business",
                    tone: "business",
                    to: "/personal/businesses",
                    Icon: BriefcaseBusiness,
                    label: t("personal.home.actionBusiness"),
                    testId: "personal-home-v3-qa-start",
                  },
                  {
                    id: "lent",
                    tone: "lent",
                    to: "/personal/utang/lent",
                    Icon: ArrowUpRight,
                    label: t("personal.home.actionLentShort"),
                    badge: lentCount,
                    testId: "personal-home-v3-qa-lent",
                    ariaLabel: `${t("personal.home.actionLentShort")}, ${lentCount}`,
                  },
                  {
                    id: "owe",
                    tone: "owe",
                    to: "/personal/utang/owe",
                    Icon: ArrowDownLeft,
                    label: t("personal.home.actionOweShort"),
                    badge: oweCount,
                    testId: "personal-home-v3-qa-owe",
                    ariaLabel: `${t("personal.home.actionOweShort")}, ${oweCount}`,
                  },
                  {
                    id: "stores",
                    tone: "stores",
                    to: "/personal/linked-merchants",
                    Icon: Store,
                    label: t("personal.home.actionStoresShort"),
                    badge: storeCount,
                    testId: "personal-home-v3-qa-stores",
                    ariaLabel: `${t("personal.home.actionStores")}, ${storeCount}`,
                  },
                  {
                    id: "people",
                    tone: "people",
                    to: "/personal/people",
                    Icon: Users,
                    label: t("personal.home.actionPeopleShort"),
                    badge: peopleCount,
                    testId: "personal-home-v3-qa-people",
                    ariaLabel: `${t("personal.home.actionPeople")}, ${peopleCount}`,
                  },
                ] satisfies ExitsQuickActionItem[]
              }
            />

            <section
              className={
                model.attentionItems.length === 0
                  ? "home-v3-attention home-v3-attention--calm"
                  : "home-v3-attention"
              }
              aria-label={t("personal.home.needsAttention")}
              data-testid="personal-home-v3-attention"
            >
              <header className="home-v3-attention__head">
                <div className="home-v3-attention__lead">
                  <span className="home-v3-attention__icon" aria-hidden>
                    {model.attentionItems.length === 0 ? (
                      <Info className="size-4" strokeWidth={2.25} />
                    ) : (
                      <TriangleAlert className="size-4" strokeWidth={2.25} />
                    )}
                  </span>
                  <div className="home-v3-attention__titles">
                    <h2 className="home-v3-attention__title">{t("personal.home.needsAttention")}</h2>
                    <p className="home-v3-attention__subtitle">
                      {model.attentionItems.length === 0
                        ? t("personal.home.attentionEmpty")
                        : attentionSubtitle}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="home-v3-attention__view-all"
                  asChild
                >
                  <Link to="/personal/utang" data-testid="personal-home-v3-attention-view-all">
                    {t("personal.home.viewAllUtang")}
                    <ChevronRight className="size-3.5 opacity-70" aria-hidden />
                  </Link>
                </Button>
              </header>

              {model.attentionItems.length > 0 ? (
                <ul className="home-v3-attention__rows">
                  {model.attentionItems.slice(0, 3).map((item) => {
                    const tone = attentionRowTone(item);
                    return (
                      <li key={item.key}>
                        <Link
                          to={item.href}
                          className={`home-v3-attention__row exits-accent-edge home-v3-attention__row--${tone}`}
                          data-severity={tone}
                          data-testid={`personal-home-v3-attention-${item.kind}`}
                        >
                          <span className="home-v3-attention__row-icon" aria-hidden>
                            <TriangleAlert className="size-3.5" strokeWidth={2.25} />
                          </span>
                          <span className="home-v3-attention__row-copy">
                            <span className="home-v3-attention__row-title">
                              {attentionRowTitle(item)}
                            </span>
                            <span className="home-v3-attention__row-meta">
                              {attentionRowMeta(item)}
                            </span>
                          </span>
                          <strong className="home-v3-attention__row-count tabular-nums">
                            {item.count}
                          </strong>
                          <ChevronRight
                            className="home-v3-attention__row-chevron size-4"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </section>
          </div>

          <div className="home-v3-dash__lower">
            <section
              className="home-v3-panel"
              aria-label={t("personal.home.todoSummary")}
              data-testid="personal-home-v3-tasks"
            >
              <div className="home-v3-panel__head">
                <h2 className="home-v3-panel__title">
                  <ListChecks
                    className="home-v3-panel__title-icon home-v3-panel__title-icon--todo"
                    size={20}
                    aria-hidden
                    data-testid="personal-home-v3-todo-heading-icon"
                  />
                  {t("personal.home.todoSummary")}
                </h2>
                <div className="flex items-center gap-1.5">
                  <Link
                    to="/personal/todo?add=1"
                    className="home-v3-icon-btn"
                    aria-label={t("personal.home.actionTodo")}
                    data-testid="personal-home-v3-todo-add"
                  >
                    <Plus className="size-4" aria-hidden />
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="home-v3-see-all-btn"
                    asChild
                  >
                    <Link to="/personal/todo" data-testid="personal-home-v3-todo-view-all">
                      {t("personal.home.viewAllTodo")}
                      <ArrowRight className="ms-1.5 size-4 opacity-70" aria-hidden />
                    </Link>
                  </Button>
                </div>
              </div>

              {model.todosQuery.isPending && model.cachedTodos.length === 0 ? (
                <p
                  className="m-0 text-sm text-muted-foreground"
                  data-testid="personal-home-v3-todo-loading"
                >
                  {t("personal.todo.loading")}
                </p>
              ) : model.todosQuery.isError && model.cachedTodos.length === 0 ? (
                <p
                  className="m-0 text-sm text-muted-foreground"
                  data-testid="personal-home-v3-todo-error"
                >
                  {t("personal.home.todoUnavailable")}
                </p>
              ) : model.todoCounts ? (
                <Tabs
                  value={todoTab}
                  onValueChange={(v) => setTodoTab(v as typeof todoTab)}
                  className="home-v3-todo-tabs"
                >
                  <TabsList
                    appearance="filled-pill"
                    aria-label={t("personal.home.todoSummary")}
                    data-testid="personal-home-v3-todo-tabs"
                    transition={reduceMotion ? { duration: 0 } : exitsTween.nav}
                  >
                    <TabsTrigger value="today" data-testid="personal-home-v3-todo-today">
                      {t("personal.todo.countToday")}
                      {model.todoCounts.today > 0 ? ` (${model.todoCounts.today})` : ""}
                    </TabsTrigger>
                    <TabsTrigger
                      value="upcoming"
                      data-testid="personal-home-v3-todo-upcoming"
                    >
                      {t("personal.todo.countUpcoming")}
                      {model.todoCounts.upcoming > 0
                        ? ` (${model.todoCounts.upcoming})`
                        : ""}
                    </TabsTrigger>
                    <TabsTrigger
                      value="overdue"
                      data-testid="personal-home-v3-todo-overdue"
                    >
                      {t("personal.todo.countOverdue")}
                      {model.todoCounts.overdue > 0
                        ? ` (${model.todoCounts.overdue})`
                        : ""}
                    </TabsTrigger>
                  </TabsList>

                  {(["today", "upcoming", "overdue"] as const).map((tab) => {
                    const rows = model.todosForTab(tab);
                    const visibleRows = todoPresentation.mergeVisible(
                      rows,
                      model.todosQuery.data ?? model.cachedTodos,
                    );
                    const emptyTitle =
                      tab === "today"
                        ? t("personal.home.todoEmptyTodayTitle")
                        : tab === "upcoming"
                          ? t("personal.home.todoEmptyUpcomingTitle")
                          : t("personal.home.todoEmptyOverdueTitle");
                    const emptyDetail =
                      tab === "today"
                        ? t("personal.home.todoEmptyTodayDetail")
                        : tab === "upcoming"
                          ? t("personal.home.todoEmptyUpcomingDetail")
                          : t("personal.home.todoEmptyOverdueDetail");
                    return (
                      <TabsContent
                        key={tab}
                        value={tab}
                        className="home-v3-todo-panel"
                        data-testid={`personal-home-v3-todo-panel-${tab}`}
                        transition={reduceMotion ? { duration: 0 } : exitsTween.normal}
                        exitTransition={reduceMotion ? { duration: 0 } : exitsTween.exit}
                      >
                        {visibleRows.length === 0 ? (
                          <ExitsHomeTodoEmpty
                            tab={tab}
                            title={emptyTitle}
                            detail={emptyDetail}
                            addLabel={t("personal.home.actionTodo")}
                            testId={
                              tab === todoTab ? "personal-home-v3-todo-empty" : undefined
                            }
                          />
                        ) : (
                          <ExitsAnimatedTodoList
                            className="home-v3-list"
                            testId={`personal-home-v3-todo-list-${tab}`}
                          >
                            {visibleRows.map((todo) => {
                              const completed = todoPresentation.visualCompleted(
                                todo.id,
                                todo.status === "Completed",
                              );
                              return (
                                <ExitsHomeTodoRow
                                  key={todo.id}
                                  id={todo.id}
                                  title={todo.title}
                                  detail={
                                    todo.dueAtUtc
                                      ? formatHomeActivityWhen(todo.dueAtUtc)
                                      : t("personal.todo.noDueDate")
                                  }
                                  completed={completed}
                                  busy={todoActingId === todo.id}
                                  completeLabel={t("personal.home.todoComplete")}
                                  reopenLabel={t("personal.home.todoReopen")}
                                  openLabel={t("personal.home.todoOpenTask")}
                                  href={`/personal/todo/${todo.id}`}
                                  forceReducedMotion={Boolean(reduceMotion)}
                                  testId={`personal-home-v3-todo-item-${todo.id}`}
                                  checkTestId={`personal-home-v3-todo-check-${todo.id}`}
                                  onExited={todoPresentation.onExited}
                                  onCheckedChange={(next) => {
                                    if (statusUndo.isStatusPending(todo.id)) {
                                      return;
                                    }
                                    todoActionMutation.mutate({
                                      todo,
                                      complete: next,
                                    });
                                  }}
                                />
                              );
                            })}
                          </ExitsAnimatedTodoList>
                        )}
                      </TabsContent>
                    );
                  })}
                </Tabs>
              ) : null}
            </section>

            <section
              className="home-v3-panel"
              aria-label={t("personal.home.recentActivity")}
              data-testid="personal-home-v3-activity"
            >
              <div className="home-v3-panel__head">
                <h2 className="home-v3-panel__title">
                  <History className="home-v3-panel__title-icon" aria-hidden />
                  {t("personal.home.recentActivity")}
                </h2>
                <Link to="/personal/notifications" className="home-v3-see-all">
                  {t("personal.home.viewAllActivity")}
                </Link>
              </div>
              {model.recentActivityLoading ? (
                <p className="m-0 text-sm text-muted-foreground">
                  {t("personal.home.activityLoading")}
                </p>
              ) : model.recentActivityUnavailable ? (
                <p className="m-0 text-sm text-muted-foreground">
                  {t("personal.home.activityUnavailable")}
                </p>
              ) : model.recentActivityItems.length === 0 ? (
                <div className="home-v3-empty" data-testid="personal-home-v3-activity-empty">
                  <p className="m-0">{t("personal.home.activityEmpty")}</p>
                </div>
              ) : (
                <ul className="home-v3-list">
                  {model.recentActivityItems.map((item) => {
                    const Icon = activityIcon(item.icon);
                    const tone = activityTone(item.icon);
                    return (
                      <li key={item.id}>
                        <Link
                          to={item.href}
                          className="home-v3-row"
                          data-testid={`personal-home-v3-activity-${item.id}`}
                        >
                          <span
                            className={
                              tone === "lent"
                                ? "home-v3-row__icon home-v3-row__icon--lent"
                                : tone === "owe"
                                  ? "home-v3-row__icon home-v3-row__icon--owe"
                                  : "home-v3-row__icon"
                            }
                            aria-hidden
                          >
                            <Icon className="size-3.5" />
                          </span>
                          <span className="home-v3-row__main">
                            <span className="home-v3-row__title">{item.title}</span>
                            {item.detail ? (
                              <span className="home-v3-row__detail">{item.detail}</span>
                            ) : null}
                          </span>
                          <time className="home-v3-row__meta" dateTime={item.at}>
                            {formatHomeActivityWhen(item.at)}
                          </time>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </PersonalHomeV3Shell>
  );
}

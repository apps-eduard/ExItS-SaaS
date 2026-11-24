import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  BellRing,
  BriefcaseBusiness,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Clock3,
  HandCoins,
  History,
  Home,
  Info,
  ListTodo,
  MoreHorizontal,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsThemeToggler } from "@/components/exits/ExitsThemeToggler";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { MoneyDisplay } from "@/components/exits/MoneyQuantity";
import { PersonAvatar } from "@/components/exits/PersonAvatar";
import {
  ExitsMobileBottomNav,
  type ExitsMobileNavItem,
} from "@/components/exits/mobile-nav/ExitsMobileBottomNav";
import { usePreferences } from "@/hooks/usePreferences";
import { PersonalGuideHomeCard } from "@/features/personal/guide/PersonalGuideHomeCard";
import { PersonalHomeKpiStrip } from "@/features/personal/PersonalHomeKpiStrip";
import { usePersonalAvatarPhoto } from "@/features/personal/personal-avatar-context";
import { profilePhotoSrc } from "@/features/personal/profile-photo";
import {
  formatHomeActivityWhen,
  type HomeRecentActivityIcon,
} from "@/features/personal/home-recent-activity";
import { usePersonalHomeV2Model } from "@/features/personal/home-v2/use-personal-home-v2-model";
import { usePersonalMobileNav } from "@/features/personal/personal-mobile-nav-context";
import { matchPersonalNavItem, PERSONAL_PRIMARY_NAV_ITEMS } from "@/features/personal/personal-nav-config";
import { PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";
import {
  EXITS_DESIGN_SYSTEM_VALUE,
  type ExsPrimaryPalette,
  resolveExsTheme,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { useOptionalDesignStudioControls } from "@/features/shadcn-standards/design-studio/studio-controls";
import { buildStudioShapeCssVars } from "@/features/shadcn-standards/design-studio/studio-shapes";
import { UiStandardsAppearanceHost } from "@/features/shadcn-standards/ui-standards-appearance/UiStandardsAppearanceHost";
import { todoAgendaTabHref } from "@/api/platform/personal-todo-client";
import { useI18n } from "@/i18n/I18nProvider";
import { resolveUserDisplayName } from "@/lib/user-display";
import { useSession } from "@/session/SessionProvider";
import { exitsFadeUp, exitsTween } from "@/lib/motion/exits-motion-presets";
import type { PrimaryColorPreference } from "@/lib/preferences/ui-preferences";
import "@/features/personal/home-v2/personal-home-v2.css";

function mapPrimaryToExs(primary: PrimaryColorPreference): ExsPrimaryPalette {
  if (primary === "violet" || primary === "indigo" || primary === "fuchsia") return "violet";
  if (primary === "orange" || primary === "rose") return "orange";
  if (primary === "teal" || primary === "cyan" || primary === "green") return "teal";
  return "blue";
}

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

function HeroAvatar({ name, photoSrc }: { name: string; photoSrc: string | null }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [photoSrc]);
  const show = Boolean(photoSrc) && !failed;
  return (
    <span className="personal-home-v2__avatar" data-testid="personal-home-v2-avatar">
      {show ? (
        <img src={photoSrc!} alt="" onError={() => setFailed(true)} />
      ) : (
        <PersonAvatar name={name} size="sm" className="personal-home-v2__avatar-fallback" />
      )}
    </span>
  );
}

/**
 * DEV preview: Personal Home V2 layered sheet redesign.
 * Live dashboard/API data — does not replace `/personal`.
 */
export function PersonalHomeV2Page() {
  return (
    <UiStandardsAppearanceHost provideControls syncDesignSystem floatingTrigger>
      <PersonalHomeV2PageInner />
    </UiStandardsAppearanceHost>
  );
}

function PersonalHomeV2PageInner() {
  const { t } = useI18n();
  const { session } = useSession();
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const { openNav } = usePersonalMobileNav();
  const model = usePersonalHomeV2Model();
  const displayName = resolveUserDisplayName(session) || t("account.signedIn");
  const avatarPhotoSrc = profilePhotoSrc(usePersonalAvatarPhoto());
  const { preferences: prefs } = usePreferences();
  const studio = useOptionalDesignStudioControls();
  const palette = studio?.palette ?? mapPrimaryToExs(prefs.primaryColor);
  const previewTheme = studio?.resolvedTheme ?? resolveExsTheme(prefs.theme);
  const shapeVars = useMemo(
    () =>
      studio
        ? buildStudioShapeCssVars({
            buttonShape: studio.buttonShape,
            fieldShape: studio.fieldShape,
            badgeShape: studio.badgeShape,
            cardShape: studio.cardShape,
            overlayShape: studio.overlayShape,
          })
        : undefined,
    [studio],
  );
  const [todoTab, setTodoTab] = useState<"today" | "upcoming" | "overdue">("today");

  useEffect(() => {
    const root = document.documentElement;
    const prevDs = root.getAttribute("data-exits-design-system");
    const prevTheme = root.getAttribute("data-exs-theme");
    const prevPrimary = root.getAttribute("data-exs-primary");
    const prevDark = root.classList.contains("dark");
    root.setAttribute("data-exits-design-system", EXITS_DESIGN_SYSTEM_VALUE);
    root.setAttribute("data-exs-theme", previewTheme);
    root.setAttribute("data-exs-primary", palette);
    root.classList.toggle("dark", previewTheme === "dark");
    return () => {
      if (prevDs) root.setAttribute("data-exits-design-system", prevDs);
      else root.removeAttribute("data-exits-design-system");
      if (prevTheme) root.setAttribute("data-exs-theme", prevTheme);
      else root.removeAttribute("data-exs-theme");
      if (prevPrimary) root.setAttribute("data-exs-primary", prevPrimary);
      else root.removeAttribute("data-exs-primary");
      root.classList.toggle("dark", prevDark);
    };
  }, [palette, previewTheme]);

  const navItems: ExitsMobileNavItem[] = useMemo(
    () => [
      {
        id: "home",
        label: t("personal.nav.home"),
        icon: Home,
        to: PERSONAL_HOME_HREF,
      },
      {
        id: "utang",
        label: t("personal.nav.utang"),
        icon: Wallet,
        to: "/personal/utang",
      },
      {
        id: "todo",
        label: t("personal.nav.todo"),
        icon: CheckSquare,
        to: "/personal/todo",
      },
      {
        id: "orders",
        label: t("personal.nav.orders"),
        icon: ListTodo,
        to: "/personal/orders",
      },
      {
        id: "more",
        label: t("personal.nav.more"),
        icon: MoreHorizontal,
        onSelect: openNav,
        ariaLabel: t("shell.openNavigation"),
      },
    ],
    [openNav, t],
  );

  const activeNavId =
    matchPersonalNavItem(
      location.pathname,
      PERSONAL_PRIMARY_NAV_ITEMS,
    ) ?? "home";

  const enter = reduceMotion
    ? { initial: false as const, animate: undefined }
    : {
        initial: exitsFadeUp.initial,
        animate: exitsFadeUp.animate,
        transition: exitsTween.expressive,
      };

  if (model.dashboardQuery.isPending) {
    return <LoadingSkeleton label={t("personal.home.loading")} />;
  }

  if (model.dashboardQuery.isError || !model.dashboardQuery.data) {
    return (
      <div className="personal-page exits-page flex min-w-0 flex-col gap-3">
        <ErrorState
          title={t("personal.home.loadErrorTitle")}
          detail={t("personal.home.loadErrorDetail")}
        />
        <Button type="button" onClick={() => void model.dashboardQuery.refetch()}>
          {t("personal.home.retry")}
        </Button>
        <p className="text-sm text-muted-foreground">
          <Link to="/personal">{t("personal.nav.home")}</Link>
        </p>
      </div>
    );
  }

  const dashboard = model.dashboardQuery.data;
  const storeCount = model.storesToPayQuery.data?.storeCount ?? 0;
  const peopleCount = dashboard.contactCount ?? 0;

  function attentionTitle(
    item: (typeof model.attentionItems)[number],
  ): string {
    if (item.kind === "pendingConfirmation") return t("personal.home.attentionPending");
    if (item.kind === "overdue") {
      return item.displayName
        ? t("personal.home.attentionOverdueOne").replace("{name}", item.displayName)
        : t("personal.home.attentionOverdue");
    }
    return item.displayName
      ? t("personal.home.attentionDueSoonOne").replace("{name}", item.displayName)
      : t("personal.home.attentionDueSoon");
  }

  const todoCountForTab =
    model.todoCounts == null
      ? null
      : todoTab === "today"
        ? model.todoCounts.today
        : todoTab === "upcoming"
          ? model.todoCounts.upcoming
          : model.todoCounts.overdue;

  return (
    <div
      className="personal-home-v2 exits-shadcn-scope"
      data-testid="personal-home-v2-page"
      data-exits-design-system={EXITS_DESIGN_SYSTEM_VALUE}
      data-exs-primary={palette}
      data-exs-theme={previewTheme}
      data-density={studio?.density}
      data-size={studio?.size}
      data-button-shape={studio?.buttonShape}
      data-field-shape={studio?.fieldShape}
      data-badge-shape={studio?.badgeShape}
      data-card-shape={studio?.cardShape}
      data-overlay-shape={studio?.overlayShape}
      data-reduced-motion={studio?.reducedMotionPreview ? "true" : undefined}
      style={shapeVars as CSSProperties | undefined}
    >
      <motion.header
        className="personal-home-v2__hero"
        data-testid="personal-home-v2-hero"
        {...enter}
      >
        <div className="personal-home-v2__topbar">
          <div className="personal-home-v2__identity">
            <HeroAvatar name={displayName} photoSrc={avatarPhotoSrc} />
            <p className="personal-home-v2__identity-name" data-testid="personal-home-v2-display-name">
              {displayName}
            </p>
          </div>
          <div className="personal-home-v2__top-actions">
            <ExitsThemeToggler
              className="personal-home-v2__top-action"
              data-testid="personal-home-v2-theme-toggler"
              {...(studio
                ? {
                    theme: studio.theme,
                    resolvedTheme: studio.resolvedTheme,
                    onThemeChange: studio.setTheme,
                  }
                : {})}
            />
            <Link
              to="/personal/notifications"
              className="personal-home-v2__top-action"
              aria-label={t("personal.social.notificationsTitle")}
              data-testid="personal-home-v2-notifications"
            >
              <Bell className="size-5" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="personal-home-v2__hero-kpis" data-testid="personal-home-v2-kpi-strip">
          <PersonalHomeKpiStrip dashboard={dashboard} showToolbar={false} />
        </div>
      </motion.header>

      <div className="personal-home-v2__body">
        <motion.div
          className="personal-home-v2__sheet"
          data-testid="personal-home-v2-sheet"
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 12 },
                animate: { opacity: 1, y: 0 },
                transition: { ...exitsTween.expressive, delay: 0.08 },
              })}
        >
          <motion.nav
            className="personal-home-v2__qa"
            aria-label={t("personal.home.quickActions")}
            data-testid="personal-home-v2-quick-actions"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 10 },
                  animate: { opacity: 1, y: 0 },
                  transition: { ...exitsTween.normal, delay: 0.05 },
                })}
          >
            <div className="personal-home-v2__qa-grid">
              <Link
                to="/personal/businesses"
                className="personal-home-v2__qa-item personal-home-v2__qa-item--business"
                data-testid="personal-home-v2-qa-start"
                data-qa-action="business"
              >
                <span className="personal-home-v2__qa-icon" aria-hidden>
                  <BriefcaseBusiness className="personal-home-v2__qa-glyph" strokeWidth={2.25} />
                </span>
                <span className="personal-home-v2__qa-label">
                  {t("personal.home.actionBusiness")}
                </span>
              </Link>
              <Link
                to="/personal/utang/lent"
                className="personal-home-v2__qa-item personal-home-v2__qa-item--lent"
                data-testid="personal-home-v2-qa-lent"
                data-qa-action="lent"
              >
                <span className="personal-home-v2__qa-icon" aria-hidden>
                  <ArrowUp className="personal-home-v2__qa-glyph" strokeWidth={2.25} />
                </span>
                <span className="personal-home-v2__qa-label">{t("personal.home.actionLent")}</span>
              </Link>
              <Link
                to="/personal/utang/owe"
                className="personal-home-v2__qa-item personal-home-v2__qa-item--owe"
                data-testid="personal-home-v2-qa-owe"
                data-qa-action="owe"
              >
                <span className="personal-home-v2__qa-icon" aria-hidden>
                  <ArrowDown className="personal-home-v2__qa-glyph" strokeWidth={2.25} />
                </span>
                <span className="personal-home-v2__qa-label">{t("personal.home.actionOwe")}</span>
              </Link>
              <Link
                to="/personal/linked-merchants"
                className="personal-home-v2__qa-item personal-home-v2__qa-item--stores"
                data-testid="personal-home-v2-qa-stores"
                data-qa-action="stores"
                aria-label={`${t("personal.home.actionStores")}, ${storeCount}`}
              >
                <span className="personal-home-v2__qa-icon">
                  <Store className="personal-home-v2__qa-glyph" strokeWidth={2.25} aria-hidden />
                  <strong
                    className="personal-home-v2__qa-badge"
                    data-testid="personal-home-v2-qa-stores-count"
                    aria-hidden
                  >
                    {storeCount}
                  </strong>
                </span>
                <span className="personal-home-v2__qa-label">{t("personal.home.actionStores")}</span>
              </Link>
              <Link
                to="/personal/people"
                className="personal-home-v2__qa-item personal-home-v2__qa-item--people"
                data-testid="personal-home-v2-qa-people"
                data-qa-action="people"
                aria-label={`${t("personal.home.actionPerson")}, ${peopleCount}`}
              >
                <span className="personal-home-v2__qa-icon">
                  <Users className="personal-home-v2__qa-glyph" strokeWidth={2.25} aria-hidden />
                  <strong
                    className="personal-home-v2__qa-badge"
                    data-testid="personal-home-v2-qa-people-count"
                    aria-hidden
                  >
                    {peopleCount}
                  </strong>
                </span>
                <span className="personal-home-v2__qa-label">{t("personal.home.actionPerson")}</span>
              </Link>
            </div>
          </motion.nav>

          <PersonalGuideHomeCard />

          <div className="personal-home-v2__sheet-stack">
              <section
                className="personal-home-v2__section"
                aria-label={t("personal.home.needsAttention")}
                data-testid="personal-home-v2-attention"
              >
                <div className="personal-home-v2__section-head">
                  <h2 className="personal-home-v2__section-title">
                    {t("personal.home.needsAttention")}
                  </h2>
                  <Link to="/personal/utang" className="personal-home-v2__see-all">
                    {t("personal.home.viewAllUtang")}
                    <ChevronRight className="ms-0.5 inline size-3.5 align-[-0.1em]" aria-hidden />
                  </Link>
                </div>
                {model.attentionItems.length === 0 ? (
                  <div className="personal-home-v2__empty" data-testid="personal-home-v2-attention-empty">
                    <span className="personal-home-v2__empty-icon" aria-hidden>
                      <Info className="size-4" />
                    </span>
                    <p className="m-0">{t("personal.home.attentionEmpty")}</p>
                  </div>
                ) : (
                  <ul className="personal-home-v2__list">
                    {model.attentionItems.map((item) => (
                      <li key={item.key}>
                        <Link
                          to={item.href}
                          className="personal-home-v2__row"
                          data-testid={`personal-home-v2-attention-${item.kind}`}
                        >
                          <span className="personal-home-v2__row-icon" aria-hidden>
                            <BellRing className="size-3.5" />
                          </span>
                          <span className="min-w-0">
                            <span className="personal-home-v2__row-title">
                              {attentionTitle(item)}
                            </span>
                          </span>
                          <span className="personal-home-v2__row-meta tabular-nums">{item.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section
                className="personal-home-v2__section"
                aria-label={t("personal.home.todoSummary")}
                data-testid="personal-home-v2-todo"
              >
                <div className="personal-home-v2__section-head">
                  <h2 className="personal-home-v2__section-title">
                    {t("personal.home.todoSummary")}
                  </h2>
                  <Link
                    to="/personal/todo"
                    className="personal-home-v2__see-all"
                    data-testid="personal-home-v2-todo-view-all"
                  >
                    {t("personal.home.viewAllTodo")}
                    <ChevronRight className="ms-0.5 inline size-3.5 align-[-0.1em]" aria-hidden />
                  </Link>
                </div>

                {model.todosQuery.isPending && model.cachedTodos.length === 0 ? (
                  <p className="m-0 text-sm text-muted-foreground">{t("personal.todo.loading")}</p>
                ) : model.todosQuery.isError && model.cachedTodos.length === 0 ? (
                  <p className="m-0 text-sm text-muted-foreground">
                    {t("personal.home.todoUnavailable")}
                  </p>
                ) : model.todoCounts ? (
                  <>
                    {model.usingCachedTodoCounts ? (
                      <p className="m-0 text-xs text-muted-foreground">
                        {t("personal.home.todoCachedSummary")}
                      </p>
                    ) : null}
                    <Tabs
                      value={todoTab}
                      onValueChange={(v) => setTodoTab(v as typeof todoTab)}
                      className="personal-home-v2__todo-tabs gap-2"
                    >
                      <TabsList
                        appearance="filled-pill"
                        aria-label={t("personal.home.todoSummary")}
                        data-testid="personal-home-v2-todo-tabs"
                      >
                        <TabsTrigger value="today" data-testid="personal-home-v2-todo-today">
                          {t("personal.todo.countToday")}
                          {model.todoCounts.today > 0 ? ` · ${model.todoCounts.today}` : ""}
                        </TabsTrigger>
                        <TabsTrigger value="upcoming" data-testid="personal-home-v2-todo-upcoming">
                          {t("personal.todo.countUpcoming")}
                          {model.todoCounts.upcoming > 0 ? ` · ${model.todoCounts.upcoming}` : ""}
                        </TabsTrigger>
                        <TabsTrigger value="overdue" data-testid="personal-home-v2-todo-overdue">
                          {t("personal.todo.countOverdue")}
                          {model.todoCounts.overdue > 0 ? ` · ${model.todoCounts.overdue}` : ""}
                        </TabsTrigger>
                      </TabsList>
                    </Tabs>
                    {(todoCountForTab ?? 0) === 0 ? (
                      <div className="personal-home-v2__empty" data-testid="personal-home-v2-todo-empty">
                        <span className="personal-home-v2__empty-icon" aria-hidden>
                          <CalendarDays className="size-4" />
                        </span>
                        <p className="m-0">{t("personal.home.todoEmpty")}</p>
                        <Button type="button" size="sm" variant="outline" asChild>
                          <Link to="/personal/todo?add=1">{t("personal.home.actionTodo")}</Link>
                        </Button>
                      </div>
                    ) : (
                      <Link
                        to={todoAgendaTabHref(todoTab)}
                        className="personal-home-v2__row"
                        data-testid="personal-home-v2-todo-open-tab"
                      >
                        <span className="personal-home-v2__row-icon" aria-hidden>
                          <Clock3 className="size-3.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="personal-home-v2__row-title">
                            {todoTab === "today"
                              ? t("personal.todo.countToday")
                              : todoTab === "upcoming"
                                ? t("personal.todo.countUpcoming")
                                : t("personal.todo.countOverdue")}
                          </span>
                          <span className="personal-home-v2__row-detail">
                            {t("personal.home.viewAllTodo")}
                          </span>
                        </span>
                        <span className="personal-home-v2__row-meta tabular-nums">
                          {todoCountForTab}
                        </span>
                      </Link>
                    )}
                  </>
                ) : null}
              </section>

              <section
                className="personal-home-v2__section"
                aria-label={t("personal.home.storesToPay")}
                data-testid="personal-home-v2-stores"
              >
                <div className="personal-home-v2__section-head">
                  <h2 className="personal-home-v2__section-title">
                    {t("personal.home.storesToPay")}
                  </h2>
                  <Link to="/personal/linked-merchants" className="personal-home-v2__see-all">
                    {t("personal.home.stores")}
                    <ChevronRight className="ms-0.5 inline size-3.5 align-[-0.1em]" aria-hidden />
                  </Link>
                </div>
                {(!model.online && !model.storesToPayQuery.data) ||
                model.storesToPayQuery.isError ? (
                  <p className="m-0 text-sm text-muted-foreground">
                    {t("personal.home.storesUnavailable")}
                  </p>
                ) : model.storesToPayQuery.isLoading ? (
                  <p className="m-0 text-sm text-muted-foreground">
                    {t("personal.home.storesLoading")}
                  </p>
                ) : model.storesToPayQuery.data?.preview.length ? (
                  <ul className="personal-home-v2__list">
                    {model.storesToPayQuery.data.preview.map((store) => (
                      <li key={`${store.organizationId}:${store.businessCustomerId}`}>
                        <Link to={store.href} className="personal-home-v2__row">
                          <span className="personal-home-v2__row-icon" aria-hidden>
                            <Store className="size-3.5" />
                          </span>
                          <span className="min-w-0">
                            <span className="personal-home-v2__row-title">{store.displayName}</span>
                          </span>
                          <span className="personal-home-v2__row-meta">
                            <MoneyDisplay amount={store.outstandingBalance} />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="personal-home-v2__empty" data-testid="personal-home-v2-stores-empty">
                    <span className="personal-home-v2__empty-icon" aria-hidden>
                      <Store className="size-4" />
                    </span>
                    <p className="m-0">
                      {storeCount === 0
                        ? t("personal.home.storesEmptyNone")
                        : t("personal.home.storesEmptyClear")}
                    </p>
                  </div>
                )}
              </section>

              <section
                className="personal-home-v2__section"
                aria-label={t("personal.home.recentActivity")}
                data-testid="personal-home-v2-activity"
              >
                <div className="personal-home-v2__section-head">
                  <h2 className="personal-home-v2__section-title">
                    {t("personal.home.recentActivity")}
                  </h2>
                  <Link
                    to="/personal/notifications"
                    className="personal-home-v2__see-all"
                    data-testid="personal-home-v2-activity-view-all"
                  >
                    {t("personal.home.viewAllActivity")}
                    <ChevronRight className="ms-0.5 inline size-3.5 align-[-0.1em]" aria-hidden />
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
                  <div className="personal-home-v2__empty" data-testid="personal-home-v2-activity-empty">
                    <span className="personal-home-v2__empty-icon" aria-hidden>
                      <History className="size-4" />
                    </span>
                    <p className="m-0">{t("personal.home.activityEmpty")}</p>
                  </div>
                ) : (
                  <ul className="personal-home-v2__list">
                    {model.recentActivityItems.map((item) => {
                      const Icon = activityIcon(item.icon);
                      return (
                        <li key={item.id}>
                          <Link
                            to={item.href}
                            className="personal-home-v2__row"
                            data-testid={`personal-home-v2-activity-${item.id}`}
                          >
                            <span className="personal-home-v2__row-icon" aria-hidden>
                              <Icon className="size-3.5" />
                            </span>
                            <span className="min-w-0">
                              <span className="personal-home-v2__row-title">{item.title}</span>
                              {item.detail ? (
                                <span className="personal-home-v2__row-detail">{item.detail}</span>
                              ) : null}
                            </span>
                            <time className="personal-home-v2__row-meta" dateTime={item.at}>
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
        </motion.div>
      </div>

      <ExitsMobileBottomNav
        items={navItems}
        activeId={activeNavId === "home" && location.pathname.includes("home-v2") ? "home" : activeNavId}
        layoutId="personal-home-v2-nav"
        className="personal-home-v2__nav"
        testId="personal-home-v2-bottom-nav"
        ariaLabel={t("personal.nav.aria")}
        surface="solid"
      />
    </div>
  );
}

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  FileText,
  HandCoins,
  List,
  Plus,
  Share2,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { getPersonalDashboard } from "@/api/platform/personal-dashboard-client";
import {
  listBorrowedRelationships,
  listLentRelationships,
  listPersonalContacts,
} from "@/api/platform/personal-utang-client";
import {
  ExitsQuickActions,
  type ExitsQuickActionItem,
} from "@/components/exits/ExitsQuickActions";
import { ExitsResponsiveDataView } from "@/components/exits/ExitsResponsiveDataView";
import { EmptyState } from "@/components/exits/EmptyState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { PageHeader } from "@/components/exits/PageHeader";
import {
  ExitsSignatureOwnershipCarousel,
  buildOwnershipFinancialFromDashboard,
} from "@/components/exits/signature-financial/ExitsSignatureOwnershipCarousel";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { useResponsiveDataLayout } from "@/components/exits/useResponsiveDataLayout";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { UtangAccountCard } from "@/features/personal/utang/UtangAccountCard";
import { UtangActiveAccountsTable } from "@/features/personal/utang/UtangActiveAccountsTable";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useReducedMotion } from "motion/react";

import {
  countSegment,
  filterUtangAccounts,
  isActiveUtangAccount,
  mergeUtangAccounts,
  sortUtangAccounts,
  type UtangAccountSegment,
} from "@/features/personal/utang/utang-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useBrowserOnline } from "@/connectivity/browser-online";
import "@/features/personal/home-v3/personal-home-v3-page.css";
import "@/features/personal/utang/personal-utang-hub.css";

export { PersonalMorePage } from "@/features/personal/more/PersonalMorePage";

function parseSegment(raw: string | null): UtangAccountSegment {
  if (raw === "lent" || raw === "owe" || raw === "mine" || raw === "shared") {
    return raw;
  }
  // Removed Direction / Ledgers tabs — old deep links fall back to All
  return "all";
}

const UTANG_FILTER_TABS: {
  key: UtangAccountSegment;
  labelKey:
    | "personal.utang.filterAll"
    | "personal.utang.filterOwedToMe"
    | "personal.utang.filterIOwe"
    | "personal.utang.ownershipMine"
    | "personal.utang.ownershipSharedWithMe";
  icon: typeof List;
}[] = [
  { key: "all", labelKey: "personal.utang.filterAll", icon: List },
  { key: "lent", labelKey: "personal.utang.filterOwedToMe", icon: HandCoins },
  { key: "owe", labelKey: "personal.utang.filterIOwe", icon: Wallet },
  { key: "mine", labelKey: "personal.utang.ownershipMine", icon: User },
  { key: "shared", labelKey: "personal.utang.ownershipSharedWithMe", icon: Share2 },
];

export function PersonalUtangHubPage() {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const reduceMotion = useReducedMotion();
  const { layout } = useResponsiveDataLayout();
  const [searchParams, setSearchParams] = useSearchParams();
  const segment = parseSegment(searchParams.get("segment"));
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const dashboardQuery = useQuery({
    queryKey: ["personal", "dashboard"],
    queryFn: ({ signal }) => getPersonalDashboard(signal),
  });
  const contactsQuery = useQuery({
    queryKey: ["personal", "utang", "contacts"],
    queryFn: ({ signal }) => listPersonalContacts(signal),
    enabled: online,
  });
  const lentQuery = useQuery({
    queryKey: ["personal", "utang", "lent"],
    queryFn: ({ signal }) => listLentRelationships(signal),
    enabled: online,
  });
  const oweQuery = useQuery({
    queryKey: ["personal", "utang", "owe"],
    queryFn: ({ signal }) => listBorrowedRelationships(signal),
    enabled: online,
  });

  const accountsLoading =
    online && (contactsQuery.isPending || lentQuery.isPending || oweQuery.isPending);
  const accountsError =
    online && (contactsQuery.isError || lentQuery.isError || oweQuery.isError);

  const allActive = useMemo(() => {
    if (!contactsQuery.data || !lentQuery.data || !oweQuery.data) {
      return [];
    }
    return sortUtangAccounts(
      mergeUtangAccounts(lentQuery.data, oweQuery.data, contactsQuery.data).filter(
        isActiveUtangAccount,
      ),
    );
  }, [contactsQuery.data, lentQuery.data, oweQuery.data]);

  const visibleAccounts = useMemo(
    () => filterUtangAccounts(allActive, segment, search),
    [allActive, search, segment],
  );

  const dashboard = dashboardQuery.data;
  const pendingCount = dashboard?.pendingConfirmationCount ?? 0;
  const showSearch = allActive.length > 0 || search.trim().length > 0;
  const peopleCount = dashboard?.contactCount ?? 0;
  const mineCount = allActive.filter((row) => row.isLedgerOwner).length;
  const lentCount = countSegment(allActive, "lent");
  const oweCount = countSegment(allActive, "owe");
  const ownership = dashboard
    ? buildOwnershipFinancialFromDashboard(dashboard)
    : { mine: { total: 0, lent: 0, owe: 0 }, shared: { total: 0, lent: 0, owe: 0 } };

  function setSegment(next: UtangAccountSegment) {
    const params = new URLSearchParams(searchParams);
    if (next === "all") {
      params.delete("segment");
    } else {
      params.set("segment", next);
    }
    setSearchParams(params, { replace: true });
  }

  const emptyWorkspace =
    !accountsLoading &&
    !accountsError &&
    allActive.length === 0 &&
    (dashboard?.totalLentBalance ?? 0) === 0 &&
    (dashboard?.totalBorrowedBalance ?? 0) === 0 &&
    (dashboard?.sharedWithMeLentBalance ?? 0) === 0 &&
    (dashboard?.sharedWithMeBorrowedBalance ?? 0) === 0 &&
    pendingCount === 0;

  return (
    <div
      className="personal-page personal-utang-hub home-v3-page exits-page flex min-w-0 flex-col"
      data-testid="personal-utang-hub"
      data-design="premium-balanced"
    >
      {/* Always register contextual chrome — avoid global TopBar flash while dashboard loads */}
      <PageHeader
        variant="compact"
        contextual
        title={t("personal.utang.title")}
        description={t("personal.utang.workspaceLede")}
        backTo={personalPageBackNav.home.to}
        backLabel={t(personalPageBackNav.home.labelKey)}
        backTestId="page-header-back-utang-hub"
      />

      {dashboardQuery.isPending ? (
        <LoadingSkeleton />
      ) : (
        <>
      <div className="personal-utang-hub__finance" data-testid="utang-hub-summary">
        <ExitsSignatureOwnershipCarousel
          mine={ownership.mine}
          shared={ownership.shared}
          loading={dashboardQuery.isFetching && !dashboard}
          title={t("personal.home.financialOverview")}
          mineLabel={t("personal.utang.ownershipMine")}
          sharedLabel={t("personal.utang.ownershipShared")}
          totalMineLabel={t("personal.home.yourRecordsMyRecords")}
          totalSharedLabel={t("personal.utang.ownershipSharedWithMe")}
          netBalanceLabel={t("personal.utang.netBalance")}
          lentLabel={t("personal.utang.filterOwedToMe")}
          oweLabel={t("personal.utang.filterIOwe")}
          mineEmptyTitle={t("personal.utang.mineEmptyTitle")}
          mineEmptyDetail={t("personal.utang.mineEmptyDetail")}
          sharedEmptyTitle={t("personal.utang.sharedEmptyTitle")}
          sharedEmptyDetail={t("personal.utang.sharedEmptyDetail")}
          unavailableTitle={t("personal.home.financialUnavailableTitle")}
          unavailableDetail={t("personal.home.financialUnavailableDetail")}
          segmentAriaLabel={t("personal.utang.ownershipFilter")}
          mineDotLabel={t("personal.utang.showMineCard")}
          sharedDotLabel={t("personal.utang.showSharedCard")}
          forceReducedMotion={Boolean(reduceMotion)}
          testId="utang-hub-finance"
        />
      </div>

      <ExitsQuickActions
        className="personal-utang-hub__qa"
        testId="utang-hub-actions"
        ariaLabel={t("personal.home.quickActions")}
        actions={
          [
            {
              id: "people",
              tone: "people",
              to: "/personal/people",
              Icon: Users,
              label: t("personal.utang.qaPeopleShort"),
              badge: peopleCount,
              testId: "utang-open-people-list",
              ariaLabel: `${t("personal.utang.people")}, ${peopleCount}`,
            },
            {
              id: "records",
              tone: "records",
              to: "/personal/utang?segment=mine",
              Icon: FileText,
              label: t("personal.utang.qaRecordsShort"),
              badge: mineCount,
              testId: "utang-open-my-records",
              ariaLabel: `${t("personal.home.yourRecordsMyRecords")}, ${mineCount}`,
            },
            {
              id: "lent",
              tone: "lent",
              to: "/personal/utang/lent",
              Icon: ArrowUpRight,
              label: t("personal.utang.qaLentShort"),
              badge: lentCount,
              testId: "utang-open-lent",
              ariaLabel: `${t("personal.utang.lent")}, ${lentCount}`,
            },
            {
              id: "owe",
              tone: "owe",
              to: "/personal/utang/owe",
              Icon: ArrowDownLeft,
              label: t("personal.utang.qaOweShort"),
              badge: oweCount,
              testId: "utang-open-owe",
              ariaLabel: `${t("personal.utang.owe")}, ${oweCount}`,
            },
            {
              id: "add",
              tone: "add",
              to: "/personal/people/add",
              Icon: Plus,
              label: t("personal.utang.qaAddShort"),
              testId: "utang-open-people",
              ariaLabel: t("personal.utang.addPeople"),
            },
          ] satisfies ExitsQuickActionItem[]
        }
      />

      {pendingCount > 0 ? (
        <section
          className="personal-utang-hub__pending exits-animate-panel"
          data-testid="utang-hub-pending"
          aria-label={t("personal.utang.pendingConfirmations").replace(
            "{count}",
            String(pendingCount),
          )}
        >
          <h2 className="personal-utang-hub__pending-title">
            <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
            {t("personal.utang.needsConfirmation")}
          </h2>
          <p className="m-0 text-sm text-muted-foreground">
            {t("personal.utang.pendingConfirmations").replace("{count}", String(pendingCount))}
          </p>
          <p className="m-0 text-sm text-muted-foreground">
            {t("personal.utang.pendingConfirmationsLede")}
          </p>
          <Link
            to="/personal/utang/lent"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary no-underline"
            data-testid="utang-hub-pending-review"
          >
            {t("personal.utang.reviewAccounts")}
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </section>
      ) : null}

      {emptyWorkspace ? (
        <div className="exits-animate-panel" data-testid="utang-hub-empty">
          <EmptyState
            align="center"
            icon={<Users className="size-5" strokeWidth={1.75} />}
            title={t("personal.utang.workspaceEmptyTitle")}
            detail={t("personal.utang.workspaceEmptyDetail")}
          />
        </div>
      ) : (
        <section
          className="personal-utang-hub__accounts exits-animate-panel"
          data-testid="utang-hub-accounts"
          aria-label={t("personal.utang.activeAccounts")}
        >
          <div className="personal-utang-hub__accounts-head">
            <h2 className="personal-utang-hub__accounts-title" data-testid="utang-hub-accounts-ribbon">
              {t("personal.utang.activeAccounts")}
            </h2>
            {showSearch ? (
              <div className="personal-utang-hub__search">
                <ExitsExpandableSearch
                  layoutGroupId="personal-utang-hub"
                  value={search}
                  onValueChange={setSearch}
                  expanded={searchOpen}
                  onExpandedChange={setSearchOpen}
                  label={t("personal.utang.searchShort")}
                  placeholder={t("personal.utang.searchPlaceholder")}
                  searchAriaLabel={t("personal.utang.searchLabel")}
                  clearAriaLabel={t("personal.utang.searchClear")}
                  closeAriaLabel={t("personal.utang.searchClose")}
                  data-testid="utang-hub-search"
                />
              </div>
            ) : null}
          </div>

          <Tabs
            value={segment}
            onValueChange={(value) => setSegment(parseSegment(value))}
            className="personal-utang-hub__filters"
          >
            <TabsList
              scrollable
              aria-label={t("personal.utang.filterLabel")}
              data-testid="utang-hub-segments"
              transition={reduceMotion ? { duration: 0 } : exitsTween.nav}
            >
              {UTANG_FILTER_TABS.map((item) => {
                const Icon = item.icon;
                const count = allActive.length > 0 ? countSegment(allActive, item.key) : undefined;
                return (
                  <TabsTrigger
                    key={item.key}
                    value={item.key}
                    data-testid={`utang-segment-${item.key}`}
                  >
                    <Icon className="size-3.5 shrink-0" aria-hidden />
                    <span>{t(item.labelKey)}</span>
                    {count != null ? (
                      <span className="tabular-nums opacity-80">({count})</span>
                    ) : null}
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>

          {accountsLoading ? (
            <p className="m-0 text-sm text-muted-foreground">{t("personal.utang.accountsLoading")}</p>
          ) : accountsError ? (
            <p
              className="m-0 text-sm text-muted-foreground"
              data-testid="utang-hub-accounts-error"
            >
              {t("personal.utang.accountsUnavailable")}
            </p>
          ) : (
            <ExitsResponsiveDataView
              layout={layout}
              testId="utang-hub-accounts-responsive"
              className="utang-hub-accounts-responsive"
              table={
                <UtangActiveAccountsTable
                  rows={visibleAccounts}
                  search={search}
                  onSearch={setSearch}
                  showSearch={false}
                />
              }
              list={
                visibleAccounts.length === 0 ? (
                  <EmptyState
                    variant="filtered"
                    align="center"
                    icon={<Users className="size-5" strokeWidth={1.75} />}
                    title={t("personal.utang.accountsFilterEmptyTitle")}
                    detail={t("personal.utang.accountsFilterEmptyDetail")}
                  />
                ) : (
                  <ul className="personal-utang-hub__list" data-testid="utang-hub-account-list">
                    {visibleAccounts.map((row) => (
                      <li key={row.relationshipId}>
                        <UtangAccountCard row={row} />
                      </li>
                    ))}
                  </ul>
                )
              }
            />
          )}
        </section>
      )}
        </>
      )}
    </div>
  );
}

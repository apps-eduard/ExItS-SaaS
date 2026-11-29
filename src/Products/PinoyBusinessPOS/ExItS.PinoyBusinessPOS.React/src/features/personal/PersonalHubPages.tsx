import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  Building2,
  CircleAlert,
  Compass,
  FileText,
  HandCoins,
  List,
  Plus,
  QrCode,
  Settings,
  Share2,
  User,
  UserPen,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { getPersonalDashboard } from "@/api/platform/personal-dashboard-client";
import { listMyPendingOwnershipTransfers } from "@/api/platform/ownership-transfer-client";
import {
  listBorrowedRelationships,
  listLentRelationships,
  listPersonalContacts,
} from "@/api/platform/personal-utang-client";
import { ActionTileGrid } from "@/components/exits/ActionTileGrid";
import { ExitsResponsiveDataView } from "@/components/exits/ExitsResponsiveDataView";
import { PersonalInstallMoreEntry } from "@/features/personal/PersonalInstallOffer";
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
import { PersonalCommerceNav } from "@/features/customer-ordering/PersonalCommerceNav";
import { PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY } from "@/features/personal/ownership/PersonalOwnershipTransfersPage";
import { UtangAccountCard } from "@/features/personal/utang/UtangAccountCard";
import { UtangActiveAccountsTable } from "@/features/personal/utang/UtangActiveAccountsTable";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useReducedMotion } from "motion/react";

import { usePreferencesOverlay } from "@/features/preferences/PreferencesOverlay";
import { PREFERENCES_DEFAULT_SECTION } from "@/features/preferences/preferences-sections";
import { useNotificationsOverlay } from "@/features/personal/NotificationsOverlay";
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
import { useSwitchToBusiness } from "@/workspace/use-switch-to-business";
import "@/features/personal/home-v3/personal-home-v3-page.css";
import "@/features/personal/utang/personal-utang-hub.css";

function parseSegment(raw: string | null): UtangAccountSegment {
  if (
    raw === "split" ||
    raw === "ledgers" ||
    raw === "lent" ||
    raw === "owe" ||
    raw === "mine" ||
    raw === "shared"
  ) {
    return raw;
  }
  return "all";
}

const UTANG_FILTER_TABS: {
  key: UtangAccountSegment;
  labelKey:
    | "personal.utang.filterAll"
    | "personal.utang.filterDirection"
    | "personal.utang.filterOwedToMe"
    | "personal.utang.filterIOwe"
    | "personal.utang.filterLedgers"
    | "personal.utang.ownershipMine"
    | "personal.utang.ownershipSharedWithMe";
  icon: typeof List;
}[] = [
  { key: "all", labelKey: "personal.utang.filterAll", icon: List },
  { key: "split", labelKey: "personal.utang.filterDirection", icon: ArrowLeftRight },
  { key: "lent", labelKey: "personal.utang.filterOwedToMe", icon: HandCoins },
  { key: "owe", labelKey: "personal.utang.filterIOwe", icon: Wallet },
  { key: "ledgers", labelKey: "personal.utang.filterLedgers", icon: Users },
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

      <nav
        className="home-v3-qa personal-utang-hub__qa"
        aria-label={t("personal.home.quickActions")}
        data-testid="utang-hub-actions"
      >
        <Link
          to="/personal/people"
          className="home-v3-qa__item home-v3-qa__item--people"
          data-testid="utang-open-people-list"
          aria-label={`${t("personal.utang.people")}, ${peopleCount}`}
        >
          <span className="home-v3-qa__icon">
            <Users className="size-6" strokeWidth={2.1} aria-hidden />
            {peopleCount > 0 ? (
              <strong className="home-v3-qa__badge" aria-hidden>
                {peopleCount}
              </strong>
            ) : null}
          </span>
          <span className="home-v3-qa__label">{t("personal.utang.qaPeopleShort")}</span>
        </Link>
        <Link
          to="/personal/utang?segment=mine"
          className="home-v3-qa__item home-v3-qa__item--records"
          data-testid="utang-open-my-records"
          aria-label={`${t("personal.home.yourRecordsMyRecords")}, ${mineCount}`}
        >
          <span className="home-v3-qa__icon">
            <FileText className="size-6" strokeWidth={2.1} aria-hidden />
            {mineCount > 0 ? (
              <strong className="home-v3-qa__badge" aria-hidden>
                {mineCount}
              </strong>
            ) : null}
          </span>
          <span className="home-v3-qa__label">{t("personal.utang.qaRecordsShort")}</span>
        </Link>
        <Link
          to="/personal/utang/lent"
          className="home-v3-qa__item home-v3-qa__item--lent"
          data-testid="utang-open-lent"
          aria-label={`${t("personal.utang.lent")}, ${lentCount}`}
        >
          <span className="home-v3-qa__icon">
            <ArrowUpRight className="size-6" strokeWidth={2.1} aria-hidden />
            {lentCount > 0 ? (
              <strong className="home-v3-qa__badge" aria-hidden>
                {lentCount}
              </strong>
            ) : null}
          </span>
          <span className="home-v3-qa__label">{t("personal.utang.qaLentShort")}</span>
        </Link>
        <Link
          to="/personal/utang/owe"
          className="home-v3-qa__item home-v3-qa__item--owe"
          data-testid="utang-open-owe"
          aria-label={`${t("personal.utang.owe")}, ${oweCount}`}
        >
          <span className="home-v3-qa__icon">
            <ArrowDownLeft className="size-6" strokeWidth={2.1} aria-hidden />
            {oweCount > 0 ? (
              <strong className="home-v3-qa__badge" aria-hidden>
                {oweCount}
              </strong>
            ) : null}
          </span>
          <span className="home-v3-qa__label">{t("personal.utang.qaOweShort")}</span>
        </Link>
        <Link
          to="/personal/people/add"
          className="home-v3-qa__item home-v3-qa__item--add"
          data-testid="utang-open-people"
          aria-label={t("personal.utang.addPeople")}
        >
          <span className="home-v3-qa__icon" aria-hidden>
            <Plus className="size-6" strokeWidth={2.1} />
          </span>
          <span className="home-v3-qa__label">{t("personal.utang.qaAddShort")}</span>
        </Link>
      </nav>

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
                  shape="pill"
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
              appearance="filled-pill"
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
                ) : segment === "split" || segment === "ledgers" ? (
                  <div
                    className="personal-utang-hub__split"
                    data-testid={`utang-hub-split-${segment}`}
                  >
                    {(segment === "split"
                      ? [
                          {
                            key: "lent",
                            label: t("personal.utang.filterOwedToMe"),
                            match: (row: (typeof visibleAccounts)[number]) =>
                              row.perspective === "lent",
                          },
                          {
                            key: "owe",
                            label: t("personal.utang.filterIOwe"),
                            match: (row: (typeof visibleAccounts)[number]) =>
                              row.perspective === "owe",
                          },
                        ]
                      : [
                          {
                            key: "mine",
                            label: t("personal.utang.ownershipMine"),
                            match: (row: (typeof visibleAccounts)[number]) => row.isLedgerOwner,
                          },
                          {
                            key: "shared",
                            label: t("personal.utang.ownershipSharedWithMe"),
                            match: (row: (typeof visibleAccounts)[number]) => !row.isLedgerOwner,
                          },
                        ]
                    ).map((column, index) => {
                      const columnRows = visibleAccounts.filter(column.match);
                      return (
                        <Fragment key={column.key}>
                          {index > 0 ? (
                            <span className="personal-utang-hub__split-divider" aria-hidden />
                          ) : null}
                          <section
                            className="personal-utang-hub__split-column"
                            data-testid={`utang-hub-split-${column.key}`}
                          >
                            <h3 className="personal-utang-hub__split-title">
                              {column.label}{" "}
                              <span className="tabular-nums">({columnRows.length})</span>
                            </h3>
                            {columnRows.length === 0 ? (
                              <p className="m-0 text-sm text-muted-foreground">
                                {t("personal.utang.accountsFilterEmptyTitle")}
                              </p>
                            ) : (
                              <ul className="personal-utang-hub__list">
                                {columnRows.map((row) => (
                                  <li key={row.relationshipId}>
                                    <UtangAccountCard row={row} />
                                  </li>
                                ))}
                              </ul>
                            )}
                          </section>
                        </Fragment>
                      );
                    })}
                  </div>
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

export function PersonalMorePage() {
  const { t } = useI18n();
  const location = useLocation();
  const { openPreferences } = usePreferencesOverlay();
  const { openNotifications } = useNotificationsOverlay();
  const { canSwitch, switching, switchToBusiness, online } = useSwitchToBusiness();
  const pendingOwnershipQuery = useQuery({
    queryKey: PERSONAL_OWNERSHIP_TRANSFERS_QUERY_KEY,
    queryFn: ({ signal }) => listMyPendingOwnershipTransfers(signal),
    staleTime: 60_000,
    retry: false,
  });
  const pendingOwnershipCount = pendingOwnershipQuery.data?.length ?? 0;
  const ownershipTileLabel =
    pendingOwnershipCount > 0
      ? t("personal.ownershipTransfers.moreTileCount").replace(
          "{count}",
          String(pendingOwnershipCount),
        )
      : t("personal.ownershipTransfers.moreTile");

  return (
    <div
      className="personal-page exits-page flex min-w-0 flex-col gap-3"
      data-testid="personal-more-page"
    >
      <PageHeader
        title={t("personal.more.title")}
        description={t("personal.more.lede")}
        backTo={personalPageBackNav.home.to}
        backLabel={t(personalPageBackNav.home.labelKey)}
        backTestId="page-header-back-more"
      />

      <PersonalInstallMoreEntry />

      <section
        className="catalog-form-section exits-animate-panel personal-section gap-3"
        data-testid="personal-more-guide"
      >
        <h2 className="catalog-form-section__title text-muted">
          {t("personal.guide.title")}
        </h2>
        <ActionTileGrid
          tiles={[
            {
              key: "guide",
              label: t("personal.more.exploreExits"),
              icon: Compass,
              testId: "more-open-guide",
              to: "/personal/guide",
              primary: true,
            },
          ]}
        />
      </section>

      {canSwitch ? (
        <section
          className="catalog-form-section exits-animate-panel personal-section gap-3"
          data-testid="personal-more-account"
        >
          <h2 className="catalog-form-section__title text-muted">
            {t("personal.more.group.account")}
          </h2>
          <ActionTileGrid
            tiles={[
              {
                key: "switch",
                label: switching
                  ? t("personal.more.switchingBusiness")
                  : t("personal.more.switchToBusiness"),
                icon: Building2,
                testId: "more-switch-to-business",
                primary: true,
                disabled: switching || !online,
                onClick: () => void switchToBusiness(),
              },
            ]}
          />
          {!online ? (
            <p
              className="m-0 text-[length:var(--exits-text-sm)] text-muted"
              data-testid="more-switch-offline"
            >
              {t("offline.requiredContextSwitch")}
            </p>
          ) : null}
        </section>
      ) : null}

      <PersonalCommerceNav active="none" variant="section" />

      <section
        className="catalog-form-section exits-animate-panel personal-section gap-3"
        data-testid="personal-more-social"
      >
        <h2 className="catalog-form-section__title text-muted">
          {t("personal.more.group.social")}
        </h2>
        <ActionTileGrid
          tiles={[
            {
              key: "invites",
              label: t("personal.social.invitationsTitle"),
              icon: UserPlus,
              testId: "more-open-invitations",
              to: "/personal/invitations",
            },
            {
              key: "notifications",
              label: t("personal.social.notificationsTitle"),
              icon: Bell,
              testId: "more-open-notifications",
              onClick: () =>
                openNotifications({
                  returnTo: `${location.pathname}${location.search}`,
                }),
            },
            {
              key: "qr",
              label: t("personal.social.qrTitle"),
              icon: QrCode,
              testId: "more-open-qr",
              to: "/personal/my-qr",
            },
            {
              key: "ownership",
              label: ownershipTileLabel,
              icon: ArrowLeftRight,
              testId: "more-open-ownership-transfers",
              to: "/personal/ownership-transfers",
            },
            {
              key: "workplaces",
              label: t("personal.workplaces.moreTile"),
              icon: BriefcaseBusiness,
              testId: "more-open-workplaces",
              to: "/personal/workplaces",
            },
          ]}
        />
      </section>

      <section
        className="catalog-form-section exits-animate-panel personal-section gap-3"
        data-testid="personal-more-business"
      >
        <h2 className="catalog-form-section__title text-muted">
          {t("personal.more.group.business")}
        </h2>
        <ActionTileGrid
          tiles={[
            {
              key: "preferences",
              label: t("preferences.title"),
              icon: Settings,
              testId: "more-open-preferences",
              onClick: () =>
                openPreferences({
                  section: PREFERENCES_DEFAULT_SECTION,
                  returnTo: `${location.pathname}${location.search}`,
                }),
            },
            {
              key: "profile",
              label: t("personal.profile.edit"),
              icon: UserPen,
              testId: "more-open-profile",
              to: "/personal/profile?edit=1",
            },
            {
              key: "start",
              label: t("personal.more.startBusiness"),
              icon: Building2,
              testId: "more-open-start-business",
              to: "/personal/businesses",
              primary: true,
            },
          ]}
        />
      </section>
    </div>
  );
}

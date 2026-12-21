import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowUpDown, Filter, Plus, Share2, User, Users } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Button } from "@/components/shadcn/button";
import { EmptyState } from "@/components/exits/EmptyState";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { PageHeader } from "@/components/exits/PageHeader";
import {
  ExitsSignatureFinancialDirectionCard,
  type SignatureCardDataState,
  type SignatureFinancialAmounts,
} from "@/components/exits/signature-financial";
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs";
import { UtangAccountCard } from "@/features/personal/utang/UtangAccountCard";
import {
  sortUtangAccounts,
  utangAccountRecordSortKey,
  type UtangAccountRow,
} from "@/features/personal/utang/utang-workspace";
import { useI18n } from "@/i18n/I18nProvider";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/cn";
import {
  readPersonalListState,
  writePersonalListState,
} from "@/features/personal/personal-list-state";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import "@/features/personal/utang/financial-direction-page.css";
import "@/features/personal/utang/personal-utang-hub.css";

export type FinancialDirection = "lent" | "owe";
export type FinancialOwnershipFilter = "all" | "mine" | "shared";
export type FinancialDirectionSort =
  | "attention"
  | "name"
  | "balance"
  | "due"
  | "newest"
  | "oldest";

export type FinancialDirectionPageProps = {
  direction: FinancialDirection;
  summary: SignatureFinancialAmounts;
  summaryState?: SignatureCardDataState;
  summaryLoading?: boolean;
  accounts: UtangAccountRow[];
  ownershipFilter: FinancialOwnershipFilter;
  onOwnershipFilterChange: (next: FinancialOwnershipFilter) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onCreate: () => void;
  offlineNotice?: ReactNode;
  createDialog?: ReactNode;
  className?: string;
  testId?: string;
};

const OWNERSHIP_CYCLE: FinancialOwnershipFilter[] = ["all", "mine", "shared"];
const SORT_CYCLE: FinancialDirectionSort[] = [
  "attention",
  "newest",
  "oldest",
  "name",
  "balance",
  "due",
];

function applySort(rows: UtangAccountRow[], sort: FinancialDirectionSort): UtangAccountRow[] {
  if (sort === "attention") {
    return sortUtangAccounts(rows);
  }
  const next = [...rows];
  if (sort === "name") {
    next.sort((a, b) => a.displayName.localeCompare(b.displayName));
    return next;
  }
  if (sort === "balance") {
    next.sort((a, b) => b.currentBalance - a.currentBalance);
    return next;
  }
  if (sort === "newest") {
    next.sort((a, b) => utangAccountRecordSortKey(b) - utangAccountRecordSortKey(a));
    return next;
  }
  if (sort === "oldest") {
    next.sort((a, b) => utangAccountRecordSortKey(a) - utangAccountRecordSortKey(b));
    return next;
  }
  next.sort((a, b) => {
    const aDue = a.dueDateUtc ? Date.parse(a.dueDateUtc) : Number.POSITIVE_INFINITY;
    const bDue = b.dueDateUtc ? Date.parse(b.dueDateUtc) : Number.POSITIVE_INFINITY;
    if (aDue !== bDue) return aDue - bDue;
    return a.displayName.localeCompare(b.displayName);
  });
  return next;
}

/**
 * Shared Money I Lent / Money I Owe layout — contextual TopBar, Signature summary,
 * expandable search + Filter/Sort, ownership tabs, UtangAccountCard list.
 */
export function FinancialDirectionPage({
  direction,
  summary,
  summaryState = "ok",
  summaryLoading = false,
  accounts,
  ownershipFilter,
  onOwnershipFilterChange,
  search,
  onSearchChange,
  onCreate,
  offlineNotice,
  createDialog,
  className,
  testId = direction === "lent" ? "personal-utang-lent" : "personal-utang-owe",
}: FinancialDirectionPageProps) {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();
  const [searchOpen, setSearchOpen] = useState(false);
  const restoredSort = readPersonalListState<{ sort: FinancialDirectionSort }>(
    `utang-sort-${direction}`,
  );
  const [sort, setSort] = useState<FinancialDirectionSort>(restoredSort?.sort ?? "attention");
  useEffect(() => {
    writePersonalListState(`utang-sort-${direction}`, { sort });
  }, [direction, sort]);

  const title = direction === "lent" ? t("personal.utang.lent") : t("personal.utang.owe");
  const totalLabel =
    direction === "lent"
      ? t("personal.utang.totalReceivables")
      : t("personal.utang.totalPayables");

  const allCount = accounts.length;
  const mineCount = accounts.filter((row) => row.isLedgerOwner !== false).length;
  const sharedCount = allCount - mineCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((row) => {
      if (ownershipFilter === "mine" && row.isLedgerOwner === false) return false;
      if (ownershipFilter === "shared" && row.isLedgerOwner !== false) return false;
      if (q && !row.displayName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [accounts, ownershipFilter, search]);

  const visible = useMemo(() => applySort(filtered, sort), [filtered, sort]);

  function cycleOwnership() {
    const index = OWNERSHIP_CYCLE.indexOf(ownershipFilter);
    onOwnershipFilterChange(OWNERSHIP_CYCLE[(index + 1) % OWNERSHIP_CYCLE.length]!);
  }

  function cycleSort() {
    const index = SORT_CYCLE.indexOf(sort);
    setSort(SORT_CYCLE[(index + 1) % SORT_CYCLE.length]!);
  }

  const showToolbar = allCount > 0 || search.trim().length > 0;

  return (
    <div
      className={cn(
        "personal-page financial-direction-page exits-page",
        direction === "lent"
          ? "financial-direction-page--lent"
          : "financial-direction-page--owe",
        className,
      )}
      data-testid={testId}
      data-direction={direction}
      data-design="premium-balanced"
    >
      <PageHeader
        variant="compact"
        contextual
        title={title}
        backTo={personalPageBackNav.utang.to}
        backLabel={t("personal.utang.back")}
        backTestId={
          direction === "lent" ? "page-header-back-utang-lent" : "page-header-back-utang-owe"
        }
        actions={
          <Button
            type="button"
            variant="solid"
            tone="primary"
            size="sm"
            shape="auto"
            className="financial-direction-page__add"
            aria-label={
              direction === "lent" ? t("personal.utang.recordLent") : t("personal.utang.recordOwe")
            }
            data-testid="utang-direction-add"
            onClick={onCreate}
          >
            <Plus className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />
          </Button>
        }
      />

      {offlineNotice}

      <section
        className="financial-direction-page__summary exits-animate-panel"
        data-testid="utang-summary-section"
        aria-label={totalLabel}
      >
        <ExitsSignatureFinancialDirectionCard
          side={direction}
          amounts={summary}
          totalLabel={totalLabel}
          myRecordsLabel={t("personal.utang.ownershipMine")}
          sharedLabel={t("personal.utang.ownershipSharedWithMe")}
          emptyTitle={t("personal.utang.listEmptyTitle")}
          emptyDetail={
            direction === "lent"
              ? t("personal.utang.listEmptyDetailLent")
              : t("personal.utang.listEmptyDetailOwe")
          }
          unavailableTitle={t("personal.utang.loadErrorTitle")}
          unavailableDetail={t("personal.utang.loadErrorDetail")}
          dataState={summaryState}
          hidden={false}
          loading={summaryLoading}
          testIdPrefix="utang-direction-summary"
        />
      </section>

      {showToolbar ? (
        <div
          className={cn(
            "financial-direction-page__toolbar",
            searchOpen && "financial-direction-page__toolbar--search-open",
          )}
        >
          <div className="financial-direction-page__search min-w-0">
            <ExitsExpandableSearch
              layoutGroupId={`financial-direction-${direction}`}
              collapsedWidth="100%"
              value={search}
              onValueChange={onSearchChange}
              expanded={searchOpen}
              onExpandedChange={setSearchOpen}
              label={t("personal.utang.searchShort")}
              placeholder={t("personal.utang.searchPlaceholder")}
              searchAriaLabel={t("personal.utang.searchLabel")}
              clearAriaLabel={t("personal.utang.searchClear")}
              closeAriaLabel={t("personal.utang.searchClose")}
              data-testid="utang-direction-search"
            />
          </div>
          {!searchOpen ? (
            <div className="financial-direction-page__actions">
              <Button
                type="button"
                variant="ghost"
                tone="primary"
                size="sm"
                shape="auto"
                className="financial-direction-page__tool"
                aria-pressed={ownershipFilter !== "all"}
                aria-label={t("personal.utang.filterLabel")}
                data-testid="utang-direction-filter"
                onClick={cycleOwnership}
              >
                <Filter className="size-4 shrink-0" aria-hidden strokeWidth={2} />
                <span>{t("personal.utang.filterShort")}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                tone="primary"
                size="sm"
                shape="auto"
                className="financial-direction-page__tool"
                aria-pressed={sort !== "attention"}
                aria-label={t("personal.utang.sortLabel")}
                data-testid="utang-direction-sort"
                data-sort={sort}
                onClick={cycleSort}
              >
                <ArrowUpDown className="size-4 shrink-0" aria-hidden strokeWidth={2} />
                <span>{t("personal.utang.sortShort")}</span>
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}

      <Tabs
        value={ownershipFilter}
        onValueChange={(value) =>
          onOwnershipFilterChange(value as FinancialOwnershipFilter)
        }
        className="financial-direction-page__filters"
      >
        <TabsList
          scrollable
          aria-label={t("personal.utang.filterLabel")}
          data-testid="utang-direction-segments"
          transition={reduceMotion ? { duration: 0 } : exitsTween.nav}
        >
          <TabsTrigger value="all" data-testid="utang-direction-segment-all">
            <Users className="size-3.5 shrink-0" aria-hidden />
            <span>{t("personal.utang.filterAll")}</span>
            <span className="tabular-nums opacity-80">({allCount})</span>
          </TabsTrigger>
          <TabsTrigger value="mine" data-testid="utang-direction-segment-mine">
            <User className="size-3.5 shrink-0" aria-hidden />
            <span>{t("personal.utang.ownershipMine")}</span>
            <span className="tabular-nums opacity-80">({mineCount})</span>
          </TabsTrigger>
          <TabsTrigger value="shared" data-testid="utang-direction-segment-shared">
            <Share2 className="size-3.5 shrink-0" aria-hidden />
            <span>{t("personal.utang.ownershipSharedWithMe")}</span>
            <span className="tabular-nums opacity-80">({sharedCount})</span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {accounts.length === 0 ? (
        <EmptyState
          align="center"
          icon={<Users className="size-5" strokeWidth={1.75} />}
          title={t("personal.utang.listEmptyTitle")}
          detail={
            direction === "lent"
              ? t("personal.utang.listEmptyDetailLent")
              : t("personal.utang.listEmptyDetailOwe")
          }
          testId={direction === "lent" ? "utang-lent-list-empty" : "utang-owe-list-empty"}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          variant="filtered"
          align="center"
          icon={<Users className="size-5" strokeWidth={1.75} />}
          title={t("personal.utang.accountsFilterEmptyTitle")}
          detail={t("personal.utang.accountsFilterEmptyDetail")}
          testId={direction === "lent" ? "utang-lent-list-empty" : "utang-owe-list-empty"}
        />
      ) : (
        <ul
          className="financial-direction-page__list personal-utang-hub__list"
          data-testid={direction === "lent" ? "utang-lent-list" : "utang-owe-list"}
        >
          {visible.map((row) => (
            <li key={row.relationshipId}>
              <UtangAccountCard row={row} />
            </li>
          ))}
        </ul>
      )}

      {createDialog}
    </div>
  );
}

/** Sum balances by ownership without double-counting. */
export function summarizeDirectionBalances(
  rows: ReadonlyArray<Pick<UtangAccountRow, "currentBalance" | "isLedgerOwner">>,
): SignatureFinancialAmounts {
  let myRecords = 0;
  let sharedWithMe = 0;
  for (const row of rows) {
    if (row.isLedgerOwner === false) {
      sharedWithMe += row.currentBalance;
    } else {
      myRecords += row.currentBalance;
    }
  }
  return {
    myRecords,
    sharedWithMe,
    total: myRecords + sharedWithMe,
  };
}

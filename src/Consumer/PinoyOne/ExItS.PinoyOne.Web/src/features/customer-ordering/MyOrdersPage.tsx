import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ChevronRight, Receipt, RefreshCw, Store, Users, WifiOff } from "lucide-react";
import { listLinkedMerchants } from "@/api/platform/linked-merchants-client";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import {
  listMyCustomerOrders,
  sellerWorkspace,
  type CustomerOrderListItemDto,
} from "@/api/products/pos/pos-customer-orders-client";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
  ExitsCleanListSummary,
  formatCleanListDate,
} from "@/components/exits/ExitsCleanList";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { ExitsResponsiveDataView } from "@/components/exits/ExitsResponsiveDataView";
import { EnterpriseDataTable } from "@/components/exits/enterprise-table";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { useResponsiveDataLayout } from "@/components/exits/useResponsiveDataLayout";
import { ExitsFilterTabs } from "@/components/exits/ExitsFilterTabs";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import {
  countBuyerOrderFilters,
  matchesBuyerOrderFilter,
  type BuyerOrderFilter,
} from "@/features/customer-ordering/buyer-order-filters";
import { personalStoreDisplayName } from "@/features/customer-ordering/format-personal-store-label";
import { PersonalCommerceChromePortals } from "@/features/customer-ordering/PersonalCommerceChromePortals";
import { usePersonalCommercePanelState } from "@/features/customer-ordering/PersonalCommercePanelState";
import { CommerceLoadMore, storeDisplayInitial } from "@/features/customer-ordering/personal-commerce-ui";
import {
  fulfillmentLabel,
  paymentMethodLabel,
  paymentStatusLabel,
} from "@/features/customer-ordering/personal-order-card";
import {
  displayOrderStatusKey,
  orderStatusChipTone,
} from "@/features/customer-ordering/seller-order-actions";
import { RESPONSIVE_RECORDS_TABLE_MIN_MD } from "@/design-system/locks/responsive-records-global-default";
import { useEnterpriseTable } from "@/lib/enterprise-table";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";

const BUYER_SCOPE_ORG = "00000000-0000-4000-8000-000000000001";
const ORDERS_PAGE_SIZE = 40;

const ORDER_FILTERS: ReadonlyArray<{
  key: BuyerOrderFilter;
  labelKey: MessageKey;
}> = [
  { key: "all", labelKey: "orders.filterAll" },
  { key: "open", labelKey: "orders.open" },
  { key: "completed", labelKey: "orders.statusCompleted" },
  { key: "issues", labelKey: "orders.filterIssues" },
];

function OrderAvatar({ name }: { name: string }) {
  return (
    <span className="linked-merchants-avatar" aria-hidden>
      {storeDisplayInitial(name)}
    </span>
  );
}

/** Personal Orders list date — e.g. `Dec 1, 2026`. */
export function formatMyOrdersListDate(iso: string): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  const date = dateOnly ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Search haystack for Personal Orders Clean List / filters. */
export function buildMyOrderSearchHaystack(input: {
  storeTitle: string;
  branchName: string;
  orderNumber: string;
  statusLabel: string;
  paymentStatus: string;
  paymentMethod: string;
  fulfillment: string;
  lineCount: number;
}): string {
  return [
    input.storeTitle,
    input.branchName,
    input.orderNumber,
    `#${input.orderNumber}`,
    input.statusLabel,
    input.paymentStatus,
    input.paymentMethod,
    input.fulfillment,
    String(input.lineCount),
  ]
    .join(" ")
    .toLowerCase();
}

function OrdersRecords({
  filteredItems,
  filterCounts,
  totalCount,
  search,
  searchOpen,
  filter,
  onSearchChange,
  onSearchOpenChange,
  onFilterChange,
  storeNameByOrgId,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: {
  filteredItems: CustomerOrderListItemDto[];
  filterCounts: Record<BuyerOrderFilter, number>;
  totalCount: number;
  search: string;
  searchOpen: boolean;
  filter: BuyerOrderFilter;
  onSearchChange: (value: string) => void;
  onSearchOpenChange: (open: boolean) => void;
  onFilterChange: (filter: BuyerOrderFilter) => void;
  storeNameByOrgId: Map<string, string>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { layout } = useResponsiveDataLayout({
    tableMinWidthPx: RESPONSIVE_RECORDS_TABLE_MIN_MD,
  });

  function orderStoreTitle(order: {
    sellerOrganizationId: string;
    branchNameSnapshot: string;
  }): string {
    return storeNameByOrgId.get(order.sellerOrganizationId) ?? order.branchNameSnapshot;
  }

  const columns = useMemo<ColumnDef<CustomerOrderListItemDto, unknown>[]>(
    () => [
      {
        id: "store",
        accessorFn: (row) => orderStoreTitle(row),
        header: t("orders.store"),
        cell: ({ row }) => {
          const title = orderStoreTitle(row.original);
          return (
            <Link
              className="truncate font-medium text-foreground no-underline hover:underline"
              to={`/personal/orders/${row.original.orderId}`}
            >
              {title}
            </Link>
          );
        },
      },
      {
        id: "branch",
        accessorFn: (row) => row.branchNameSnapshot,
        header: t("orders.branch"),
        cell: ({ getValue }) => (
          <span className="truncate text-muted-foreground">{String(getValue() || "—")}</span>
        ),
      },
      {
        id: "status",
        accessorFn: (row) => displayOrderStatusKey(row),
        header: t("orders.statusLabel"),
        cell: ({ row }) => {
          const tone = orderStatusChipTone(row.original);
          return (
            <Badge tone={tone} appearance="soft" size="sm">
              {t(displayOrderStatusKey(row.original) as MessageKey)}
            </Badge>
          );
        },
      },
      {
        id: "paymentStatus",
        accessorFn: (row) =>
          paymentStatusLabel(row.paymentStatus, t, row.paymentMethod),
        header: t("orders.paymentStatus"),
        cell: ({ getValue }) => <span className="truncate">{String(getValue())}</span>,
      },
      {
        id: "paymentMethod",
        accessorFn: (row) => paymentMethodLabel(row.paymentMethod, t),
        header: t("orders.paymentMethod"),
        cell: ({ getValue }) => <span className="truncate">{String(getValue())}</span>,
      },
      {
        id: "items",
        accessorFn: (row) => row.lineCount,
        header: t("orders.itemsColumn"),
        cell: ({ getValue }) => String(getValue()),
      },
      {
        id: "fulfillment",
        accessorFn: (row) => fulfillmentLabel(row.fulfillmentType, t),
        header: t("orders.fulfillmentType"),
        cell: ({ getValue }) => <span className="truncate">{String(getValue())}</span>,
      },
      {
        id: "placedAt",
        accessorFn: (row) => row.createdAtUtc,
        header: t("orders.placedAt"),
        cell: ({ row }) => formatCleanListDate(row.original.createdAtUtc),
      },
    ],
    // orderStoreTitle closes over storeNameByOrgId
    // eslint-disable-next-line react-hooks/exhaustive-deps -- map identity
    [storeNameByOrgId, t],
  );

  const ent = useEnterpriseTable({
    mode: "client",
    columns,
    data: filteredItems,
    getRowId: (row) => row.orderId,
    initialPageSize: 25,
    tableId: "personal-my-orders",
  });

  const loadMore = hasNextPage ? (
    <CommerceLoadMore
      label={t("inventory.loadMore")}
      loadingLabel={t("loading.label")}
      busy={isFetchingNextPage}
      testId={layout === "table" ? "my-orders-load-more" : "my-orders-load-more-list"}
      onClick={onLoadMore}
    />
  ) : null;

  const chrome = (
    <PersonalCommerceChromePortals
      search={
        <div className="linked-merchants-records__search min-w-0">
          <ExitsExpandableSearch
            layoutGroupId="my-orders"
            collapsedWidth="100%"
            value={search}
            onValueChange={onSearchChange}
            expanded={searchOpen}
            onExpandedChange={onSearchOpenChange}
            label={t("orders.search")}
            placeholder={t("orders.searchPlaceholder")}
            searchAriaLabel={t("orders.search")}
            clearAriaLabel={t("personal.todo.searchClear")}
            closeAriaLabel={t("personal.todo.searchClose")}
            data-testid="my-orders-search"
          />
        </div>
      }
      filters={
        <ExitsFilterTabs
          appearance="soft-solid"
          size="md"
          value={filter}
          onValueChange={(next) => onFilterChange(next as BuyerOrderFilter)}
          aria-label={t("orders.filterLabel")}
          testId="my-orders-filters"
          items={ORDER_FILTERS.map((item) => ({
            value: item.key,
            label: t(item.labelKey),
            count: filterCounts[item.key],
            testId: `my-orders-filter-${item.key}`,
          }))}
        />
      }
    />
  );

  return (
    <section
      className="my-orders-records linked-merchants-records flex min-w-0 flex-col"
      aria-label={t("personal.myOrdersTitle")}
      data-testid="my-orders-page"
      data-design="responsive-records"
    >
      {chrome}

      <ExitsResponsiveDataView
        layout={layout}
        testId="my-orders-responsive"
        className="my-orders-responsive"
        table={
          <div className="linked-merchants-records__table px-[var(--personal-chrome-inline,0.75rem)]">
            <EnterpriseDataTable
              table={ent.table}
              status={ent.status}
              error={ent.error}
              totalRowCount={ent.totalRowCount}
              totalKnown={ent.totalKnown}
              globalFilter=""
              onGlobalFilterChange={() => undefined}
              testId="my-orders-table"
              emptyTitle={t("orders.noResultsTitle")}
              emptyDetail={t("orders.noResultsBody")}
              onResetColumnLayout={ent.resetColumnLayout}
              showTableBody
              afterToolbar={loadMore}
            />
          </div>
        }
        list={
          <div className="linked-merchants-records__list">
            {filteredItems.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                icon={<Receipt aria-hidden />}
                title={t("orders.noResultsTitle")}
                detail={t("orders.noResultsBody")}
                testId="my-orders-no-results"
              />
            ) : (
              <ExitsCleanList data-testid="my-orders-clean-list">
                <ExitsCleanListSummary
                  icon={Receipt}
                  countLabel={
                    filteredItems.length === 1
                      ? t("orders.summaryCountOne")
                      : t("orders.summaryCountOther").replace(
                          "{count}",
                          String(filteredItems.length),
                        )
                  }
                  data-testid="my-orders-summary"
                />
                <ExitsCleanListRows data-testid="my-orders-list">
                  {filteredItems.map((order) => {
                    const tone = orderStatusChipTone(order);
                    const statusLabel = t(displayOrderStatusKey(order) as MessageKey);
                    const storeTitle = orderStoreTitle(order);
                    const branchLabel = order.branchNameSnapshot.trim();
                    const placedDate = formatMyOrdersListDate(order.createdAtUtc);
                    const branchAndDate = branchLabel
                      ? `${branchLabel} · ${placedDate}`
                      : placedDate;
                    return (
                      <ExitsCleanListRow
                        key={order.orderId}
                        interactive
                        data-testid="my-order-card"
                        onClick={() => navigate(`/personal/orders/${order.orderId}`)}
                      >
                        <OrderAvatar name={storeTitle} />
                        <ExitsCleanListRowMain
                          title={
                            <span className="my-orders-row__title">
                              <span className="my-orders-row__store">{storeTitle}</span>
                              <span
                                className="my-orders-row__number"
                                data-testid="my-order-number"
                              >
                                #{order.orderNumber}
                              </span>
                            </span>
                          }
                          meta={
                            <span className="linked-merchants-row-meta">
                              <span className="linked-merchants-row-meta__line linked-merchants-row-meta__status">
                                <Badge tone={tone} appearance="soft" size="xs">
                                  {statusLabel}
                                </Badge>
                                <span className="linked-merchants-row-meta__fulfillment">
                                  {fulfillmentLabel(order.fulfillmentType, t)}
                                  {" · "}
                                  {order.lineCount} {t("orders.items")}
                                </span>
                              </span>
                              <span className="linked-merchants-row-meta__line linked-merchants-row-meta__linked">
                                {branchAndDate}
                              </span>
                              <span className="linked-merchants-row-meta__line linked-merchants-row-meta__fulfillment">
                                {paymentMethodLabel(order.paymentMethod, t)}
                                {" · "}
                                {paymentStatusLabel(
                                  order.paymentStatus,
                                  t,
                                  order.paymentMethod,
                                )}
                              </span>
                            </span>
                          }
                        />
                        <ExitsCleanListRowTrailing className="my-orders-row__chevron">
                          <ChevronRight
                            className="my-orders-row__chevron-icon text-muted-foreground"
                            aria-hidden
                            strokeWidth={2}
                          />
                        </ExitsCleanListRowTrailing>
                      </ExitsCleanListRow>
                    );
                  })}
                </ExitsCleanListRows>
              </ExitsCleanList>
            )}
            {loadMore}
            {search.trim() || filter !== "all" ? (
              <p className="sr-only">
                {filteredItems.length} / {totalCount}
              </p>
            ) : null}
          </div>
        }
      />
    </section>
  );
}

/** Orders tab panel — chrome owned by PersonalCommerceLayout. */
export function MyOrdersPage() {
  const { t } = useI18n();
  const online = useBrowserOnline();
  const { orders: panel, setOrders } = usePersonalCommercePanelState();
  const { search, searchOpen, filter } = panel;
  const [tokenState, setTokenState] = useState<"pending" | "ready" | "failed">("pending");

  useEffect(() => {
    let cancelled = false;
    void ensurePersonalBuyerPosToken()
      .then((r) => {
        if (!cancelled) setTokenState(r.ok ? "ready" : "failed");
      })
      .catch(() => {
        if (!cancelled) setTokenState("failed");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const tokenReady = tokenState === "ready";

  const query = useInfiniteQuery({
    queryKey: ["personal", "my-orders"],
    enabled: tokenReady && online,
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      listMyCustomerOrders(
        sellerWorkspace(BUYER_SCOPE_ORG),
        { partyType: "Personal", page: pageParam, pageSize: ORDERS_PAGE_SIZE },
        signal,
      ),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.pageSize;
      return loaded < lastPage.totalCount ? lastPage.page + 1 : undefined;
    },
  });

  const merchantsQuery = useQuery({
    queryKey: ["personal", "linked-merchants", "my-orders-store-names"],
    enabled: tokenReady && online,
    queryFn: ({ signal }) => listLinkedMerchants(1, 100, signal),
  });

  const storeNameByOrgId = useMemo(() => {
    const map = new Map<string, string>();
    for (const merchant of merchantsQuery.data?.items ?? []) {
      map.set(
        merchant.organizationId,
        personalStoreDisplayName(merchant.organizationDisplayName),
      );
    }
    return map;
  }, [merchantsQuery.data?.items]);

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const filterCounts = useMemo(() => countBuyerOrderFilters(items), [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((order) => matchesBuyerOrderFilter(order, filter))
      .filter((order) => {
        if (!q) return true;
        const statusLabel = t(displayOrderStatusKey(order) as MessageKey);
        const storeTitle =
          storeNameByOrgId.get(order.sellerOrganizationId) ?? order.branchNameSnapshot;
        const haystack = buildMyOrderSearchHaystack({
          storeTitle,
          branchName: order.branchNameSnapshot,
          orderNumber: order.orderNumber,
          statusLabel,
          paymentStatus: paymentStatusLabel(
            order.paymentStatus,
            t,
            order.paymentMethod,
          ),
          paymentMethod: paymentMethodLabel(order.paymentMethod, t),
          fulfillment: fulfillmentLabel(order.fulfillmentType, t),
          lineCount: order.lineCount,
        });
        return haystack.includes(q);
      });
  }, [filter, items, search, storeNameByOrgId, t]);

  const chrome = (
    <PersonalCommerceChromePortals
      search={
        <div className="linked-merchants-records__search min-w-0">
          <ExitsExpandableSearch
            layoutGroupId="my-orders"
            collapsedWidth="100%"
            value={search}
            onValueChange={(next) => setOrders({ search: next })}
            expanded={searchOpen}
            onExpandedChange={(next) => setOrders({ searchOpen: next })}
            label={t("orders.search")}
            placeholder={t("orders.searchPlaceholder")}
            searchAriaLabel={t("orders.search")}
            clearAriaLabel={t("personal.todo.searchClear")}
            closeAriaLabel={t("personal.todo.searchClose")}
            data-testid="my-orders-search"
          />
        </div>
      }
      filters={
        <ExitsFilterTabs
          appearance="soft-solid"
          size="md"
          value={filter}
          onValueChange={(next) => setOrders({ filter: next as BuyerOrderFilter })}
          aria-label={t("orders.filterLabel")}
          testId="my-orders-filters"
          items={ORDER_FILTERS.map((item) => ({
            value: item.key,
            label: t(item.labelKey),
            count: filterCounts[item.key],
            testId: `my-orders-filter-${item.key}`,
          }))}
        />
      }
    />
  );

  if (tokenState === "pending" || (tokenReady && online && query.isLoading)) {
    return (
      <div className="flex min-w-0 flex-col" data-testid="my-orders-page">
        {chrome}
        <LoadingSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (tokenState === "failed") {
    return (
      <div
        className="flex min-w-0 flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]"
        data-testid="my-orders-page"
      >
        {chrome}
        <ErrorState title={t("orders.error")} detail={t("orders.buyerTokenFailed")} />
        <Button
          type="button"
          variant="outline"
          tone="neutral"
          className="w-fit gap-2"
          data-testid="my-orders-retry-token"
          onClick={() => {
            setTokenState("pending");
            void ensurePersonalBuyerPosToken()
              .then((r) => setTokenState(r.ok ? "ready" : "failed"))
              .catch(() => setTokenState("failed"));
          }}
        >
          <RefreshCw className="size-4 shrink-0" aria-hidden />
          {t("orders.retry")}
        </Button>
      </div>
    );
  }

  if (!online) {
    return (
      <div
        className="flex min-w-0 flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]"
        data-testid="my-orders-offline"
      >
        {chrome}
        <EmptyState
          appearance="clean"
          align="center"
          icon={<WifiOff aria-hidden />}
          title={t("offline.internetRequiredTitle")}
          detail={t("offline.internetRequiredDetail")}
        />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div
        className="flex min-w-0 flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]"
        data-testid="my-orders-page"
      >
        {chrome}
        <ErrorState
          title={t("orders.error")}
          detail={query.error instanceof Error ? query.error.message : t("error.detail")}
        />
        <Button
          type="button"
          variant="outline"
          tone="neutral"
          className="w-fit gap-2"
          data-testid="my-orders-retry"
          onClick={() => void query.refetch()}
        >
          <RefreshCw className="size-4 shrink-0" aria-hidden />
          {t("orders.retry")}
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className="flex min-w-0 flex-col gap-3 px-[var(--personal-chrome-inline,0.75rem)]"
        data-testid="my-orders-page"
      >
        {chrome}
        <EmptyState
          appearance="clean"
          align="center"
          icon={<Users aria-hidden />}
          title={t("orders.emptyTitle")}
          detail={t("orders.emptyBuyerDetail")}
        />
        <Button
          asChild
          variant="solid"
          tone="primary"
          className="w-full gap-2"
          data-testid="my-orders-open-stores-empty"
        >
          <Link to="/personal/linked-merchants">
            <Store className="size-4 shrink-0" aria-hidden />
            {t("personal.merchantsTitle")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <OrdersRecords
      filteredItems={filteredItems}
      filterCounts={filterCounts}
      totalCount={items.length}
      search={search}
      searchOpen={searchOpen}
      filter={filter}
      onSearchChange={(next) => setOrders({ search: next })}
      onSearchOpenChange={(next) => setOrders({ searchOpen: next })}
      onFilterChange={(next) => setOrders({ filter: next })}
      storeNameByOrgId={storeNameByOrgId}
      hasNextPage={Boolean(query.hasNextPage)}
      isFetchingNextPage={query.isFetchingNextPage}
      onLoadMore={() => void query.fetchNextPage()}
    />
  );
}

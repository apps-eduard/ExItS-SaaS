import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Ban,
  Package,
  Receipt,
  ShoppingBag,
  Store,
  Truck,
  Unlink,
  Users,
} from "lucide-react";
import type { LinkedMerchantDto } from "@/api/platform/linked-merchants-client";
import {
  disconnectAndBlockLinkedMerchant,
  disconnectLinkedMerchant,
} from "@/api/platform/customer-link-requests-client";
import { PlatformApiError } from "@/api/platform/platform-http";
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
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsConfirmDialogSupport } from "@/components/exits/ExitsConfirmDialogSupport";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { ExitsResponsiveDataView } from "@/components/exits/ExitsResponsiveDataView";
import { ExitsStatusIndicator } from "@/components/exits/ExitsStatusIndicator";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import {
  ExitsRecordMoreActions,
  type ExitsRecordMoreAction,
} from "@/components/exits/ExitsRecordMoreActions";
import {
  EnterpriseDataTable,
} from "@/components/exits/enterprise-table";
import { useResponsiveDataLayout } from "@/components/exits/useResponsiveDataLayout";
import { ExitsFilterTabs } from "@/components/exits/ExitsFilterTabs";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { PersonalCommerceChromePortals } from "@/features/customer-ordering/PersonalCommerceChromePortals";
import { usePersonalCommercePanelState } from "@/features/customer-ordering/PersonalCommercePanelState";
import { CommerceLoadMore } from "@/features/customer-ordering/personal-commerce-ui";
import {
  personalCustomerRelationshipLabel,
  personalStoreDisplayName,
  personalStoreSearchText,
} from "@/features/customer-ordering/format-personal-store-label";
import { storeDisplayInitial } from "@/features/customer-ordering/personal-commerce-ui";
import type { MerchantOrderingProbe } from "@/features/customer-ordering/useLinkedMerchantsOrderingProbes";
import { RESPONSIVE_RECORDS_TABLE_MIN_MD } from "@/features/ui-standards/responsive-records-global-default";
import { useEnterpriseTable } from "@/lib/enterprise-table";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { useSession } from "@/session/SessionProvider";
import "@/features/customer-ordering/linked-merchants-records.css";

export type StoreListFilter = "all" | "can_order" | "unavailable";

const FILTERS: ReadonlyArray<{
  key: StoreListFilter;
  labelKey:
    | "personal.merchants.filter.all"
    | "personal.merchants.filter.canOrder"
    | "personal.merchants.filter.unavailable";
}> = [
  { key: "all", labelKey: "personal.merchants.filter.all" },
  { key: "can_order", labelKey: "personal.merchants.filter.canOrder" },
  { key: "unavailable", labelKey: "personal.merchants.filter.unavailable" },
];

export type LinkedMerchantRow = {
  merchant: LinkedMerchantDto;
  ordering: MerchantOrderingProbe;
};

function matchesFilter(row: LinkedMerchantRow, filter: StoreListFilter): boolean {
  switch (filter) {
    case "can_order":
      return row.ordering.resolved && row.ordering.canCustomerOrder;
    case "unavailable":
      return row.ordering.resolved && !row.ordering.canCustomerOrder;
    default:
      return true;
  }
}

export function filterLinkedMerchantRows(
  rows: LinkedMerchantRow[],
  filter: StoreListFilter,
  search: string,
): LinkedMerchantRow[] {
  const needle = search.trim().toLowerCase();
  return rows
    .filter((row) => matchesFilter(row, filter))
    .filter((row) => {
      if (!needle) {
        return true;
      }
      return personalStoreSearchText(
        row.merchant.organizationDisplayName,
        row.merchant.customerDisplayName,
      ).includes(needle);
    })
    .sort((a, b) =>
      personalStoreDisplayName(a.merchant.organizationDisplayName).localeCompare(
        personalStoreDisplayName(b.merchant.organizationDisplayName),
      ),
    );
}

function orderingBadge(
  ordering: MerchantOrderingProbe,
): { tone: "success" | "warning" | "info"; labelKey: MessageKey } {
  if (!ordering.resolved || ordering.pending) {
    return { tone: "info", labelKey: "personal.merchants.status.checking" };
  }
  if (ordering.canCustomerOrder) {
    return { tone: "success", labelKey: "personal.merchants.status.canOrder" };
  }
  return { tone: "warning", labelKey: "personal.merchants.status.unavailable" };
}

function fulfillmentLabel(
  ordering: MerchantOrderingProbe,
  t: (key: MessageKey) => string,
): string {
  if (!ordering.resolved || !ordering.canCustomerOrder) {
    return t("personal.merchants.fulfillment.none");
  }
  return ordering.canCustomerDelivery ? t("orders.delivery") : t("orders.pickup");
}

function StoreAvatar({ name }: { name: string }) {
  return (
    <span className="linked-merchants-avatar" aria-hidden>
      {storeDisplayInitial(name)}
    </span>
  );
}

function StoreRowActions({
  row,
  compact,
}: {
  row: LinkedMerchantRow;
  compact?: boolean;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useExitsToast();
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const { merchant, ordering } = row;
  const statementTo = `/personal/linked-merchants/${merchant.organizationId}/${merchant.businessCustomerId}`;
  const shopTo = `/personal/linked-merchants/${merchant.organizationId}/shop`;
  const canCustomerOrder = ordering.resolved && ordering.canCustomerOrder;
  const moreLabel = t("personal.merchants.moreActions");
  const storeName = personalStoreDisplayName(merchant.organizationDisplayName);

  const disconnect = useMutation({
    mutationFn: (mode: "disconnect" | "block") =>
      mode === "block"
        ? disconnectAndBlockLinkedMerchant(merchant.organizationId)
        : disconnectLinkedMerchant(merchant.organizationId),
    onSuccess: async (_data, mode) => {
      setDisconnectOpen(false);
      setBlockOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["personal", "linked-merchants"] });
      await queryClient.invalidateQueries({ queryKey: ["personal", "blocked-businesses"] });
      toast.success(
        mode === "block"
          ? t("personal.merchants.disconnectAndBlock")
          : t("personal.merchants.disconnect"),
      );
    },
    onError: (error) => {
      toast.error(
        t("personal.merchants.disconnectFailed"),
        error instanceof PlatformApiError ? error.message : undefined,
      );
    },
  });

  const moreActions: ReadonlyArray<ExitsRecordMoreAction> = [
    {
      id: "purchases",
      title: t("personal.merchantStatement.openPurchases"),
      description: t("personal.merchants.purchasesDescription"),
      Icon: Receipt,
      tone: "teal",
      onSelect: () => navigate(statementTo),
      testId: `open-merchant-statement-${merchant.organizationId}`,
    },
    {
      id: "disconnect",
      title: t("personal.merchants.disconnect"),
      description: t("personal.merchants.disconnectDescription"),
      Icon: Unlink,
      tone: "neutral",
      separatorBefore: true,
      disabled: disconnect.isPending,
      onSelect: () => setDisconnectOpen(true),
      testId: `disconnect-merchant-${merchant.organizationId}`,
    },
    {
      id: "block",
      title: t("personal.merchants.disconnectAndBlock"),
      description: t("personal.merchants.disconnectBlockDescription"),
      Icon: Ban,
      tone: "danger",
      destructive: true,
      disabled: disconnect.isPending,
      onSelect: () => setBlockOpen(true),
      testId: `disconnect-block-merchant-${merchant.organizationId}`,
    },
  ];

  const shopButton = compact ? (
    <ExitsTooltip
      content={
        canCustomerOrder ? t("personal.shopLink") : t("personal.orderingUnavailable")
      }
    >
      {canCustomerOrder ? (
        <Button
          asChild
          size="icon-sm"
          variant="solid"
          tone="primary"
          aria-label={t("personal.shopLink")}
          data-testid={`open-merchant-shop-${merchant.organizationId}`}
        >
          <Link to={shopTo}>
            <ShoppingBag className="size-4" aria-hidden />
          </Link>
        </Button>
      ) : (
        <Button
          type="button"
          size="icon-sm"
          variant="solid"
          tone="primary"
          disabled
          aria-label={t("personal.orderingUnavailable")}
          data-testid={`open-merchant-shop-${merchant.organizationId}`}
        >
          <ShoppingBag className="size-4" aria-hidden />
        </Button>
      )}
    </ExitsTooltip>
  ) : canCustomerOrder ? (
    <Button
      asChild
      size="sm"
      variant="solid"
      tone="primary"
      className="gap-1.5"
      data-testid={`open-merchant-shop-${merchant.organizationId}`}
    >
      <Link to={shopTo}>
        <ShoppingBag className="size-4 shrink-0" aria-hidden />
        {t("personal.shopLink")}
      </Link>
    </Button>
  ) : (
    <Button
      type="button"
      size="sm"
      variant="solid"
      tone="primary"
      className="gap-1.5"
      disabled
      aria-label={t("personal.orderingUnavailable")}
      data-testid={`open-merchant-shop-${merchant.organizationId}`}
    >
      <ShoppingBag className="size-4 shrink-0" aria-hidden />
      {t("personal.shopLink")}
    </Button>
  );

  return (
    <>
      <div className="linked-merchants-actions">
        {shopButton}

        <ExitsRecordMoreActions
          title={t("personal.merchants.storeOptions")}
          subtitle={storeName}
          moreLabel={moreLabel}
          actions={moreActions}
          data-testid={`linked-merchant-more-${merchant.organizationId}`}
        />
      </div>

      <ExitsConfirmDialog
        open={disconnectOpen}
        onOpenChange={(next) => {
          if (!disconnect.isPending) setDisconnectOpen(next);
        }}
        variant="warning"
        icon={Unlink}
        title={t("personal.merchants.disconnect")}
        description={t("personal.merchants.disconnectConfirm")}
        supporting={
          <ExitsConfirmDialogSupport>
            {t("personal.merchants.disconnectConfirmSupport")}
          </ExitsConfirmDialogSupport>
        }
        confirmLabel={t("personal.merchants.disconnect")}
        cancelLabel={t("people.add.cancel")}
        pending={disconnect.isPending}
        onConfirm={() => disconnect.mutate("disconnect")}
        data-testid={`disconnect-merchant-confirm-${merchant.organizationId}`}
      />

      <ExitsConfirmDialog
        open={blockOpen}
        onOpenChange={(next) => {
          if (!disconnect.isPending) setBlockOpen(next);
        }}
        variant="danger"
        icon={Ban}
        title={t("personal.merchants.disconnectAndBlock")}
        description={t("personal.merchants.disconnectBlockConfirm")}
        supporting={
          <ExitsConfirmDialogSupport icon={Ban}>
            {t("personal.merchants.disconnectBlockConfirmSupport")}
          </ExitsConfirmDialogSupport>
        }
        confirmLabel={t("personal.merchants.disconnectAndBlock")}
        cancelLabel={t("people.add.cancel")}
        pending={disconnect.isPending}
        onConfirm={() => disconnect.mutate("block")}
        data-testid={`disconnect-block-merchant-confirm-${merchant.organizationId}`}
      />
    </>
  );
}

export function LinkedMerchantsListSection({
  rows,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: {
  rows: LinkedMerchantRow[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}) {
  const { t } = useI18n();
  const { session } = useSession();
  const { stores, setStores } = usePersonalCommercePanelState();
  const { layout } = useResponsiveDataLayout({
    tableMinWidthPx: RESPONSIVE_RECORDS_TABLE_MIN_MD,
  });
  const { search, searchOpen, filter } = stores;

  const filteredRows = useMemo(
    () => filterLinkedMerchantRows(rows, filter, search),
    [filter, rows, search],
  );

  const filterCounts = useMemo(() => {
    const counts: Record<StoreListFilter, number> = {
      all: rows.length,
      can_order: 0,
      unavailable: 0,
    };
    for (const row of rows) {
      if (row.ordering.resolved && row.ordering.canCustomerOrder) {
        counts.can_order += 1;
      }
      if (row.ordering.resolved && !row.ordering.canCustomerOrder) {
        counts.unavailable += 1;
      }
    }
    return counts;
  }, [rows]);

  const columns = useMemo<ColumnDef<LinkedMerchantRow, unknown>[]>(
    () => [
      {
        id: "store",
        accessorFn: (row) => personalStoreDisplayName(row.merchant.organizationDisplayName),
        header: t("personal.merchants.table.store"),
        cell: ({ row }) => {
          const name = personalStoreDisplayName(row.original.merchant.organizationDisplayName);
          return (
            <div className="flex min-w-0 items-center gap-2.5">
              <StoreAvatar name={name} />
              <span className="truncate font-medium">{name}</span>
            </div>
          );
        },
      },
      {
        id: "linkedAs",
        accessorFn: (row) =>
          personalCustomerRelationshipLabel(
            row.merchant.customerDisplayName,
            session?.displayName,
          ) ?? "",
        header: t("personal.merchants.table.linkedAs"),
        cell: ({ getValue }) => (
          <span className="truncate text-muted-foreground">{String(getValue() || "—")}</span>
        ),
      },
      {
        id: "connection",
        header: t("personal.merchants.table.connection"),
        enableSorting: false,
        cell: () => (
          <Badge tone="success" appearance="soft" size="sm">
            {t("connection.status.connected")}
          </Badge>
        ),
      },
      {
        id: "ordering",
        accessorFn: (row) => orderingBadge(row.ordering).labelKey,
        header: t("personal.merchants.table.status"),
        cell: ({ row }) => {
          const status = orderingBadge(row.original.ordering);
          return (
            <Badge tone={status.tone} appearance="soft" size="sm">
              {t(status.labelKey)}
            </Badge>
          );
        },
      },
      {
        id: "fulfillment",
        accessorFn: (row) => fulfillmentLabel(row.ordering, t),
        header: t("personal.merchants.table.fulfillment"),
        cell: ({ row }) => {
          const ordering = row.original.ordering;
          const canOrder = ordering.resolved && ordering.canCustomerOrder;
          if (!canOrder) return fulfillmentLabel(ordering, t);
          return (
            <span className="inline-flex min-w-0 items-center gap-1.5">
              {ordering.canCustomerDelivery ? (
                <Truck className="size-3.5 shrink-0" aria-hidden />
              ) : (
                <Package className="size-3.5 shrink-0" aria-hidden />
              )}
              <span className="truncate">{fulfillmentLabel(ordering, t)}</span>
            </span>
          );
        },
      },
      {
        id: "linkedSince",
        accessorFn: (row) => row.merchant.linkedAtUtc,
        header: t("personal.merchants.table.linkedSince"),
        cell: ({ row }) => formatCleanListDate(row.original.merchant.linkedAtUtc),
      },
      {
        id: "actions",
        header: t("personal.merchants.table.actions"),
        enableSorting: false,
        cell: ({ row }) => <StoreRowActions row={row.original} compact />,
      },
    ],
    [session?.displayName, t],
  );

  const ent = useEnterpriseTable({
    mode: "client",
    columns,
    data: filteredRows,
    getRowId: (row) => row.merchant.organizationId,
    initialPageSize: 25,
    tableId: "personal-linked-merchants",
  });

  const loadMore = hasNextPage ? (
    <CommerceLoadMore
      label={t("inventory.loadMore")}
      loadingLabel={t("loading.label")}
      busy={isFetchingNextPage}
      testId={layout === "table" ? "linked-merchants-load-more" : "linked-merchants-load-more-list"}
      onClick={onLoadMore}
    />
  ) : null;

  return (
    <section
      className="linked-merchants-records flex min-w-0 flex-col"
      aria-label={t("personal.merchants.listTitle")}
      data-testid="linked-merchants-list-section"
    >
      <PersonalCommerceChromePortals
        search={
          <div className="linked-merchants-records__search min-w-0">
            <ExitsExpandableSearch
              layoutGroupId="linked-merchants"
              collapsedWidth="100%"
              value={search}
              onValueChange={(next) => setStores({ search: next })}
              expanded={searchOpen}
              onExpandedChange={(next) => setStores({ searchOpen: next })}
              label={t("personal.merchants.search")}
              placeholder={t("personal.merchants.searchPlaceholder")}
              searchAriaLabel={t("personal.merchants.search")}
              clearAriaLabel={t("personal.todo.searchClear")}
              closeAriaLabel={t("personal.todo.searchClose")}
              data-testid="linked-merchants-search"
            />
          </div>
        }
        filters={
          <ExitsFilterTabs
            appearance="soft-neutral"
            shape="pill"
            size="md"
            widthMode="content"
            overflowChevrons={false}
            value={filter}
            onValueChange={(next) => setStores({ filter: next as StoreListFilter })}
            aria-label={t("personal.merchants.filter.label")}
            testId="linked-merchants-filters"
            items={FILTERS.map((item) => ({
              value: item.key,
              label: t(item.labelKey),
              count: filterCounts[item.key],
              testId: `linked-merchants-filter-${item.key}`,
            }))}
          />
        }
      />

      <ExitsResponsiveDataView
        layout={layout}
        testId="linked-merchants-responsive"
        className="linked-merchants-responsive"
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
              testId="linked-merchants-table"
              emptyTitle={t("personal.merchants.noResultsTitle")}
              emptyDetail={t("personal.merchants.noResultsBody")}
              onResetColumnLayout={ent.resetColumnLayout}
              showTableBody
              afterToolbar={loadMore}
            />
          </div>
        }
        list={
          <div className="linked-merchants-records__list">
            {filteredRows.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                icon={<Users aria-hidden />}
                title={t("personal.merchants.noResultsTitle")}
                detail={t("personal.merchants.noResultsBody")}
                testId="linked-merchants-no-results"
              />
            ) : (
              <ExitsCleanList data-testid="linked-merchants-clean-list">
                <ExitsCleanListSummary
                  icon={Store}
                  countLabel={
                    filteredRows.length === 1
                      ? t("personal.merchants.summaryCountOne")
                      : t("personal.merchants.summaryCountOther").replace(
                          "{count}",
                          String(filteredRows.length),
                        )
                  }
                  data-testid="linked-merchants-summary"
                />
                <ExitsCleanListRows data-testid="linked-merchants-list">
                  {filteredRows.map((row) => {
                    const { merchant, ordering } = row;
                    const storeName = personalStoreDisplayName(merchant.organizationDisplayName);
                    const status = orderingBadge(ordering);
                    const canOrder = ordering.resolved && ordering.canCustomerOrder;
                    const linkedDate = formatCleanListDate(merchant.linkedAtUtc);
                    return (
                      <ExitsCleanListRow
                        key={merchant.organizationId}
                        data-testid={`linked-merchant-${merchant.organizationId}`}
                      >
                        <StoreAvatar name={storeName} />
                        <ExitsCleanListRowMain
                          title={storeName}
                          meta={
                            <span className="linked-merchants-row-meta">
                              <span className="linked-merchants-row-meta__line linked-merchants-row-meta__status">
                                <ExitsStatusIndicator
                                  tone="success"
                                  label={t("connection.status.connected")}
                                  className="linked-merchants-row-meta__connected"
                                  testId={`linked-merchant-connected-${merchant.organizationId}`}
                                />
                                <Badge tone={status.tone} appearance="soft" size="sm">
                                  {t(status.labelKey)}
                                </Badge>
                              </span>
                              {canOrder ? (
                                <span className="linked-merchants-row-meta__line linked-merchants-row-meta__fulfillment">
                                  {fulfillmentLabel(ordering, t)}
                                </span>
                              ) : null}
                              <span className="linked-merchants-row-meta__line linked-merchants-row-meta__linked">
                                {t("personal.merchants.linkedSince")} {linkedDate}
                              </span>
                            </span>
                          }
                        />
                        <ExitsCleanListRowTrailing>
                          <StoreRowActions row={row} />
                        </ExitsCleanListRowTrailing>
                      </ExitsCleanListRow>
                    );
                  })}
                </ExitsCleanListRows>
              </ExitsCleanList>
            )}
            {loadMore}
          </div>
        }
      />
    </section>
  );
}

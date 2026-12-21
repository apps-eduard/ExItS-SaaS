import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  HandCoins,
  History,
  Info,
  Scale,
  ShoppingBag,
  Users,
} from "lucide-react";
import {
  getLinkedCustomerStatement,
  isExtendedHistoryRequiredError,
  listLinkedCustomerOpenDebtActivity,
  listLinkedCustomerOlderActivity,
  listLinkedCustomerRecentActivity,
  type LinkedCustomerActivityItem,
  type LinkedCustomerStatementSummary,
} from "@/api/products/pos/pos-linked-customers-client";
import { PosApiError } from "@/api/products/pos/pos-http";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRowTrailing,
  ExitsCleanListRows,
} from "@/components/exits/ExitsCleanList";
import { ExitsCreditAvailability } from "@/components/exits/ExitsCreditAvailability";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { EmptyState } from "@/components/exits/EmptyState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { PageHeader } from "@/components/exits/PageHeader";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { CommerceLoadMore } from "@/features/customer-ordering/personal-commerce-ui";
import { PersonalStoreIdentity } from "@/features/customer-ordering/PersonalStoreIdentity";
import {
  personalCustomerRelationshipLabel,
  personalStoreDisplayName,
} from "@/features/customer-ordering/format-personal-store-label";
import { useLinkedMerchantShopContext } from "@/features/customer-ordering/useLinkedMerchantShopContext";
import { useLinkedMerchantsOrderingProbes } from "@/features/customer-ordering/useLinkedMerchantsOrderingProbes";
import {
  formatLinkedCustomerActivityAmount,
  formatLinkedCustomerActivityLabel,
  formatLinkedCustomerActivityReference,
} from "@/features/personal/linked-merchants/format-linked-customer-activity";
import { MerchantStatementStatusPanel } from "@/features/personal/linked-merchants/MerchantStatementStatusPanel";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { CARD_TITLE_ICON_SECTION_TONE } from "@/design-system/locks/card-title-icon-global-default";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useSession } from "@/session/SessionProvider";
import "@/features/customer-ordering/linked-merchants-records.css";
import "@/features/personal/linked-merchants/linked-merchant-statement.css";

type LoadState =
  | { kind: "loading" }
  | { kind: "offline" }
  | { kind: "forbidden"; detail: string }
  | { kind: "notFound"; detail: string }
  | { kind: "error"; detail: string }
  | {
      kind: "ready";
      summary: LinkedCustomerStatementSummary;
      openDebt: LinkedCustomerActivityItem[];
      openDebtHasMore: boolean;
      recent: LinkedCustomerActivityItem[];
      recentHasMore: boolean;
    };

function activityTypeLabel(item: LinkedCustomerActivityItem): string {
  const online = formatLinkedCustomerActivityLabel(item);
  if (online) return online;
  return item.type;
}

function activityOccurredLabel(item: LinkedCustomerActivityItem): string {
  return new Date(item.occurredAtUtc).toLocaleString();
}

function activityIconTone(
  item: LinkedCustomerActivityItem,
): "charge" | "payment" | "neutral" {
  const amount = formatLinkedCustomerActivityAmount(item);
  if (amount?.kind === "payment") return "payment";
  if (amount?.kind === "charge") return "charge";
  return "neutral";
}

function ActivityTypeIcon({
  item,
}: {
  item: LinkedCustomerActivityItem;
}) {
  const tone = activityIconTone(item);
  const Icon =
    tone === "payment"
      ? ArrowDownLeft
      : tone === "charge"
        ? item.type === "Purchase" || item.type === "UtangCharge"
          ? ShoppingBag
          : ArrowUpRight
        : Scale;
  return (
    <span className="merchant-statement-activity-icon" data-tone={tone} aria-hidden>
      <Icon strokeWidth={2} />
    </span>
  );
}

function resolveActivitySignedAmount(
  item: LinkedCustomerActivityItem,
): { amount: number; kind: "charge" | "payment" | "neutral"; sign: "+" | "−" | "" } | null {
  if (item.chargeAmount != null) {
    return { amount: Math.abs(item.chargeAmount), kind: "charge", sign: "+" };
  }
  if (item.paymentAmount != null) {
    return { amount: Math.abs(item.paymentAmount), kind: "payment", sign: "−" };
  }
  if (item.adjustmentAmount != null) {
    const sign =
      item.adjustmentAmount > 0 ? "+" : item.adjustmentAmount < 0 ? "−" : "";
    return {
      amount: Math.abs(item.adjustmentAmount),
      kind: "neutral",
      sign,
    };
  }
  return null;
}

function ActivityRow({
  item,
  organizationId,
  businessCustomerId,
  openReceiptLabel,
}: {
  item: LinkedCustomerActivityItem;
  organizationId: string;
  businessCustomerId: string;
  openReceiptLabel: string;
}) {
  const navigate = useNavigate();
  const reference = formatLinkedCustomerActivityReference(item);
  const typeLabel = activityTypeLabel(item);
  const when = activityOccurredLabel(item);
  const signed = resolveActivitySignedAmount(item);
  const navigable = Boolean(item.sourceSaleId && item.hasDetails);
  const receiptPath = navigable
    ? `/personal/linked-merchants/${organizationId}/${businessCustomerId}/receipts/${item.sourceSaleId}`
    : null;

  const amountNode = signed ? (
    <span
      className="merchant-statement-activity-amount"
      data-kind={signed.kind}
      data-testid="linked-merchant-activity-amount"
    >
      {signed.sign}
      <MoneyDisplay
        amount={signed.amount}
        variant="inline"
        className="merchant-statement-activity-amount__money"
      />
    </span>
  ) : null;

  return (
    <ExitsCleanListRow
      interactive={navigable}
      data-testid={
        navigable
          ? "linked-merchant-activity-receipt-link"
          : "linked-merchant-activity-row"
      }
      onClick={
        navigable && receiptPath
          ? () => navigate(receiptPath)
          : undefined
      }
    >
      <ActivityTypeIcon item={item} />
      <ExitsCleanListRowMain
        title={reference}
        meta={
          <span className="linked-merchants-row-meta">
            <span className="linked-merchants-row-meta__line">
              {typeLabel}
              {" · "}
              {when}
            </span>
          </span>
        }
      />
      {amountNode}
      {navigable ? (
        <ExitsCleanListRowTrailing>
          <ChevronRight
            className="merchant-statement-activity-chevron"
            aria-hidden
            aria-label={openReceiptLabel}
          />
        </ExitsCleanListRowTrailing>
      ) : null}
    </ExitsCleanListRow>
  );
}

export function LinkedMerchantStatementPage() {
  const { t } = useI18n();
  const { session } = useSession();
  const online = useBrowserOnline();
  const { organizationId = "", businessCustomerId = "" } = useParams<{
    organizationId: string;
    businessCustomerId: string;
  }>();
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [openDebtPage, setOpenDebtPage] = useState(1);
  const [openDebtOpen, setOpenDebtOpen] = useState(false);
  const [recentPage, setRecentPage] = useState(1);
  const [olderPage, setOlderPage] = useState(1);
  const [olderItems, setOlderItems] = useState<LinkedCustomerActivityItem[]>([]);
  const [olderHasMore, setOlderHasMore] = useState(false);
  const [olderLocked, setOlderLocked] = useState(false);
  const [olderLoadAttempted, setOlderLoadAttempted] = useState(false);
  const [busyOpenDebt, setBusyOpenDebt] = useState(false);
  const [busyRecent, setBusyRecent] = useState(false);
  const [busyOlder, setBusyOlder] = useState(false);

  const merchantContextQuery = useLinkedMerchantShopContext(organizationId, Boolean(organizationId));
  const { byOrganizationId } = useLinkedMerchantsOrderingProbes(
    organizationId && businessCustomerId
      ? [{ organizationId, platformBusinessCustomerId: businessCustomerId }]
      : [],
    Boolean(organizationId) && Boolean(businessCustomerId) && online,
  );
  const orderingProbe = byOrganizationId.get(organizationId);
  const shopPath = organizationId ? `/personal/linked-merchants/${organizationId}/shop` : null;
  const storeName =
    personalStoreDisplayName(merchantContextQuery.data?.organizationDisplayName) ||
    t("personal.merchantStatement.title");
  const relationshipLabel = personalCustomerRelationshipLabel(
    merchantContextQuery.data?.customerDisplayName,
    session?.displayName,
  );
  const canCustomerOrder = Boolean(orderingProbe?.resolved && orderingProbe.canCustomerOrder);
  const orderingPending = !orderingProbe || orderingProbe.pending;
  const shopTo = canCustomerOrder ? shopPath : null;

  const pageShell =
    "personal-page personal-commerce-page linked-merchant-statement-page exits-page flex min-w-0 flex-col";

  const infoCopy = t("personal.merchantStatement.lede");
  const headerActions = useMemo(
    () => (
      <ExitsTooltip content={infoCopy} placement="bottom">
        <Button
          type="button"
          size="icon"
          shape="pill"
          variant="ghost"
          tone="neutral"
          aria-label={infoCopy}
          data-testid="merchant-statement-info"
        >
          <Info className="size-[1.125rem]" aria-hidden />
        </Button>
      </ExitsTooltip>
    ),
    [infoCopy],
  );

  function statementPageHeader() {
    return (
      <PageHeader
        title={t("personal.merchantStatement.openPurchases")}
        variant="compact"
        contextual
        backTo={personalPageBackNav.merchants.to}
        backLabel={t(personalPageBackNav.merchants.labelKey)}
        backTestId="page-header-back-merchant-statement"
        actions={headerActions}
      />
    );
  }

  function statementStoreExtension(
    name: string,
    linkedAs: string | null,
    shoppingAllowed = canCustomerOrder,
    shoppingPending = orderingPending,
  ) {
    return (
      <PersonalTopBarExtension data-testid="merchant-statement-store-extension">
        <div className="merchant-statement-store-extension">
          <PersonalStoreIdentity
            storeName={name}
            relationshipLabel={linkedAs}
            canCustomerOrder={shoppingAllowed}
            orderingPending={shoppingPending}
            headingLevel="h2"
            connectionTestId="merchant-statement-connection-chip"
          />
        </div>
      </PersonalTopBarExtension>
    );
  }

  function statementStatusShell(
    variant:
      | "notFound"
      | "historyNotReady"
      | "historyLoadError"
      | "forbidden"
      | "error"
      | "offline",
    detail?: string,
    options?: {
      onRetry?: () => void;
      includeShop?: boolean;
    },
  ) {
    return (
      <div className={pageShell} data-testid="linked-merchant-statement-page">
        {statementPageHeader()}
        {statementStoreExtension(storeName, relationshipLabel)}
        <MerchantStatementStatusPanel
          variant={variant}
          detail={detail}
          onRetry={options?.onRetry}
          shopTo={options?.includeShop === false ? null : shopTo}
        />
      </div>
    );
  }

  const loadInitial = useCallback(async () => {
    if (!organizationId || !businessCustomerId) {
      setState({ kind: "notFound", detail: t("personal.merchantStatement.missing") });
      return;
    }
    if (!online) {
      setState({ kind: "offline" });
      return;
    }

    setState({ kind: "loading" });
    setOlderItems([]);
    setOlderHasMore(false);
    setOlderLocked(false);
    setOlderLoadAttempted(false);
    setOpenDebtPage(1);
    setRecentPage(1);
    setOlderPage(1);

    try {
      const summary = await getLinkedCustomerStatement(organizationId, businessCustomerId);
      let openDebt: LinkedCustomerActivityItem[] = [];
      let openDebtHasMore = false;

      if (summary.outstandingBalance > 0) {
        const open = await listLinkedCustomerOpenDebtActivity(organizationId, businessCustomerId, {
          page: 1,
          pageSize: 10,
        });
        openDebt = open.items;
        openDebtHasMore = open.hasMore;
      }

      const recent = await listLinkedCustomerRecentActivity(organizationId, businessCustomerId, {
        page: 1,
        pageSize: 10,
      });

      setState({
        kind: "ready",
        summary,
        openDebt,
        openDebtHasMore,
        recent: recent.items,
        recentHasMore: recent.hasMore,
      });
    } catch (err) {
      if (err instanceof PosApiError) {
        if (err.status === 403) {
          setState({ kind: "forbidden", detail: err.message });
          return;
        }
        if (err.status === 404) {
          setState({ kind: "notFound", detail: "" });
          return;
        }
      }
      if (import.meta.env.DEV) {
        console.warn("[linked-merchant-statement] load failed", {
          organizationId,
          businessCustomerId,
          errorClass: err instanceof Error ? err.name : typeof err,
          status: err instanceof PosApiError ? err.status : undefined,
          errorCode: err instanceof PosApiError ? err.errorCode : undefined,
        });
      }
      setState({
        kind: "error",
        detail: "",
      });
    }
  }, [businessCustomerId, online, organizationId, t]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  async function loadMoreOpenDebt() {
    if (state.kind !== "ready" || busyOpenDebt || !state.openDebtHasMore) {
      return;
    }
    setBusyOpenDebt(true);
    try {
      const nextPage = openDebtPage + 1;
      const open = await listLinkedCustomerOpenDebtActivity(organizationId, businessCustomerId, {
        page: nextPage,
        pageSize: 10,
      });
      setOpenDebtPage(nextPage);
      setState({
        ...state,
        openDebt: [...state.openDebt, ...open.items],
        openDebtHasMore: open.hasMore,
      });
    } finally {
      setBusyOpenDebt(false);
    }
  }

  async function loadMoreRecent() {
    if (state.kind !== "ready" || busyRecent || !state.recentHasMore) {
      return;
    }
    setBusyRecent(true);
    try {
      const nextPage = recentPage + 1;
      const recent = await listLinkedCustomerRecentActivity(organizationId, businessCustomerId, {
        page: nextPage,
        pageSize: 10,
      });
      setRecentPage(nextPage);
      setState({
        ...state,
        recent: [...state.recent, ...recent.items],
        recentHasMore: recent.hasMore,
      });
    } finally {
      setBusyRecent(false);
    }
  }

  async function loadOlder() {
    if (busyOlder) {
      return;
    }
    setBusyOlder(true);
    setOlderLocked(false);
    try {
      const older = await listLinkedCustomerOlderActivity(organizationId, businessCustomerId, {
        page: 1,
        pageSize: 10,
      });
      setOlderLoadAttempted(true);
      setOlderPage(1);
      setOlderItems(older.items);
      setOlderHasMore(older.hasMore);
    } catch (err) {
      setOlderLoadAttempted(true);
      if (isExtendedHistoryRequiredError(err)) {
        setOlderLocked(true);
        return;
      }
    } finally {
      setBusyOlder(false);
    }
  }

  async function loadMoreOlder() {
    if (busyOlder || !olderHasMore) {
      return;
    }
    setBusyOlder(true);
    try {
      const nextPage = olderPage + 1;
      const older = await listLinkedCustomerOlderActivity(organizationId, businessCustomerId, {
        page: nextPage,
        pageSize: 10,
      });
      setOlderPage(nextPage);
      setOlderItems((prev) => [...prev, ...older.items]);
      setOlderHasMore(older.hasMore);
    } finally {
      setBusyOlder(false);
    }
  }

  if (state.kind === "loading") {
    return (
      <div className={pageShell} data-testid="linked-merchant-statement-page">
        {statementPageHeader()}
        {statementStoreExtension(storeName, relationshipLabel)}
        <LoadingSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (state.kind === "offline") {
    return statementStatusShell("offline", undefined, { onRetry: () => void loadInitial() });
  }

  if (state.kind === "forbidden") {
    return statementStatusShell("forbidden", undefined, { includeShop: false });
  }

  if (state.kind === "notFound") {
    return statementStatusShell("historyNotReady", undefined, {
      onRetry: () => void loadInitial(),
    });
  }

  if (state.kind === "error") {
    return statementStatusShell("historyLoadError", undefined, {
      onRetry: () => void loadInitial(),
    });
  }

  const { summary, openDebt, openDebtHasMore, recent, recentHasMore } = state;
  const hasNoActivity =
    summary.outstandingBalance <= 0 && openDebt.length === 0 && recent.length === 0;
  const showOpenDebtButton = summary.outstandingBalance > 0 || openDebt.length > 0;
  const statementStoreName =
    personalStoreDisplayName(summary.merchantDisplayName) || storeName;
  const statementRelationshipLabel =
    personalCustomerRelationshipLabel(summary.customerDisplayName, session?.displayName) ??
    relationshipLabel;
  const shoppingAllowed = summary.onlineShoppingAllowed;
  const allowedShopTo = shoppingAllowed ? shopPath : null;
  const hasCreditLimit = summary.creditLimit != null;

  return (
    <div className={pageShell} data-testid="linked-merchant-statement-page">
      {statementPageHeader()}
      {statementStoreExtension(
        statementStoreName,
        statementRelationshipLabel,
        shoppingAllowed,
        false,
      )}

      <section
        className="merchant-statement-section"
        data-testid="linked-merchant-commerce-projection"
      >
        <h2 className="merchant-statement-section__heading exits-card-title">
          <ExitsCardTitleIcon
            icon={HandCoins}
            tone={CARD_TITLE_ICON_SECTION_TONE.payment}
          />
          <span>{t("personal.merchantStatement.creditOverview")}</span>
        </h2>

        <div
          className="merchant-statement-kpi-pair"
          data-testid="linked-merchant-outstanding"
        >
          <div className="merchant-statement-kpi">
            <p className="merchant-statement-kpi__label">
              {t("personal.merchantStatement.outstandingLabel")}
            </p>
            <MoneyDisplay
              amount={summary.outstandingBalance}
              variant="inline"
              className="merchant-statement-kpi__amount"
              testId="linked-merchant-current-balance"
            />
          </div>
          <div className="merchant-statement-kpi">
            <p className="merchant-statement-kpi__label">
              {t("personal.merchantStatement.availableCredit")}
            </p>
            <MoneyDisplay
              amount={summary.availableCredit}
              variant="inline"
              className={cn(
                "merchant-statement-kpi__amount",
                "merchant-statement-kpi__amount--available",
              )}
              testId="linked-merchant-available-credit"
            />
          </div>
        </div>

        {hasCreditLimit ? (
          <ExitsCreditAvailability
            creditLimit={summary.creditLimit}
            availableCredit={summary.availableCredit}
            outstandingBalance={summary.outstandingBalance}
            pendingOrders={summary.pendingOnlineUtangCommitment}
            orderTotal={0}
            showHero={false}
            showProjection={false}
            showOutstandingFact={false}
            showInsufficientNotice={false}
            labels={{
              available: t("personal.merchantStatement.availableCredit"),
              remainingPercent: t("personal.merchantStatement.remainingCreditPercent"),
              creditLimit: t("personal.merchantStatement.creditLimit"),
              outstanding: t("personal.merchantStatement.outstandingLabel"),
              pending: t("personal.merchantStatement.pendingOnlineUtang"),
              orderTotal: t("orders.utangOrderTotal"),
              remainingAfterOrder: t("orders.utangRemainingAfterOrder"),
            }}
            data-testid="linked-merchant-credit-availability"
          />
        ) : null}

        {/* Preserve legacy test ids for limit / pending when credit exists */}
        {hasCreditLimit ? (
          <span className="sr-only">
            <span data-testid="linked-merchant-credit-limit">
              <MoneyDisplay amount={summary.creditLimit ?? 0} />
            </span>
            <span data-testid="linked-merchant-pending-utang">
              <MoneyDisplay amount={summary.pendingOnlineUtangCommitment} />
            </span>
          </span>
        ) : null}

        <dl className="merchant-statement-fact-extra" data-testid="linked-merchant-online-shopping">
          <dt>{t("personal.merchantStatement.onlineShoppingLabel")}</dt>
          <dd>
            {shoppingAllowed ? (
              <Badge tone="success" appearance="soft" size="xs">
                {t("personal.merchantStatement.onlineShoppingStatusAllowed")}
              </Badge>
            ) : (
              <Badge
                tone="danger"
                appearance="soft"
                size="xs"
                data-testid="linked-merchant-online-shopping-blocked"
              >
                {t("personal.merchantStatement.onlineShoppingStatusBlocked")}
              </Badge>
            )}
          </dd>
        </dl>

        {showOpenDebtButton ? (
          <div className="merchant-statement-debt-action">
            <Button
              type="button"
              variant="soft"
              tone="primary"
              aria-expanded={openDebtOpen}
              data-testid="linked-merchant-open-debt-button"
              onClick={() => setOpenDebtOpen((open) => !open)}
            >
              <HandCoins className="size-4 shrink-0" aria-hidden />
              {t("personal.merchantStatement.openDebtSection")}
            </Button>
          </div>
        ) : null}

        {openDebtOpen && showOpenDebtButton ? (
          <div data-testid="linked-merchant-open-debt">
            <h3 className="merchant-statement-section__heading">
              {t("personal.merchantStatement.openDebtSection")}
            </h3>
            {openDebt.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                icon={<Users aria-hidden />}
                title={t("personal.merchantStatement.openDebtEmptyTitle")}
                detail={t("personal.merchantStatement.openDebtEmptyDetail")}
              />
            ) : (
              <ExitsCleanList
                ownInlineInset={false}
                className="merchant-statement-activity-list"
                data-testid="linked-merchant-open-debt-list"
              >
                <ExitsCleanListRows>
                  {openDebt.map((item) => (
                    <ActivityRow
                      key={item.activityId}
                      item={item}
                      organizationId={organizationId}
                      businessCustomerId={businessCustomerId}
                      openReceiptLabel={t("personal.merchantStatement.openReceipt")}
                    />
                  ))}
                </ExitsCleanListRows>
              </ExitsCleanList>
            )}
            {openDebt.length > 0 && openDebtHasMore ? (
              <CommerceLoadMore
                label={t("personal.merchantStatement.loadMore")}
                loadingLabel={t("loading.label")}
                busy={busyOpenDebt}
                testId="linked-merchant-open-debt-load-more"
                onClick={() => void loadMoreOpenDebt()}
              />
            ) : null}
          </div>
        ) : null}
      </section>

      {hasNoActivity ? (
        <MerchantStatementStatusPanel variant="empty" shopTo={allowedShopTo} />
      ) : (
        <>
          <section className="merchant-statement-section" data-testid="linked-merchant-recent">
            <h2 className="merchant-statement-section__heading exits-card-title merchant-statement-activity-heading">
              <ExitsCardTitleIcon
                icon={ShoppingBag}
                tone={CARD_TITLE_ICON_SECTION_TONE.orderSummary}
              />
              <span>{t("personal.merchantStatement.recentSection")}</span>
            </h2>
            {recent.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                icon={<Users aria-hidden />}
                title={t("personal.merchantStatement.recentEmptyTitle")}
                detail={t("personal.merchantStatement.recentEmptyDetail")}
              />
            ) : (
              <ExitsCleanList
                ownInlineInset={false}
                className="merchant-statement-activity-list"
                data-testid="linked-merchant-recent-list"
              >
                <ExitsCleanListRows>
                  {recent.map((item) => (
                    <ActivityRow
                      key={item.activityId}
                      item={item}
                      organizationId={organizationId}
                      businessCustomerId={businessCustomerId}
                      openReceiptLabel={t("personal.merchantStatement.openReceipt")}
                    />
                  ))}
                </ExitsCleanListRows>
              </ExitsCleanList>
            )}
            {recent.length > 0 && recentHasMore ? (
              <CommerceLoadMore
                label={t("personal.merchantStatement.loadMore")}
                loadingLabel={t("loading.label")}
                busy={busyRecent}
                testId="linked-merchant-recent-load-more"
                onClick={() => void loadMoreRecent()}
              />
            ) : null}
          </section>

          <section className="merchant-statement-section" data-testid="linked-merchant-older">
            <h2 className="merchant-statement-section__heading">
              {t("personal.merchantStatement.olderSection")}
            </h2>
            {olderLocked ? (
              <div
                data-testid="linked-merchant-older-locked"
                className="flex flex-col gap-3"
              >
                <p className="m-0 text-sm text-muted-foreground">
                  {t("personal.merchantStatement.historyLocked")}
                </p>
                <Button asChild variant="outline" tone="primary" className="w-full">
                  <Link to="/personal/rewards">
                    {t("personal.merchantStatement.historyUnlock")}
                  </Link>
                </Button>
              </div>
            ) : olderItems.length === 0 && !olderLoadAttempted ? (
              <div className="merchant-statement-older-action">
                <Button
                  type="button"
                  variant="outline"
                  tone="primary"
                  disabled={busyOlder}
                  className="w-full gap-2"
                  data-testid="linked-merchant-older-load"
                  onClick={() => void loadOlder()}
                >
                  <History className="size-4 shrink-0" aria-hidden />
                  {busyOlder ? t("loading.label") : t("personal.merchantStatement.olderLoad")}
                </Button>
              </div>
            ) : olderItems.length === 0 ? (
              <EmptyState
                appearance="clean"
                align="center"
                icon={<Users aria-hidden />}
                title={t("personal.merchantStatement.olderEmptyTitle")}
                detail={t("personal.merchantStatement.olderEmptyDetail")}
              />
            ) : (
              <>
                <ExitsCleanList
                  ownInlineInset={false}
                  className="merchant-statement-activity-list"
                >
                  <ExitsCleanListRows>
                    {olderItems.map((item) => (
                      <ActivityRow
                        key={item.activityId}
                        item={item}
                        organizationId={organizationId}
                        businessCustomerId={businessCustomerId}
                        openReceiptLabel={t("personal.merchantStatement.openReceipt")}
                      />
                    ))}
                  </ExitsCleanListRows>
                </ExitsCleanList>
                {olderHasMore ? (
                  <CommerceLoadMore
                    label={t("personal.merchantStatement.loadMore")}
                    loadingLabel={t("loading.label")}
                    busy={busyOlder}
                    testId="linked-merchant-older-load-more"
                    onClick={() => void loadMoreOlder()}
                  />
                ) : null}
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

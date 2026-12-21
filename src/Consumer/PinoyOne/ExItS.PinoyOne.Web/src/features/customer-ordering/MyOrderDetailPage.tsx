import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Ban,
  Clock3,
  Copy,
  MapPin,
  Package,
  Users,
  Wallet,
} from "lucide-react";
import { listLinkedMerchants } from "@/api/platform/linked-merchants-client";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import {
  acceptMyCustomerOrderScheduleProposal,
  cancelMyCustomerOrder,
  declineMyCustomerOrderScheduleProposal,
  getMyCustomerOrder,
  sellerWorkspace,
} from "@/api/products/pos/pos-customer-orders-client";
import { PosApiError } from "@/api/products/pos/pos-http";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsCompactOrderSummary } from "@/components/exits/ExitsCompactOrderSummary";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsOrderProgress } from "@/components/exits/ExitsOrderProgress";
import { ExitsRecordMoreActions } from "@/components/exits/ExitsRecordMoreActions";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { PageHeader } from "@/components/exits/PageHeader";
import { useExitsToast } from "@/components/exits/ToastProvider";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { resolveBuyerOrderGuidanceKey } from "@/features/customer-ordering/buyer-order-guidance";
import { personalStoreDisplayName } from "@/features/customer-ordering/format-personal-store-label";
import { MerchantShopStoreSummary } from "@/features/customer-ordering/MerchantShopStoreSummary";
import {
  formatOrderEventDateTime,
  formatPreferredFulfillmentLabel,
} from "@/features/customer-ordering/preferred-fulfillment-display";
import {
  fulfillmentLabel,
  isDeliveryFulfillment,
  paymentMethodLabel,
  paymentStatusLabel,
} from "@/features/customer-ordering/personal-order-card";
import { CARD_TITLE_ICON_SECTION_TONE } from "@/design-system/locks/card-title-icon-global-default";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { usePosRealtimeOrderWatch } from "@/realtime/usePosRealtime";
import "@/features/customer-ordering/my-order-detail.css";

export function MyOrderDetailPage() {
  const { t } = useI18n();
  const toast = useExitsToast();
  const online = useBrowserOnline();
  const { orderId = "" } = useParams();
  const [tokenReady, setTokenReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);

  useEffect(() => {
    void ensurePersonalBuyerPosToken().then((r) => setTokenReady(r.ok));
  }, []);

  const query = useQuery({
    queryKey: ["personal", "my-order", orderId],
    enabled: tokenReady && Boolean(orderId) && online,
    queryFn: ({ signal }) =>
      getMyCustomerOrder(
        sellerWorkspace("00000000-0000-4000-8000-000000000001"),
        orderId,
        { partyType: "Personal" },
        signal,
      ),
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

  usePosRealtimeOrderWatch(query.data?.sellerOrganizationId, orderId);

  async function cancelOrder() {
    if (!query.data) return;
    setBusy(true);
    setActionError(null);
    try {
      await cancelMyCustomerOrder(
        sellerWorkspace(query.data.sellerOrganizationId),
        query.data.sellerOrganizationId,
        orderId,
      );
      setCancelOpen(false);
      await query.refetch();
    } catch (err) {
      setActionError(
        err instanceof PosApiError
          ? (err.problem.detail ?? err.message)
          : err instanceof Error
            ? err.message
            : t("orders.error"),
      );
    } finally {
      setBusy(false);
    }
  }

  async function acceptScheduleProposal() {
    if (!query.data?.pendingScheduleProposal) return;
    setBusy(true);
    setActionError(null);
    try {
      await acceptMyCustomerOrderScheduleProposal(
        sellerWorkspace(query.data.sellerOrganizationId),
        query.data.sellerOrganizationId,
        orderId,
        { proposalId: query.data.pendingScheduleProposal.proposalId },
      );
      await query.refetch();
    } catch (err) {
      setActionError(
        err instanceof PosApiError
          ? (err.problem.detail ?? err.message)
          : err instanceof Error
            ? err.message
            : t("orders.error"),
      );
    } finally {
      setBusy(false);
    }
  }

  async function declineScheduleProposal() {
    if (!query.data?.pendingScheduleProposal) return;
    setBusy(true);
    setActionError(null);
    try {
      await declineMyCustomerOrderScheduleProposal(
        sellerWorkspace(query.data.sellerOrganizationId),
        query.data.sellerOrganizationId,
        orderId,
        { proposalId: query.data.pendingScheduleProposal.proposalId },
      );
      await query.refetch();
    } catch (err) {
      setActionError(
        err instanceof PosApiError
          ? (err.problem.detail ?? err.message)
          : err instanceof Error
            ? err.message
            : t("orders.error"),
      );
    } finally {
      setBusy(false);
    }
  }

  async function copyOrderNumber(orderNumber: string) {
    try {
      await navigator.clipboard.writeText(orderNumber);
      toast.success(
        t("orders.orderNumberCopied"),
        t("orders.orderNumberCopiedDetail"),
      );
    } catch {
      toast.error(t("orders.error"));
    }
  }

  const pageShell = "personal-page personal-commerce-page my-order-detail-page exits-page";

  if (!tokenReady || (online && query.isLoading)) {
    return (
      <div className={pageShell}>
        <PageHeader
          title={t("orders.orderDetailsTitle")}
          variant="compact"
          contextual
          backTo={personalPageBackNav.orders.to}
          backLabel={t("orders.backToQueue")}
          backTestId="page-header-back-order-detail"
        />
        <LoadingSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (!online) {
    return (
      <div className={pageShell} data-testid="my-order-detail-offline">
        <PageHeader
          title={t("orders.orderDetailsTitle")}
          variant="compact"
          contextual
          backTo={personalPageBackNav.orders.to}
          backLabel={t("orders.backToQueue")}
          backTestId="page-header-back-order-detail"
        />
        <EmptyState
          variant="setup"
          align="center"
          icon={<Users className="size-5" strokeWidth={1.75} />}
          title={t("offline.internetRequiredTitle")}
          detail={t("offline.internetRequiredDetail")}
        />
      </div>
    );
  }

  if (query.isError || !query.data) {
    return (
      <div className={pageShell}>
        <PageHeader
          title={t("orders.orderDetailsTitle")}
          variant="compact"
          contextual
          backTo={personalPageBackNav.orders.to}
          backLabel={t("orders.backToQueue")}
          backTestId="page-header-back-order-detail"
        />
        <ErrorState title={t("orders.notFound")} detail={t("orders.notFoundHelp")} />
      </div>
    );
  }

  const order = query.data;
  const storeTitle =
    storeNameByOrgId.get(order.sellerOrganizationId) ?? order.branchNameSnapshot;
  const branchLabel = order.branchNameSnapshot.trim();
  const showBranch =
    Boolean(branchLabel)
    && branchLabel.localeCompare(storeTitle, undefined, { sensitivity: "accent" }) !== 0;
  const canCancel =
    !order.pendingScheduleProposal
    && (order.status.localeCompare("Submitted", undefined, { sensitivity: "accent" }) === 0
      || (order.status.localeCompare("Accepted", undefined, { sensitivity: "accent" }) === 0
        && order.fulfillmentStatus.localeCompare("Pending", undefined, {
          sensitivity: "accent",
        }) === 0));
  const isDeliveryOrder = isDeliveryFulfillment(order.fulfillmentType);
  const eventTimeZone =
    order.preferredFulfillmentTimeZoneId
    ?? order.confirmedFulfillmentTimeZoneId
    ?? order.effectiveFulfillmentTimeZoneId
    ?? undefined;
  const requestedLocal =
    order.requestedPickupLocal ?? order.requestedDeliveryLocal ?? order.effectiveFulfillmentLocal;
  const preferredValue =
    formatPreferredFulfillmentLabel({
      date: order.preferredFulfillmentDate,
      period: order.preferredFulfillmentPeriod,
      timeZoneId: order.preferredFulfillmentTimeZoneId,
    })
    ?? (!order.preferredFulfillmentPeriod
      ? order.requestedPickupLocal ?? order.requestedDeliveryLocal ?? null
      : null);
  const preferredLabel = isDeliveryOrder
    ? t("orders.preferredDeliverySummary")
    : t("orders.preferredPickupSummary");
  const readyAtLabel = order.readyAtUtc
    ? formatOrderEventDateTime(order.readyAtUtc, eventTimeZone)
    : null;
  const completedAtIso = isDeliveryOrder ? order.deliveredAtUtc : order.collectedAtUtc;
  const completedAtLabel = completedAtIso
    ? formatOrderEventDateTime(completedAtIso, eventTimeZone)
    : null;
  const completedLabel = isDeliveryOrder
    ? t("orders.fulfillmentDeliveredLabel")
    : t("orders.fulfillmentPickedUpLabel");
  const guidance = t(resolveBuyerOrderGuidanceKey(order));
  const productCount = order.lines.length;
  const productCountLabel = `${productCount} ${
    productCount === 1 ? t("orders.productSingular") : t("orders.productPlural")
  }`;
  const showDeliveryFee = isDeliveryOrder || order.deliveryFee > 0;

  const moreActions = [
    {
      id: "copy",
      title: t("orders.copyOrderNumber"),
      Icon: Copy,
      tone: "blue" as const,
      onSelect: () => {
        void copyOrderNumber(order.orderNumber);
      },
      testId: "order-more-copy",
    },
    ...(canCancel
      ? [
          {
            id: "cancel",
            title: t("orders.cancelOrder"),
            Icon: Ban,
            tone: "danger" as const,
            destructive: true,
            separatorBefore: true,
            onSelect: () => setCancelOpen(true),
            testId: "order-more-cancel",
          },
        ]
      : []),
  ];

  return (
    <div className={pageShell} data-testid="my-order-detail-page">
      <PageHeader
        title={t("orders.orderDetailsTitle")}
        variant="compact"
        contextual
        backTo={personalPageBackNav.orders.to}
        backLabel={t("orders.backToQueue")}
        backTestId="page-header-back-order-detail"
        actions={
          <ExitsRecordMoreActions
            title={t("orders.orderOptions")}
            subtitle={`#${order.orderNumber}`}
            actions={moreActions}
            data-testid="order-detail-more"
          />
        }
      />

      <PersonalTopBarExtension data-testid="order-detail-store-summary-extension">
        <MerchantShopStoreSummary
          storeName={storeTitle}
          branchName={showBranch ? branchLabel : null}
          itemCountLabel={productCountLabel}
          data-testid="order-detail-store-summary"
        />
      </PersonalTopBarExtension>

      {actionError ? <ErrorState title={t("orders.error")} detail={actionError} /> : null}

      {order.hasLineAdjustments ? (
        <section
          className="my-order-detail-page__section"
          data-testid="order-updated-notice"
        >
          <h2 className="my-order-detail-page__section-title">{t("orders.orderUpdated")}</h2>
          <ul className="m-0 list-none space-y-1 p-0 text-sm">
            {order.lines
              .filter((line) => (line.originalQuantity ?? 0) > line.quantity)
              .map((line) => (
                <li key={line.lineId}>
                  {line.isCancelled
                    ? t("orders.lineCancelledSummary")
                        .replace("{name}", line.nameSnapshot)
                        .replace("{reason}", line.adjustmentReason ?? "")
                    : t("orders.lineAdjustedSummary")
                        .replace("{name}", line.nameSnapshot)
                        .replace("{from}", `${line.originalQuantity} ${line.unitSnapshot}`)
                        .replace("{to}", `${line.quantity} ${line.unitSnapshot}`)
                        .replace(
                          "{reason}",
                          (line.adjustmentReason ?? "")
                            .replace(/([A-Z])/g, " $1")
                            .trim()
                            .toLowerCase(),
                        )}
                </li>
              ))}
          </ul>
          {order.originalTotal > order.total ? (
            <p className="m-0 text-sm" data-testid="order-updated-total">
              {t("orders.newTotal")}: <MoneyDisplay amount={order.total} />
              <span className="text-muted-foreground">
                {" "}
                ({t("orders.originalAmount")}: <MoneyDisplay amount={order.originalTotal} />)
              </span>
            </p>
          ) : null}
        </section>
      ) : null}

      <section className="my-order-detail-page__section" data-testid="order-status-section">
        <ExitsOrderProgress
          order={order}
          orderNumber={order.orderNumber}
          onCopyOrderNumber={() => {
            void copyOrderNumber(order.orderNumber);
          }}
          guidance={guidance}
        />
      </section>

      <section
        className="my-order-detail-page__section"
        data-testid="order-fulfillment-section"
      >
        <h2 className="my-order-detail-page__section-title exits-card-title">
          <ExitsCardTitleIcon
            icon={Package}
            tone={CARD_TITLE_ICON_SECTION_TONE.fulfillment}
            data-testid="order-fulfillment-icon"
          />
          <span>{t("orders.fulfillmentAndScheduleSection")}</span>
        </h2>
        <dl className="my-order-detail-page__kv">
          <dt>{t("orders.fulfillmentType")}</dt>
          <dd data-testid="order-fulfillment-type">{fulfillmentLabel(order.fulfillmentType, t)}</dd>
        </dl>
        {preferredValue ? (
          <dl className="my-order-detail-page__kv" data-testid="order-preferred-fulfillment">
            <dt>{preferredLabel}</dt>
            <dd>{preferredValue}</dd>
          </dl>
        ) : null}
        {readyAtLabel ? (
          <dl className="my-order-detail-page__kv" data-testid="order-ready-at">
            <dt>{t("orders.readyForPickup")}</dt>
            <dd>{readyAtLabel}</dd>
          </dl>
        ) : null}
        {completedAtLabel ? (
          <dl className="my-order-detail-page__kv" data-testid="order-completed-at">
            <dt>{completedLabel}</dt>
            <dd>{completedAtLabel}</dd>
          </dl>
        ) : null}

        {order.pendingScheduleProposal ? (
          <div className="my-order-detail-page__stack" data-testid="schedule-proposal-panel">
            <p className="my-order-detail-page__muted flex items-center gap-2">
              <Clock3 className="size-4 shrink-0" aria-hidden />
              {t("orders.sellerProposedSchedule")}
            </p>
            {requestedLocal ? (
              <dl className="my-order-detail-page__kv" data-testid="proposal-requested">
                <dt>{t("orders.requestedScheduleLabel")}</dt>
                <dd>{requestedLocal}</dd>
              </dl>
            ) : null}
            <dl className="my-order-detail-page__kv" data-testid="proposal-proposed">
              <dt>{t("orders.proposedScheduleLabel")}</dt>
              <dd>{order.pendingScheduleProposal.local}</dd>
            </dl>
            {order.pendingScheduleProposal.note ? (
              <p className="my-order-detail-page__muted" data-testid="proposal-note">
                {order.pendingScheduleProposal.note}
              </p>
            ) : null}
            <div className="my-order-detail-page__actions">
              <Button
                type="button"
                variant="default"
                tone="primary"
                data-testid="accept-schedule-proposal"
                disabled={busy}
                onClick={() => void acceptScheduleProposal()}
              >
                {t("orders.acceptNewSchedule")}
              </Button>
              <Button
                type="button"
                variant="outline"
                data-testid="decline-schedule-proposal"
                disabled={busy}
                onClick={() => void declineScheduleProposal()}
              >
                {t("orders.declineNewSchedule")}
              </Button>
            </div>
          </div>
        ) : null}

        {order.delivery ? (
          <div className="my-order-detail-page__stack" data-testid="order-delivery">
            <p className="my-order-detail-page__muted flex items-center gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden />
              {t("orders.deliveryAddress")}
            </p>
            <p className="m-0 font-semibold">{order.delivery.recipientName}</p>
            <p className="m-0 text-sm">{order.delivery.addressLine1}</p>
            {order.delivery.addressLine2 ? (
              <p className="m-0 text-sm">{order.delivery.addressLine2}</p>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="my-order-detail-page__section" data-testid="order-payment-section">
        <h2 className="my-order-detail-page__section-title exits-card-title">
          <ExitsCardTitleIcon
            icon={Wallet}
            tone={CARD_TITLE_ICON_SECTION_TONE.payment}
            data-testid="order-payment-icon"
          />
          <span>{t("orders.paymentSection")}</span>
        </h2>
        <dl className="my-order-detail-page__kv">
          <dt>{t("orders.paymentMethod")}</dt>
          <dd data-testid="order-payment-method">
            {paymentMethodLabel(order.paymentMethod, t)}
          </dd>
          <dt>{t("orders.paymentStatus")}</dt>
          <dd data-testid="order-payment-status">
            {paymentStatusLabel(order.paymentStatus, t, order.paymentMethod)}
          </dd>
        </dl>
        {order.paymentReference ? (
          <div
            className="my-order-detail-page__reference-row"
            data-testid="order-payment-reference"
          >
            <dl className="my-order-detail-page__kv">
              <dt>{t("orders.paymentRefShort")}</dt>
              <dd>{order.paymentReference}</dd>
            </dl>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              shape="pill"
              aria-label={t("orders.copyPaymentReference")}
              data-testid="copy-payment-reference"
              onClick={() => {
                void (async () => {
                  try {
                    await navigator.clipboard.writeText(order.paymentReference!);
                    toast.success(
                      t("orders.paymentReferenceCopied"),
                      t("orders.paymentReferenceCopiedDetail"),
                    );
                  } catch {
                    toast.error(t("orders.error"));
                  }
                })();
              }}
            >
              <Copy className="size-4" strokeWidth={2.25} aria-hidden />
            </Button>
          </div>
        ) : null}
      </section>

      <section className="my-order-detail-page__section" data-testid="order-lines">
        <ExitsCompactOrderSummary
          title={t("orders.orderSummary")}
          productCountLabel={productCountLabel}
          lines={order.lines.map((line) => ({
            id: line.lineId,
            quantity: line.quantity,
            name: line.nameSnapshot,
            unit: line.unitSnapshot || null,
            amount: line.lineTotal,
            cancelled: line.isCancelled,
            meta:
              (line.originalQuantity ?? 0) > line.quantity
                ? line.isCancelled
                  ? t("orders.itemCancelled")
                  : t("orders.originalQtySecondary")
                      .replace("{qty}", String(line.originalQuantity))
                      .replace("{unit}", line.unitSnapshot)
                : undefined,
          }))}
          subtotalLabel={t("orders.subtotal")}
          subtotal={order.merchandiseSubtotal}
          deliveryFeeLabel={t("orders.deliveryFeeLabel")}
          deliveryFee={showDeliveryFee ? order.deliveryFee : null}
          totalLabel={t("orders.total")}
          total={order.total}
          showTotal
          data-testid="order-compact-summary"
        />
      </section>

      <p className="my-order-detail-page__muted">{t("orders.noLiveTracking")}</p>

      <ExitsConfirmDialog
        open={cancelOpen}
        onOpenChange={(next) => {
          if (!busy) setCancelOpen(next);
        }}
        variant="danger"
        icon={Ban}
        title={t("orders.cancelOrderConfirmTitle")}
        description={t("orders.cancelOrderConfirmDetail")}
        confirmLabel={t("orders.cancelOrderConfirmAction")}
        cancelLabel={t("people.add.cancel")}
        pending={busy}
        onConfirm={() => void cancelOrder()}
        data-testid="cancel-order-confirm"
      />
    </div>
  );
}

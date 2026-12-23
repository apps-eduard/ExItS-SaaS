import {
  canApplyCommercialDiscount,
  canCreateCredit,
  canCreateCustomer,
  canCreateSale,
  canOverrideSalePrice,
} from "@/access/pos-capabilities";
import { searchCheckoutCustomers } from "@/api/pos/pos-customers-client";
import { getCustomerCreditPolicy } from "@/api/pos/pos-credit-policy-client";
import { getBusinessCustomerCreditPolicy } from "@/api/pos/pos-business-credit-policy-client";
import {
  computeCreditPolicyDueDate,
  creditPolicyCheckoutBlockMessageKey,
  creditPolicyStatusTone,
  resolveUtangCreditPolicyBlock,
} from "@/features/customers/credit-policy";
import {
  checkoutCreditStatusLabelKey,
  formatCreditDueDateLabel,
  isPendingRelationshipCustomer,
  resolveUtangDirectorySelectBlock,
  utangDirectorySelectToastMessage,
} from "@/features/checkout/checkout-utang-credit";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Banknote, Check, Percent, Plus, UserRound, UserRoundX, WalletCards } from "lucide-react";
import {
  listCheckoutPaymentMethods,
  listPaymentMethods,
} from "@/api/pos/pos-payment-methods-client";
import {
  checkoutSaleWithOutcome,
  GCASH_REFERENCE_MAX_LENGTH,
  getSale,
  normalizeCheckoutPaymentReference,
  quoteSale,
  type CheckoutSaleRequest,
  type CheckoutSaleSubmissionResult,
  type CommercialDiscountIntentRequest,
  type PosSaleDto,
  type PosSaleQuoteDto,
  type SalePriceOverrideIntentRequest,
} from "@/api/pos/pos-sales-client";
import { getPosAccessToken } from "@/api/platform/pos-access-token";
import { PosApiError, PosPreDispatchAbortError } from "@/api/pos/pos-http";
import { isOpenCashierShift } from "@/api/pos/pos-shifts-client";
import {
  DEFAULT_CHECKOUT_METHOD_CODES,
  filterCheckoutUiChoices,
  isDebtCreatingPaymentChoice,
  isManualReferencePaymentChoice,
  toApiPaymentMethod,
} from "@/features/checkout/checkout-payment-method-options";
import type { CheckoutCustomerOption } from "@/features/checkout/checkout-customer-option";
import {
  isCheckoutBusiness,
  mapCheckoutSearchItemToOption,
} from "@/features/checkout/checkout-customer-option";
import type { KindFilter } from "@/features/customers/customers-kind";
import { roundMoney } from "@/cart/sell-cart-helpers";
import {
  lineAmount,
  useSessionCart,
  type SessionCartIdentity,
} from "@/cart/SessionCartProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OnlineRequiredCard } from "@/components/exits/OnlineRequiredCard";
import { OnlineRequiredPageState } from "@/components/exits/OnlineRequiredBoot";
import { PageHeader } from "@/components/exits/PageHeader";
import { MoneyDisplay } from "@/components/exits/MoneyQuantity";
import { StatusChip } from "@/components/exits/StatusChip";
import { useToast } from "@/components/exits/ToastProvider";
import {
  bindPendingQuotationCartInstance,
  clearPendingQuotationConvert,
  readPendingQuotationConvert,
} from "@/api/pos/pos-quotations-client";
import { describeCheckoutSaleError } from "@/features/checkout/checkout-sale-errors";
import { invalidatePosStockQueries } from "@/features/catalog/invalidate-pos-stock-queries";
import { useBusinessDocumentIdentity } from "@/features/documents/use-business-document-identity";
import { readOrganizationDocumentSettings } from "@/features/documents/document-settings";
import { formatPeso } from "@/lib/format-money";
import { CheckoutCollapsibleSection } from "@/features/checkout/CheckoutCollapsibleSection";
import {
  CheckoutCustomerDirectory,
  CheckoutCustomerSelectedCard,
} from "@/features/checkout/CheckoutCustomerDirectory";
import { CheckoutPersonalCustomerPicker } from "@/features/checkout/CheckoutPersonalCustomerPicker";
import { checkoutCustomerTitle } from "@/features/customers/format-pos-customer-label";
import { useOrganizationCustomerLinkOverlay } from "@/features/customers/use-organization-customer-link-overlay";
import {
  CHECKOUT_PAYMENT_ICONS,
  CheckoutPaymentMethodCards,
  type CheckoutUiPaymentChoice,
} from "@/features/checkout/CheckoutPaymentMethodCards";
import {
  mapCartLinesToCheckoutRequest,
  mapCartLinesToOfflineCheckoutRequest,
} from "@/features/checkout/map-cart-to-checkout";
import { mapCartPriceOverridesToRequest } from "@/features/checkout/map-cart-price-overrides";
import { useSellOfflineReadiness } from "@/features/sell/use-sell-offline-readiness";
import { useShiftContext } from "@/features/shifts/ShiftContextProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { OfflineCashSaleRejectedError } from "@/offline/cash-sale-offline";
import { useOfflineSync } from "@/offline/OfflineSyncProvider";
import { ONLINE_REQUIRED_CODES } from "@/offline/online-required";
import {
  loadUsablePriceAuthorities,
  type PriceAuthorityLookup,
} from "@/offline/price-authority-cache";
import { organizationWebAllowsOfflineQueueing } from "@/runtime/organization-web-runtime-policy";
import { createSecureMutationId } from "@/lib/secure-mutation-id";
import { useWorkspace } from "@/workspace/WorkspaceProvider";
import { useSession } from "@/session/SessionProvider";
import { getActiveSessionEpoch } from "@/session/session-expiry";
import { beginCheckoutSubmission } from "@/pwa/apply-pwa-update";
import {
  checkoutAttemptScopeKey,
  type CheckoutAttemptScope,
  type CheckoutScopeOverflowRecord,
} from "@/features/checkout/checkout-recovery-journal";
import { saleMatchesCartLines } from "@/features/checkout/checkout-completion";
import { computeCheckoutTransactionFingerprint } from "@/features/checkout/checkout-transaction-identity";
import { requestPersistentStorageIfJustified } from "@/storage/pos-storage-health";
import {
  classifyCheckoutFailure,
  lookupCheckoutSale,
  prepareCheckoutSubmission,
} from "@/features/checkout/checkout-reconciliation";
import {
  useCheckoutRecovery,
  viewForOutcome,
  type CheckoutRecoveryView,
  type CheckoutSettlementOptions,
} from "@/features/checkout/use-checkout-recovery";
import { CheckoutRecoveryNotice } from "@/features/checkout/CheckoutRecoveryNotice";

function isTerminalQuotationConversionError(error: unknown): boolean {
  if (!(error instanceof PosApiError)) {
    return false;
  }
  const code = error.problem.errorCode ?? "";
  if (code.startsWith("pos.quotation.")) {
    return true;
  }
  if (![400, 404, 409, 422].includes(error.status)) {
    return false;
  }
  const combined = `${error.problem.title ?? ""} ${error.problem.detail ?? ""} ${error.message}`;
  return /only sent or accepted quotations|quotation.*(not found|not convertible|already converted|cancelled|expired|customer)/i.test(
    combined,
  );
}

type DiscountScope = CommercialDiscountIntentRequest["scope"];
type DiscountMethod = CommercialDiscountIntentRequest["method"];
type UiPaymentChoice = CheckoutUiPaymentChoice;

type AppliedDiscount = CommercialDiscountIntentRequest & { localId: string };

class PreDispatchShiftClosedError extends Error {
  constructor() {
    super("Checkout aborted before dispatch because no open shift matched the bound checkout.");
    this.name = "PreDispatchShiftClosedError";
  }
}

class PreDispatchShiftVerificationError extends Error {
  constructor(readonly causeError: unknown) {
    super("Checkout aborted before dispatch because shift verification failed.");
    this.name = "PreDispatchShiftVerificationError";
  }
}

function allocateSecureId(): string | null {
  const generated = createSecureMutationId();
  return generated.ok ? generated.id : null;
}

function parseCashTender(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

function parseDiscountValue(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  return value;
}

/** Checkout page — Cash / manual methods / Utang. File kept as CheckoutCashPage for route stability. */
export function CheckoutCashPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { boundWorkspace, sessionGrant, deviceEnforcementEnabled } = useWorkspace();
  const { identity: sellerDocumentIdentityPreview, isLoading: sellerIdentityLoading } =
    useBusinessDocumentIdentity(boundWorkspace?.organizationId);
  const cart = useSessionCart();
  const { readiness, currentShift, refresh, verifyActiveShift } = useShiftContext();
  const sellReadiness = useSellOfflineReadiness();
  const { refreshCounts } = useOfflineSync();
  const online = sellReadiness.online;
  const customerLinkOverlay = useOrganizationCustomerLinkOverlay(boundWorkspace?.organizationId);

  const [paymentChoice, setPaymentChoice] = useState<UiPaymentChoice>("Cash");
  const [paymentMethodOpen, setPaymentMethodOpen] = useState(false);
  const [cashReceived, setCashReceived] = useState("");
  const [gcashReference, setGcashReference] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerKindFilter, setCustomerKindFilter] = useState<KindFilter>("all");
  const [customers, setCustomers] = useState<CheckoutCustomerOption[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState(false);
  const [customersReloadToken, setCustomersReloadToken] = useState(0);
  const [selectedCustomer, setSelectedCustomer] = useState<CheckoutCustomerOption | null>(null);
  const [pendingQuotationId, setPendingQuotationId] = useState<string | null>(null);
  const pendingQuotationIdRef = useRef<string | null>(null);
  const [customerPanelOpen, setCustomerPanelOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [appliedDiscounts, setAppliedDiscounts] = useState<AppliedDiscount[]>([]);
  const [discountsDroppedOffline, setDiscountsDroppedOffline] = useState(false);
  const [discountFormOpen, setDiscountFormOpen] = useState(false);
  const [discountScope, setDiscountScope] = useState<DiscountScope>("Sale");
  const [discountMethod, setDiscountMethod] = useState<DiscountMethod>("Percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [discountReason, setDiscountReason] = useState("");
  const [discountLineNumber, setDiscountLineNumber] = useState(1);
  const [discountFormError, setDiscountFormError] = useState<string | null>(null);
  const [priceAuthorities, setPriceAuthorities] = useState<PriceAuthorityLookup | null>(null);
  const [quote, setQuote] = useState<PosSaleQuoteDto | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const attemptSaleIdRef = useRef<string | null>(null);
  const submittingRef = useRef(false);
  const completedRef = useRef(false);
  /** False once this checkout has unmounted; a late response must not act on the screen. */
  const mountedRef = useRef(false);
  const lastSeededTotalRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const tenderEditedRef = useRef(false);

  const disarmPendingQuotation = useCallback(() => {
    pendingQuotationIdRef.current = null;
    setPendingQuotationId(null);
    clearPendingQuotationConvert();
  }, []);

  const clearSelectedCustomer = useCallback(() => {
    setSelectedCustomer(null);
    disarmPendingQuotation();
  }, [disarmPendingQuotation]);

  const selectCheckoutCustomer = useCallback(
    (customer: CheckoutCustomerOption) => {
      if (pendingQuotationIdRef.current) {
        const currentPending = readPendingQuotationConvert();
        if (
          isCheckoutBusiness(customer) ||
          !currentPending ||
          customer.customerId !== currentPending.customerId
        ) {
          disarmPendingQuotation();
        }
      }
      setSelectedCustomer(customer);
    },
    [disarmPendingQuotation],
  );

  const workspaceScope = useMemo(() => {
    if (!boundWorkspace?.branchId) {
      return null;
    }
    return {
      organizationId: boundWorkspace.organizationId,
      branchId: boundWorkspace.branchId,
    };
  }, [boundWorkspace]);

  const { session, status: sessionStatus, sessionEpoch } = useSession();
  const sessionUserId = session?.userId ?? null;
  const recoveryScope = useMemo<CheckoutAttemptScope | null>(() => {
    if (!sessionUserId || !workspaceScope) {
      return null;
    }
    return {
      userId: sessionUserId,
      organizationId: workspaceScope.organizationId,
      branchId: workspaceScope.branchId,
    };
  }, [sessionUserId, workspaceScope]);

  const activeCheckoutContextKey = recoveryScope
    ? `${sessionEpoch}|${recoveryScope.userId}|${recoveryScope.organizationId}|${recoveryScope.branchId}`
    : null;
  const authorizedOverflowCartRef = useRef<{
    scopeKey: string;
    instanceId: string;
    revision: number;
  } | null>(null);
  const isOverflowAuthorizedForCart = useCallback(
    (scopeKey: string | null, id: SessionCartIdentity): boolean => {
      const auth = authorizedOverflowCartRef.current;
      return (
        scopeKey !== null &&
        auth !== null &&
        auth.scopeKey === scopeKey &&
        auth.instanceId === id.instanceId &&
        auth.revision === id.revision
      );
    },
    [],
  );
  const prevCheckoutContextKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const prevKey = prevCheckoutContextKeyRef.current;
    prevCheckoutContextKeyRef.current = activeCheckoutContextKey;
    if (prevKey !== null && prevKey !== activeCheckoutContextKey) {
      authorizedOverflowCartRef.current = null;
      setSelectedCustomer(null);
      setCustomerSearch("");
      setCustomerPanelOpen(false);
      setAppliedDiscounts([]);
      setGcashReference("");
      setCashReceived("");
      setSubmitError(null);
      setQuote(null);
      setQuoteError(null);
      pendingQuotationIdRef.current = null;
      setPendingQuotationId(null);
      attemptSaleIdRef.current = null;
      clearPendingQuotationConvert();
    }
  }, [activeCheckoutContextKey]);

  const cartInstanceId = cart.identity().instanceId;
  useEffect(() => {
    if (!recoveryScope) {
      if (sessionStatus === "unauthenticated" || sessionStatus === "expired") {
        disarmPendingQuotation();
      }
      return;
    }
    if (cart.lineCount === 0) {
      if (pendingQuotationIdRef.current !== null) {
        disarmPendingQuotation();
      } else {
        // Also purge any foreign-scope conversion state on entry.
        readPendingQuotationConvert(recoveryScope);
      }
      return;
    }
    const pending = readPendingQuotationConvert(recoveryScope, cartInstanceId);
    if (!pending) {
      if (pendingQuotationIdRef.current !== null) {
        pendingQuotationIdRef.current = null;
        setPendingQuotationId(null);
      }
      return;
    }
    bindPendingQuotationCartInstance(recoveryScope, pending.quotationId, cartInstanceId);
    pendingQuotationIdRef.current = pending.quotationId;
    setPendingQuotationId(pending.quotationId);
    const initialDisplayName = pending.customerDisplayName?.trim() || t("checkout.customerSection");
    setSelectedCustomer((current) => {
      if (
        current &&
        current.kind === "Customer" &&
        !isCheckoutBusiness(current) &&
        current.customerId === pending.customerId
      ) {
        return current;
      }
      return {
        kind: "Customer",
        customerId: pending.customerId,
        displayName: initialDisplayName,
        status: "Active",
      };
    });
    if (!pending.customerDisplayName && online && workspaceScope) {
      const controller = new AbortController();
      void searchCheckoutCustomers(workspaceScope, { pageSize: 50 }, controller.signal)
        .then((res) => {
          if (controller.signal.aborted) {
            return;
          }
          const matched = res.items.find(
            (item) => item.kind === "Customer" && item.customerId === pending.customerId,
          );
          if (matched) {
            setSelectedCustomer((current) =>
              current &&
              current.kind === "Customer" &&
              !isCheckoutBusiness(current) &&
              current.customerId === pending.customerId
                ? mapCheckoutSearchItemToOption(matched)
                : current,
            );
          }
        })
        .catch(() => undefined);
      return () => controller.abort();
    }
  }, [cart.lineCount, cartInstanceId, disarmPendingQuotation, online, recoveryScope, sessionStatus, t, workspaceScope]);
  const lookupSale = useCallback(
    (saleId: string): Promise<PosSaleDto> =>
      workspaceScope
        ? getSale(workspaceScope, saleId)
        : Promise.reject(new Error("Workspace is not bound.")),
    [workspaceScope],
  );
  const recovery = useCheckoutRecovery({
    scope: recoveryScope,
    sessionKey: sessionEpoch,
    online,
    lookup: workspaceScope ? lookupSale : null,
    settlement: {
      pendingSaleId: () => cart.unresolvedSaleId(),
      recorded: (saleId, sale, scope, options) => settleRecordedSale(saleId, sale, scope, options),
      notRecorded: (saleId, scope) =>
        cart.noteSaleNotRecorded(saleId, checkoutAttemptScopeKey(scope)),
      overflow: (scopeOverflow: CheckoutScopeOverflowRecord, scope: CheckoutAttemptScope) => {
        const originKey = checkoutAttemptScopeKey(scope);
        const liveId = cart.identity();
        if (liveId.scopeKey !== originKey) {
          return false;
        }
        if (cart.currentLines().length === 0 || isOverflowAuthorizedForCart(originKey, liveId)) {
          return false;
        }
        if (mountedRef.current) {
          recovery.setView({
            status: "overflow",
            saleId: scopeOverflow.lastEvictedSaleId,
            evictedCount: scopeOverflow.evictedCount,
            confirmation: "required",
          });
          setSubmitError(null);
        }
        return true;
      },
    },
  });
  /** A recorded sale that may be this cart's purchase: the cart is held until the cashier decides. */
  const heldSale = cart.saleNeedingConfirmation();
  const recoveryView: CheckoutRecoveryView =
    heldSale && (recovery.view.status === "none" || recovery.view.status === "recorded")
      ? { status: "recorded", saleId: heldSale.saleId, sale: heldSale.sale, confirmation: "required" }
      : recovery.view;

  useEffect(() => {
    // Once the outcome is known, earlier "could not be confirmed" messages are obsolete.
    if (
      recovery.view.status !== "none" &&
      recovery.view.status !== "recorded" &&
      recovery.view.status !== "overflow"
    ) {
      return;
    }
    const obsolete = new Set([
      t("checkout.transactionStatusUnknown"),
      t("checkout.confirmingTransaction"),
      t("checkout.recovery.busy"),
      t("checkout.recovery.resolvedElsewhere"),
      t("checkout.recovery.recordedEarlier"),
    ]);
    setSubmitError((current) => (current !== null && obsolete.has(current) ? null : current));
  }, [recovery.view, t]);

  const allowSale = canCreateSale(sessionGrant);
  const allowDiscount = canApplyCommercialDiscount(sessionGrant);
  const allowOverride = canOverrideSalePrice(sessionGrant);
  const allowCreateCredit = canCreateCredit(sessionGrant);
  const allowCreateCustomer = canCreateCustomer(sessionGrant);
  /** Cashier checkout uses CreateSale + checkout-search — not ViewCustomersAndHistory. */
  const allowCheckoutCustomerSearch = allowSale;
  const moneyReady = sellReadiness.moneyPostReady === true;
  const deviceReady = sellReadiness.deviceReady;
  const shiftGateReady = sellReadiness.shiftGateReady;
  const shiftId = sellReadiness.shiftId;
  const apiPaymentMethod = toApiPaymentMethod(paymentChoice);

  const liveCheckoutBindingRef = useRef({
    sessionStatus,
    sessionEpoch,
    userId: sessionUserId,
    organizationId: workspaceScope?.organizationId ?? null,
    branchId: workspaceScope?.branchId ?? null,
    shiftGateReady,
    shiftId: shiftId ?? null,
  });
  liveCheckoutBindingRef.current = {
    sessionStatus,
    sessionEpoch,
    userId: sessionUserId,
    organizationId: workspaceScope?.organizationId ?? null,
    branchId: workspaceScope?.branchId ?? null,
    shiftGateReady,
    shiftId: shiftId ?? null,
  };

  const discountIntents = useMemo(
    () =>
      appliedDiscounts.map((item) => {
        const intent: CommercialDiscountIntentRequest = {
          scope: item.scope,
          method: item.method,
          value: item.value,
          reason: item.reason,
        };
        if (item.productId) {
          intent.productId = item.productId;
        }
        if (item.lineNumber !== undefined) {
          intent.lineNumber = item.lineNumber;
        }
        return intent;
      }),
    [appliedDiscounts],
  );
  const discountSignature = useMemo(() => JSON.stringify(discountIntents), [discountIntents]);
  const priceOverrideIntents = useMemo(
    () => (allowOverride ? mapCartPriceOverridesToRequest(cart.lines) : []),
    [allowOverride, cart.lines],
  );
  const priceOverrideSignature = useMemo(
    () => JSON.stringify(priceOverrideIntents),
    [priceOverrideIntents],
  );
  const cartSignature = useMemo(
    () =>
      JSON.stringify(
        cart.lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
          productUnitId: line.productUnitId,
          priceOverride: line.priceOverride ?? null,
        })),
      ),
    [cart.lines],
  );

  const prevLinesEmptyRef = useRef(cart.lines.length === 0);
  useEffect(() => {
    const wasEmpty = prevLinesEmptyRef.current;
    prevLinesEmptyRef.current = cart.lines.length === 0;
    if (!recoveryScope || cart.lines.length === 0) {
      return;
    }
    const scopeKeyNow = checkoutAttemptScopeKey(recoveryScope);
    const overflowAuthInvalidated =
      authorizedOverflowCartRef.current !== null &&
      !isOverflowAuthorizedForCart(scopeKeyNow, cart.identity());
    if (overflowAuthInvalidated) {
      authorizedOverflowCartRef.current = null;
    }
    if (
      recovery.view.status === "recorded" &&
      recovery.view.confirmation !== "required" &&
      cart.saleLink(recovery.view.saleId)?.status !== "acknowledged" &&
      saleMatchesCartLines(recovery.view.sale, cart.lines)
    ) {
      cart.flagRecordedSale(recovery.view.sale, scopeKeyNow);
      recovery.setView({ ...recovery.view, confirmation: "required" });
      return;
    }
    if (
      (wasEmpty || overflowAuthInvalidated) &&
      (recovery.view.status === "none" ||
        (recovery.view.status === "recorded" && recovery.view.confirmation !== "required"))
    ) {
      void recovery.checkNow();
    }
  }, [cart, cartSignature, isOverflowAuthorizedForCart, recovery, recoveryScope]);

  /** Offline keeps Cash only: no provider reference, no live credit decision, no server money math. */
  const offlineDiscountBlocked = !online && discountIntents.length > 0;
  const offlineOverrideBlocked = !online && priceOverrideIntents.length > 0;
  const offlineBlocked = offlineDiscountBlocked || offlineOverrideBlocked;
  const showDiscountPanel = allowDiscount && online;
  const offlineContext = sellReadiness.offlineContext;
  const offlineDb = offlineContext?.db ?? null;

  const checkoutMethodsQuery = useQuery({
    queryKey: [
      "pos-checkout-payment-methods",
      boundWorkspace?.organizationId,
      boundWorkspace?.branchId,
    ],
    enabled: online && !!boundWorkspace,
    queryFn: ({ signal }) =>
      listCheckoutPaymentMethods(boundWorkspace!, signal),
    staleTime: 60_000,
  });

  const paymentSettingsQuery = useQuery({
    queryKey: ["pos-payment-method-settings", boundWorkspace?.organizationId],
    enabled: online && !!boundWorkspace,
    queryFn: ({ signal }) => listPaymentMethods(boundWorkspace!, signal),
    staleTime: 60_000,
  });

  const entitledUiChoices = useMemo(() => {
    if (!online) {
      return ["Cash"] as UiPaymentChoice[];
    }
    const codes = checkoutMethodsQuery.data ?? [...DEFAULT_CHECKOUT_METHOD_CODES];
    return filterCheckoutUiChoices(codes);
  }, [checkoutMethodsQuery.data, online]);

  const requireReferenceByChoice = useMemo(() => {
    const map = new Map<UiPaymentChoice, boolean>();
    map.set("GCash", true);
    map.set("BankTransfer", true);
    map.set("Check", true);
    map.set("ManualMaya", false);
    for (const row of paymentSettingsQuery.data ?? []) {
      const ui =
        row.methodCode === "ManualGCash"
          ? "GCash"
          : row.methodCode === "BankTransfer" ||
              row.methodCode === "Check" ||
              row.methodCode === "ManualMaya"
            ? (row.methodCode as UiPaymentChoice)
            : null;
      if (ui) {
        map.set(ui, row.requireReference);
      }
    }
    return map;
  }, [paymentSettingsQuery.data]);

  useEffect(() => {
    if (!entitledUiChoices.includes(paymentChoice)) {
      setPaymentChoice(entitledUiChoices[0] ?? "Cash");
    }
  }, [entitledUiChoices, paymentChoice]);

  /**
   * Offline price leases (RMAP-21 Review Repair 01). While offline the cart is priced by leases the
   * server signed before the network dropped, so the amount the customer pays is the amount the
   * server will record — reconnecting cannot reprice a sale that has already been paid for.
   */
  useEffect(() => {
    if (online || !offlineDb) {
      setPriceAuthorities(null);
      return;
    }
    let cancelled = false;
    void loadUsablePriceAuthorities(offlineDb)
      .then((loaded) => {
        if (!cancelled) {
          setPriceAuthorities(loaded);
        }
      })
      .catch(() => {
        // An unreadable lease cache must block the sale, not price it from the device.
        if (!cancelled) {
          setPriceAuthorities(new Map());
        }
      });
    return () => {
      cancelled = true;
    };
  }, [offlineDb, online]);

  const offlineMapping = useMemo(() => {
    if (online || !priceAuthorities) {
      return null;
    }
    return mapCartLinesToOfflineCheckoutRequest(cart.lines, priceAuthorities);
  }, [cart.lines, online, priceAuthorities]);

  const offlinePricesLoading = !online && priceAuthorities === null;
  const offlinePriceGateBlocked = offlineMapping !== null && !offlineMapping.ok;
  const offlineLeaseTotal = offlineMapping?.ok === true ? offlineMapping.total : null;

  const amountToPay = quote?.total ?? offlineLeaseTotal ?? cart.subtotal;
  const totalAmount = quote?.grossSubtotal ?? offlineLeaseTotal ?? cart.subtotal;
  const discountTotal = quote?.discountTotal ?? 0;
  const zeroTotal = amountToPay <= 1e-9;
  const parsedTender = zeroTotal ? 0 : parseCashTender(cashReceived);
  const tenderOk =
    paymentChoice !== "Cash" ||
    zeroTotal ||
    (parsedTender !== null && parsedTender + 1e-9 >= amountToPay);
  const changeAdvisory =
    paymentChoice === "Cash" && !zeroTotal && tenderOk && parsedTender !== null
      ? roundMoney(Math.max(0, parsedTender - amountToPay))
      : paymentChoice === "Cash" && zeroTotal
        ? 0
        : null;

  const gcashRefTrimmed = gcashReference.trim();
  const manualReferenceRequired =
    isManualReferencePaymentChoice(paymentChoice) &&
    (requireReferenceByChoice.get(paymentChoice) ?? paymentChoice === "GCash");
  const gcashRefOk =
    !manualReferenceRequired ||
    zeroTotal ||
    (gcashRefTrimmed.length > 0 && gcashRefTrimmed.length <= GCASH_REFERENCE_MAX_LENGTH);

  const transmittedManualPaymentReference = zeroTotal
    ? null
    : normalizeCheckoutPaymentReference(
        apiPaymentMethod,
        gcashRefTrimmed.slice(0, GCASH_REFERENCE_MAX_LENGTH),
      );

  /**
   * What the cashier agreed to for this cart apart from the cash handed over: a recorded sale is
   * this cart's only if it was sent with these terms (including any transmitted optional payment
   * reference).
   */
  const termsRef = useRef("");
  termsRef.current = JSON.stringify([
    apiPaymentMethod,
    selectedCustomer
      ? isCheckoutBusiness(selectedCustomer)
        ? `connection:${selectedCustomer.connectionId}`
        : `customer:${selectedCustomer.customerId}`
      : null,
    discountIntents,
    priceOverrideIntents,
    pendingQuotationId,
    transmittedManualPaymentReference,
  ]);

  const recordedSaleMatchesLiveTerms = (sale: PosSaleDto): boolean => {
    const liveLines = cart.currentLines();
    if (Array.isArray(sale.lines) && sale.lines.length > 0 && !saleMatchesCartLines(sale, liveLines)) {
      return false;
    }
    if (typeof sale.paymentMethod === "string" && sale.paymentMethod !== apiPaymentMethod) {
      return false;
    }
    if ("gCashReference" in sale) {
      const recordedRef =
        typeof sale.gCashReference === "string" && sale.gCashReference.trim().length > 0
          ? sale.gCashReference.trim()
          : null;
      if (recordedRef !== transmittedManualPaymentReference) {
        return false;
      }
    }
    return true;
  };

  /**
   * The one place a sale the server confirmed as recorded is finished, whichever path learned of
   * it: the direct response, the status check after a lost response, Check again, reconnecting,
   * re-entering checkout or another window. The live cart is finished only if it provably is that
   * sale (`ownsSale`) with matching recorded terms and no payload-mismatch conflict. A cart that
   * may be the same purchase (it was sent under this id, has the same items, or sits in a scope
   * whose bounded decision-hold storage overflowed) is held until the cashier confirms a separate
   * sale. Any other cart is untouched.
   *
   * `origin` is the user, organization and branch the answer was asked for. While another scope is
   * in use (another cashier signed in, another branch or organization chosen) nothing is shown,
   * changed or navigated, and the journal record is kept so the original cashier recovers it on
   * return. The record is removed only once the cart is finished or ruled out; a held cart, or no
   * cart to compare, keeps it, so the hold survives reloads and signing in again.
   */
  async function settleRecordedSale(
    saleId: string,
    sale: PosSaleDto,
    origin: CheckoutAttemptScope,
    options?: CheckoutSettlementOptions & { payloadMismatch?: boolean },
  ): Promise<"finished" | "held" | "informed" | "dismissed" | "undecided" | "elsewhere"> {
    const journal = recovery.journal;
    const originKey = checkoutAttemptScopeKey(origin);
    const inOrigin = () => cart.identity().scopeKey === originKey;
    const holdRecord = async () => {
      if (options?.passiveHoldRead) {
        return;
      }
      await journal.markAwaitingDecision(saleId, origin).catch(() => null);
    };
    if (!inOrigin()) {
      await holdRecord();
      return "elsewhere";
    }
    recovery.forget(saleId);
    await invalidatePosStockQueries(queryClient);
    if (!inOrigin()) {
      await holdRecord();
      return "elsewhere";
    }
    const removeRecord = async () => {
      await journal.complete(saleId, origin, {}).catch(() => undefined);
    };
    const onCheckout = mountedRef.current;
    const link = cart.saleLink(saleId);
    const canAutoFinish =
      !options?.payloadMismatch &&
      !options?.forceHold &&
      cart.ownsSale(saleId, onCheckout ? termsRef.current : null) &&
      (!onCheckout || recordedSaleMatchesLiveTerms(sale));
    if (canAutoFinish && cart.clearIfCurrent(cart.identity())) {
      authorizedOverflowCartRef.current = null;
      const quotationId = link?.quotationId ?? null;
      if (quotationId) {
        clearPendingQuotationConvert();
      }
      if (quotationId && pendingQuotationIdRef.current === quotationId) {
        pendingQuotationIdRef.current = null;
        setPendingQuotationId(null);
      }
      attemptSaleIdRef.current = null;
      if (onCheckout) {
        completedRef.current = true;
        recovery.setView({ status: "none" });
        setSubmitError(null);
        showToast(t("summary.paidSuccess"), "success");
        navigate(`/sell/sales/${sale.saleId}/summary`, { replace: true });
      } else {
        showToast(
          t("checkout.recovery.recordedAfterLeavingCleared").replace("{sale}", sale.saleNumber),
          "info",
        );
      }
      await removeRecord();
      return "finished";
    }
    // A cart rebuilt with the same items after an earlier cart's outcome was unknown — or a
    // payload-mismatch conflict or bounded-storage overflow — holds the cart until explicit decision.
    const lines = cart.currentLines();
    const mayBeThisCart =
      lines.length > 0 &&
      link?.status !== "acknowledged" &&
      (options?.payloadMismatch === true ||
        options?.forceHold === true ||
        (link?.sends.length ?? 0) > 0 ||
        saleMatchesCartLines(sale, lines));
    if (mayBeThisCart) {
      cart.flagRecordedSale(sale, originKey);
    }
    await holdRecord();
    if (!mayBeThisCart && lines.length > 0) {
      const scopeOverflow = await journal.getScopeOverflow(origin).catch(() => null);
      if (
        scopeOverflow &&
        inOrigin() &&
        !isOverflowAuthorizedForCart(originKey, cart.identity())
      ) {
        if (onCheckout) {
          recovery.setView({
            status: "overflow",
            saleId: scopeOverflow.lastEvictedSaleId,
            evictedCount: scopeOverflow.evictedCount,
            confirmation: "required",
          });
          setSubmitError(null);
        }
        return "held";
      }
    }
    if (!mayBeThisCart && options?.infoDismissed) {
      return "dismissed";
    }
    if (onCheckout) {
      if (mayBeThisCart || !options?.passiveHoldRead) {
        recovery.setView(
          mayBeThisCart
            ? { status: "recorded", saleId, sale, confirmation: "required" }
            : { status: "recorded", saleId, sale },
        );
      }
      setSubmitError(null);
    } else if (!options?.passiveHoldRead) {
      showToast(
        t("checkout.recovery.recordedAfterLeaving").replace("{sale}", sale.saleNumber),
        "info",
      );
    }
    if (mayBeThisCart) {
      return "held";
    }
    if (lines.length === 0) {
      return "undecided";
    }
    return "informed";
  }

  /**
   * The cashier confirmed the held cart is a separate purchase. When the hold belongs to a
   * specific retained recorded sale (`status === "recorded"`), that matched hold is completed;
   * when raised by durable scope-level overflow (`status === "overflow"`), no retained hold or
   * scope-overflow marker is removed, and confirmation authorizes only this exact cart revision.
   */
  async function sellAsSeparateSale(saleId: string) {
    const liveId = cart.identity();
    if (recoveryScope && cart.currentLines().length > 0) {
      authorizedOverflowCartRef.current = {
        scopeKey: checkoutAttemptScopeKey(recoveryScope),
        instanceId: liveId.instanceId,
        revision: liveId.revision,
      };
    }
    if (recoveryView.status === "recorded") {
      if (recoveryScope) {
        await recovery.journal.complete(saleId, recoveryScope, {}).catch(() => undefined);
      }
      cart.acknowledgeSale(saleId);
    }
    recovery.setView({ status: "none" });
  }

  async function dismissInformationalRecovery(saleId: string) {
    if (recoveryScope) {
      await recovery.journal.dismissInformationalNotice(saleId, recoveryScope).catch(() => null);
    }
    recovery.setView({ status: "none" });
  }

  const utangBlockedZero = paymentChoice === "Utang" && zeroTotal;
  const b2bSelected = isCheckoutBusiness(selectedCustomer);
  const personCustomerSelected =
    selectedCustomer != null &&
    selectedCustomer.kind === "Customer" &&
    !b2bSelected;
  const pendingRelationshipSelected = isPendingRelationshipCustomer(
    selectedCustomer,
    customerLinkOverlay,
  );
  const utangBlockedByPendingRelationship = pendingRelationshipSelected;
  const utangPersonCustomerId =
    paymentChoice === "Utang" && personCustomerSelected
      ? selectedCustomer!.customerId
      : null;
  const utangBusinessConnectionId =
    paymentChoice === "Utang" && b2bSelected ? selectedCustomer!.connectionId : null;
  const utangBuyerSelected = Boolean(utangPersonCustomerId || utangBusinessConnectionId);

  useEffect(() => {
    if (utangBlockedByPendingRelationship && isDebtCreatingPaymentChoice(paymentChoice)) {
      const fallback =
        entitledUiChoices.find((choice) => !isDebtCreatingPaymentChoice(choice)) ?? "Cash";
      setPaymentChoice(fallback);
    }
  }, [utangBlockedByPendingRelationship, paymentChoice, entitledUiChoices]);

  const personCreditPolicyQuery = useQuery({
    queryKey: [
      "checkout",
      "credit-policy",
      workspaceScope?.organizationId,
      utangPersonCustomerId,
    ],
    enabled: Boolean(workspaceScope && utangPersonCustomerId && online),
    queryFn: ({ signal }) =>
      getCustomerCreditPolicy(workspaceScope!, utangPersonCustomerId!, signal),
  });

  const businessCreditPolicyQuery = useQuery({
    queryKey: [
      "checkout",
      "business-credit-policy",
      workspaceScope?.organizationId,
      utangBusinessConnectionId,
    ],
    enabled: Boolean(workspaceScope && utangBusinessConnectionId && online),
    queryFn: ({ signal }) =>
      getBusinessCustomerCreditPolicy(workspaceScope!, utangBusinessConnectionId!, signal),
  });

  const creditPolicy = utangBusinessConnectionId
    ? businessCreditPolicyQuery.data
    : personCreditPolicyQuery.data;
  const creditPolicyLoading = utangBusinessConnectionId
    ? businessCreditPolicyQuery.isLoading
    : Boolean(utangPersonCustomerId) && personCreditPolicyQuery.isLoading;
  const creditPolicyError = utangBusinessConnectionId
    ? businessCreditPolicyQuery.isError
    : Boolean(utangPersonCustomerId) && personCreditPolicyQuery.isError;

  const creditPolicyBlock = resolveUtangCreditPolicyBlock({
    paymentIsUtang: paymentChoice === "Utang",
    utangBuyerSelected,
    policy: creditPolicy,
    policyLoading: creditPolicyLoading,
    policyError: creditPolicyError,
    thisSaleAmount: amountToPay,
  });
  const creditPolicyBlockMessageKey = creditPolicyCheckoutBlockMessageKey(creditPolicyBlock);
  const creditPolicyBlockMessage = creditPolicyBlockMessageKey
    ? creditPolicyBlockMessageKey === "checkout.creditPolicy.overLimit"
      ? t(creditPolicyBlockMessageKey).replace(
          "{amount}",
          formatPeso(creditPolicy?.availableCredit ?? 0),
        )
      : t(creditPolicyBlockMessageKey)
    : null;
  const policyDueDate =
    creditPolicy?.status === "Approved" && creditPolicy.defaultTermDays != null
      ? computeCreditPolicyDueDate(new Date(), creditPolicy.defaultTermDays)
      : null;
  const availableAfterSale =
    creditPolicy != null ? creditPolicy.availableCredit - amountToPay : null;

  const utangNeedsCustomerLookup =
    paymentChoice === "Utang" && !(allowCheckoutCustomerSearch && allowCreateCredit);
  const utangCustomerOk =
    paymentChoice !== "Utang" ||
    (allowCheckoutCustomerSearch && allowCreateCredit && selectedCustomer != null);
  const utangCreditOk = paymentChoice !== "Utang" || allowCreateCredit;
  const utangPolicyOk = creditPolicyBlock === null;

  useEffect(() => {
    if (!moneyReady || !deviceReady || !shiftGateReady) {
      return;
    }
    if (completedRef.current) {
      return;
    }
    if (cart.lineCount === 0 && !saving) {
      navigate("/sell", { replace: true });
    }
  }, [cart.lineCount, deviceReady, moneyReady, navigate, saving, shiftGateReady]);

  /**
   * Offline has no provider reference and no live credit decision, so Cash is the only choice.
   * A quote captured before the network dropped is discarded — offline money falls back to the
   * cart subtotal, and the server still recomputes every amount when the sale syncs.
   *
   * Discount intents are dropped rather than kept: only the server quote ever applied them, so
   * holding them while charging the undiscounted subtotal would show the cashier a discount the
   * customer is not getting. The drop is announced, never silent.
   */
  useEffect(() => {
    if (online) {
      setDiscountsDroppedOffline(false);
      return;
    }
    setPaymentChoice("Cash");
    setPaymentMethodOpen(false);
    setSelectedCustomer(null);
    setCustomerPanelOpen(false);
    setDiscountFormOpen(false);
    setQuote(null);
    setQuoteError(null);
    setQuoteLoading(false);
    setAppliedDiscounts((current) => {
      if (current.length === 0) {
        return current;
      }
      setDiscountsDroppedOffline(true);
      return [];
    });
  }, [online]);

  useEffect(() => {
    if (!online || !workspaceScope || cart.lineCount === 0 || !moneyReady || !deviceReady) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setQuoteLoading(true);
      setQuoteError(null);
      const intents = JSON.parse(discountSignature) as CommercialDiscountIntentRequest[];
      const overrides = JSON.parse(priceOverrideSignature) as SalePriceOverrideIntentRequest[];
      void quoteSale(
        workspaceScope,
        {
          lines: mapCartLinesToCheckoutRequest(cart.lines),
          paymentMethod: "Cash",
          discounts: allowDiscount && intents.length > 0 ? intents : undefined,
          priceOverrides: allowOverride && overrides.length > 0 ? overrides : undefined,
        },
        controller.signal,
      )
        .then((next) => {
          if (!controller.signal.aborted) {
            setQuote(next);
            setQuoteLoading(false);
          }
        })
        .catch((error) => {
          if (controller.signal.aborted) {
            return;
          }
          setQuote(null);
          setQuoteLoading(false);
          setQuoteError(describeCheckoutSaleError(error, t));
        });
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- cartSignature/discountSignature/priceOverrideSignature track content without array-identity thrash
  }, [
    allowDiscount,
    allowOverride,
    cartSignature,
    deviceReady,
    discountSignature,
    moneyReady,
    online,
    priceOverrideSignature,
    t,
    workspaceScope,
  ]);

  useEffect(() => {
    if (paymentChoice !== "Cash") {
      return;
    }
    if (zeroTotal) {
      setCashReceived("0");
      lastSeededTotalRef.current = 0;
      tenderEditedRef.current = false;
      return;
    }
    // Leave cash received empty by default — cashier taps Exact or types tender.
    if (lastSeededTotalRef.current === null) {
      lastSeededTotalRef.current = amountToPay;
      return;
    }
    if (Math.abs(lastSeededTotalRef.current - amountToPay) > 1e-9) {
      // Amount changed (e.g. discount) — clear auto-filled/exact only if cashier has not typed.
      if (!tenderEditedRef.current) {
        setCashReceived("");
      }
      lastSeededTotalRef.current = amountToPay;
    }
  }, [amountToPay, paymentChoice, zeroTotal]);

  useEffect(() => {
    if (!online || !workspaceScope) {
      return;
    }
    const isUtang = paymentChoice === "Utang";
    // Cash/GCash/Utang share one checkout-safe directory (CreateSale → checkout-search).
    const isOptionalCashCustomer =
      (paymentChoice === "Cash" || isManualReferencePaymentChoice(paymentChoice)) &&
      allowCheckoutCustomerSearch;
    if (!isUtang && !isOptionalCashCustomer) {
      return;
    }
    if (isUtang && !(allowCheckoutCustomerSearch && allowCreateCredit)) {
      return;
    }
    if (selectedCustomer) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const trimmed = customerSearch.trim();
      // Same All/People/Businesses filter for every payment method — payment changes eligibility, not discoverability.
      const kindFilter: KindFilter = customerKindFilter;

      setCustomersLoading(true);
      setCustomersError(false);

      const loadSearch = (kind: "All" | "Customer" | "Business") =>
        searchCheckoutCustomers(
          workspaceScope,
          {
            search: trimmed || undefined,
            kind,
            pageSize: 20,
          },
          controller.signal,
        ).then((page) =>
          page.items
            .map((item) => mapCheckoutSearchItemToOption(item))
            .filter((x): x is CheckoutCustomerOption => x != null),
        );

      const load =
        kindFilter === "businesses"
          ? loadSearch("Business")
          : kindFilter === "people"
            ? loadSearch("Customer")
            : loadSearch("All");

      void load
        .then((items) => {
          if (!controller.signal.aborted) {
            setCustomers(items);
            setCustomersLoading(false);
            setCustomersError(false);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setCustomers([]);
            setCustomersLoading(false);
            setCustomersError(true);
          }
        });
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [
    allowCheckoutCustomerSearch,
    allowCreateCredit,
    customerKindFilter,
    customerSearch,
    customersReloadToken,
    online,
    paymentChoice,
    selectedCustomer,
    workspaceScope,
  ]);

  useEffect(() => {
    if (!online && isCheckoutBusiness(selectedCustomer)) {
      setSelectedCustomer(null);
    }
  }, [online, selectedCustomer]);

  // Keep selectedCustomer across Cash ↔ GCash ↔ Utang. B2B stays selected on Utang so the
  // cashier sees why confirm is blocked (utang policy / customer) instead of a mysterious clear.
  function addDiscount() {
    setDiscountFormError(null);
    const reason = discountReason.trim();
    if (!reason) {
      setDiscountFormError(t("checkout.discountReasonRequired"));
      return;
    }
    const value = parseDiscountValue(discountValue);
    if (value === null) {
      setDiscountFormError(t("checkout.discountValueInvalid"));
      return;
    }
    if (discountScope === "Line") {
      if (discountLineNumber < 1 || discountLineNumber > cart.lines.length) {
        setDiscountFormError(t("checkout.discountValueInvalid"));
        return;
      }
    }

    const localId = allocateSecureId();
    if (!localId) {
      setDiscountFormError(t("checkout.errorSecureId"));
      return;
    }

    const intent: AppliedDiscount = {
      localId,
      scope: discountScope,
      method: discountMethod,
      value,
      reason,
      ...(discountScope === "Line" ? { lineNumber: discountLineNumber } : {}),
    };
    setAppliedDiscounts((prev) => [...prev, intent]);
    setDiscountValue("");
    setDiscountReason("");
    setDiscountFormOpen(false);
  }

  const paymentMethodLabel =
    paymentChoice === "GCash"
      ? t("checkout.paymentGCashManual")
      : paymentChoice === "Utang"
        ? t("checkout.paymentUtang")
        : paymentChoice === "BankTransfer"
          ? t("checkout.paymentBankTransfer")
          : paymentChoice === "Check"
            ? t("checkout.paymentCheck")
            : paymentChoice === "ManualMaya"
              ? t("checkout.paymentManualMaya")
              : t("checkout.paymentCash");

  function removeDiscount(localId: string) {
    setAppliedDiscounts((prev) => prev.filter((item) => item.localId !== localId));
  }

  if (!allowSale) {
    return (
      <div data-testid="checkout-denied" className="flex flex-col gap-3">
        <PageHeader title={t("checkout.title")} description={t("checkout.deniedDetail")} />
        <Button asChild variant="ghost" className="w-fit">
          <Link to="/">{t("notFound.home")}</Link>
        </Button>
      </div>
    );
  }

  if (!moneyReady || !deviceReady || !shiftGateReady || !shiftId) {
    // While PWA device enforcement is paused, never present a register-device block.
    const deviceBlocked = !deviceReady && deviceEnforcementEnabled !== false;
    return (
      <div data-testid="checkout-blocked" className="flex min-w-0 flex-col gap-4">
        <PageHeader title={t("checkout.title")} description={t("checkout.blockedLede")} />
        <Card data-testid="checkout-gate-message">
          <p className="m-0 text-[length:var(--exits-text-sm)]">
            {!online
              ? t("offline.notReady")
              : deviceBlocked
                ? t("checkout.blockedDevice")
                : readiness.status === "blocked_no_shift" || readiness.status === "blocked_closed"
                  ? t("checkout.blockedShift")
                  : t("checkout.blockedGeneric")}
          </p>
          {!online ? (
            <OnlineRequiredCard
              className="mt-3"
              testId="checkout-offline-gate-required"
              code={
                deviceBlocked
                  ? ONLINE_REQUIRED_CODES.DeviceRegister
                  : ONLINE_REQUIRED_CODES.OpenShift
              }
            />
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {online ? (
              deviceBlocked ? (
                <Button asChild data-testid="checkout-register-device">
                  <Link to="/devices/register">{t("checkout.registerDevice")}</Link>
                </Button>
              ) : (
                <Button asChild data-testid="checkout-open-shift">
                  <Link to="/shifts/open">{t("shift.openTitle")}</Link>
                </Button>
              )
            ) : null}
            <Button asChild variant="ghost">
              <Link to="/sell">{t("checkout.backToCart")}</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!workspaceScope || cart.lineCount === 0) {
    return null;
  }

  async function onConfirm() {
    if (submittingRef.current || saving || !workspaceScope || !shiftId) {
      return;
    }
    if (
      cart.saleNeedingConfirmation() ||
      recoveryView.status === "overflow" ||
      (recoveryView.status === "recorded" && recoveryView.confirmation === "required")
    ) {
      // The cart may already be sold: only the cashier's explicit decision releases it.
      return;
    }
    if (online && (quoteError || !quote)) {
      setSubmitError(quoteError ?? t("checkout.quoteError"));
      return;
    }
    if (offlineDiscountBlocked) {
      setSubmitError(t("offline.blockedDiscount"));
      return;
    }
    if (offlineOverrideBlocked) {
      setSubmitError(t("offline.blockedPriceOverride"));
      return;
    }
    if (!online && paymentChoice !== "Cash") {
      setSubmitError(t("offline.cashOnlyDetail"));
      return;
    }
    if (!online && (offlinePricesLoading || !offlineMapping?.ok)) {
      setSubmitError(t("offline.priceRefreshRequired"));
      return;
    }
    if (paymentChoice === "Cash" && !zeroTotal && (parsedTender === null || !tenderOk)) {
      setSubmitError(t("checkout.tenderInvalid"));
      return;
    }
    if (manualReferenceRequired && !zeroTotal && !gcashRefOk) {
      setSubmitError(t("checkout.gcashReferenceRequired"));
      return;
    }
    if (utangBlockedZero) {
      setSubmitError(t("checkout.utangZeroBlocked"));
      return;
    }
    if (utangNeedsCustomerLookup) {
      setSubmitError(t("checkout.utangCustomerDenied"));
      return;
    }
    if (paymentChoice === "Utang" && utangBlockedByPendingRelationship) {
      setSubmitError(t("checkout.utangSelect.connectionPending"));
      return;
    }
    if (paymentChoice === "Utang" && !utangCustomerOk) {
      setSubmitError(t("checkout.utangCustomerRequired"));
      return;
    }
    if (paymentChoice === "Utang" && creditPolicyBlockMessage) {
      setSubmitError(creditPolicyBlockMessage);
      return;
    }
    // Avoid persisting a branch-only seller snapshot while org profile is still loading.
    if (
      sellerIdentityLoading &&
      !boundWorkspace?.organizationDisplayName?.trim() &&
      (!sellerDocumentIdentityPreview.businessName ||
        sellerDocumentIdentityPreview.businessName === "Business")
    ) {
      setSubmitError(t("loading.label"));
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    setSubmitError(null);

    const lines = mapCartLinesToCheckoutRequest(cart.lines);

    if (!online) {
      // Organization Web/PWA is online-only — never enqueue or report offline success.
      if (!organizationWebAllowsOfflineQueueing()) {
        setSubmitError(t("connectivity.actionRequiresInternet"));
        submittingRef.current = false;
        setSaving(false);
        return;
      }
      if (!attemptSaleIdRef.current) {
        attemptSaleIdRef.current = allocateSecureId();
      }
      const saleId = attemptSaleIdRef.current;
      if (!saleId) {
        setSubmitError(t("checkout.errorSecureId"));
        submittingRef.current = false;
        setSaving(false);
        return;
      }
      try {
        if (!offlineContext || offlineMapping?.ok !== true) {
          setSubmitError(t("offline.priceRefreshRequired"));
          return;
        }
        const { enqueueOfflineCashSale } = await import("@/offline/cash-sale-offline");
        await enqueueOfflineCashSale({
          db: offlineContext.db,
          scopeBinding: offlineContext.scopeBinding,
          userId: offlineContext.userId,
          organizationId: offlineContext.organizationId,
          branchId: offlineContext.branchId,
          installationDeviceId: offlineContext.installationDeviceId,
          posDeviceId: offlineContext.posDeviceId,
          saleId,
          shiftId,
          lines: offlineMapping.lines,
          amountTendered: zeroTotal ? 0 : Number((parsedTender as number).toFixed(2)),
        });
        await refreshCounts();
        completedRef.current = true;
        cart.clear();
        attemptSaleIdRef.current = allocateSecureId();
        navigate(`/sell/offline-queued/${saleId}`, { replace: true });
      } catch (error) {
        const leaseRejected =
          error instanceof OfflineCashSaleRejectedError &&
          error.code.startsWith("offline.sale.price_authority");
        setSubmitError(t(leaseRejected ? "offline.priceRefreshRequired" : "offline.enqueueFailed"));
      } finally {
        submittingRef.current = false;
        setSaving(false);
      }
      return;
    }

    const scope = workspaceScope;
    const activeShiftId = shiftId;
    const attemptScope = recoveryScope;
    const journal = recovery.journal;
    const originSessionEpoch = getActiveSessionEpoch();
    const originAccessToken = getPosAccessToken();
    if (
      sessionStatus !== "authenticated" ||
      !sessionUserId ||
      originSessionEpoch !== sessionEpoch ||
      !scope ||
      !activeShiftId ||
      !attemptScope
    ) {
      setSubmitError(t("checkout.errorSession"));
      submittingRef.current = false;
      setSaving(false);
      return;
    }
    // The cart and quotation this confirmation is for. Completion is checked against the live
    // cart, never against this render: the cashier may have left and started another cart.
    const submittedCart = cart.identity();
    const liveValidatedQuotation =
      pendingQuotationIdRef.current && attemptScope
        ? readPendingQuotationConvert(attemptScope, submittedCart.instanceId)
        : null;
    if (pendingQuotationIdRef.current && !liveValidatedQuotation) {
      pendingQuotationIdRef.current = null;
      setPendingQuotationId(null);
    }
    const submittedQuotationId =
      liveValidatedQuotation &&
      liveValidatedQuotation.quotationId === pendingQuotationIdRef.current &&
      selectedCustomer?.kind === "Customer" &&
      !isCheckoutBusiness(selectedCustomer) &&
      selectedCustomer.customerId === liveValidatedQuotation.customerId
        ? liveValidatedQuotation.quotationId
        : null;
    if (!submittedQuotationId && pendingQuotationIdRef.current) {
      disarmPendingQuotation();
    }
    const submittedTerms = JSON.stringify([
      apiPaymentMethod,
      selectedCustomer
        ? isCheckoutBusiness(selectedCustomer)
          ? `connection:${selectedCustomer.connectionId}`
          : `customer:${selectedCustomer.customerId}`
        : null,
      discountIntents,
      priceOverrideIntents,
      submittedQuotationId,
      transmittedManualPaymentReference,
    ]);
    const isOriginSessionAndScopeLive = () => {
      const live = liveCheckoutBindingRef.current;
      return (
        live.sessionStatus === "authenticated" &&
        live.sessionEpoch === originSessionEpoch &&
        getActiveSessionEpoch() === originSessionEpoch &&
        getPosAccessToken() === originAccessToken &&
        live.userId === sessionUserId &&
        live.organizationId === scope.organizationId &&
        live.branchId === scope.branchId &&
        cart.identity().scopeKey === submittedCart.scopeKey
      );
    };
    const isOriginCheckoutReady = () => {
      const live = liveCheckoutBindingRef.current;
      return (
        isOriginSessionAndScopeLive() &&
        live.shiftGateReady &&
        live.shiftId === activeShiftId
      );
    };
    /** After any wait, this confirmation speaks only while its exact session, user, org and branch are in use. */
    const inSubmittedScope = () => isOriginSessionAndScopeLive();
    const showView = (view: CheckoutRecoveryView) => {
      if (inSubmittedScope()) {
        recovery.setView(view);
      }
    };
    const showError = (message: string) => {
      if (inSubmittedScope()) {
        setSubmitError(message);
      }
    };
    const scopedLookupSale = (id: string) => getSale(scope, id);

    // This cart was already sent under a sale id whose outcome is unknown: ask the server first.
    // It is never sent again under a new id while that sale may exist.
    const unresolvedSaleId = cart.unresolvedSaleId();
    if (unresolvedSaleId && attemptScope) {
      let proceed = false;
      try {
        recovery.setView({ status: "checking", saleId: unresolvedSaleId });
        const outcome = await lookupCheckoutSale(scopedLookupSale, unresolvedSaleId);
        if (outcome.kind === "recorded") {
          await settleRecordedSale(unresolvedSaleId, outcome.sale, attemptScope);
        } else if (outcome.kind === "not_recorded") {
          cart.noteSaleNotRecorded(unresolvedSaleId, submittedCart.scopeKey);
          showView({ status: "none" });
          proceed = inSubmittedScope();
        } else {
          showView(viewForOutcome(unresolvedSaleId, outcome));
          showError(t("checkout.transactionStatusUnknown"));
        }
      } catch (error) {
        showError(describeCheckoutSaleError(error, t));
      }
      if (!proceed) {
        submittingRef.current = false;
        setSaving(false);
        return;
      }
    }
    // An id the server confirmed it never recorded stays this cart's: it is sent again under it.
    const newSaleId = cart.reservedSaleId() ?? allocateSecureId();
    if (!newSaleId || !attemptScope) {
      setSubmitError(t(newSaleId ? "checkout.recovery.unavailable" : "checkout.errorSecureId"));
      submittingRef.current = false;
      setSaving(false);
      return;
    }

    /** The exact request for this cart. The transaction fingerprint is derived from it too. */
    const buildSaleRequest = (saleId: string): CheckoutSaleRequest => {
      const documentSettings = boundWorkspace?.organizationId
        ? readOrganizationDocumentSettings(boundWorkspace.organizationId)
        : null;
      return {
        lines,
        paymentMethod: apiPaymentMethod,
        saleId,
        shiftId: activeShiftId,
        ...(paymentChoice === "Cash"
          ? { amountTendered: zeroTotal ? 0 : Number((parsedTender as number).toFixed(2)) }
          : {}),
        ...(transmittedManualPaymentReference
          ? { gCashReference: transmittedManualPaymentReference }
          : {}),
        ...(selectedCustomer && isCheckoutBusiness(selectedCustomer) && online
          ? {
              buyerPartyKind: "Organization" as const,
              buyerConnectionId: selectedCustomer.connectionId,
              buyerOrganizationId: selectedCustomer.buyerOrganizationId,
              buyerPublicOrganizationId:
                selectedCustomer.buyerPublicOrganizationId ?? undefined,
              buyerDisplayNameSnapshot: selectedCustomer.displayName,
              ...(paymentChoice === "Utang" && policyDueDate
                ? {
                    dueDate: policyDueDate,
                  }
                : {}),
            }
          : selectedCustomer &&
              selectedCustomer.kind === "Customer" &&
              (paymentChoice === "Utang" || allowCheckoutCustomerSearch)
            ? {
                customerId: selectedCustomer.customerId,
                ...(paymentChoice === "Utang" && policyDueDate
                  ? {
                      dueDate: policyDueDate,
                    }
                  : {}),
              }
            : {}),
        discounts: allowDiscount && discountIntents.length > 0 ? discountIntents : undefined,
        priceOverrides:
          allowOverride && priceOverrideIntents.length > 0 ? priceOverrideIntents : undefined,
        sellerDocumentIdentity: (() => {
          const fromProfile =
            sellerDocumentIdentityPreview.businessName &&
            sellerDocumentIdentityPreview.businessName !== "Business"
              ? sellerDocumentIdentityPreview.businessName.trim()
              : null;
          const fromWorkspace = boundWorkspace?.organizationDisplayName?.trim() || null;
          const businessName = fromProfile || fromWorkspace;
          return {
            ...(businessName ? { businessName } : {}),
            logoUrl: sellerDocumentIdentityPreview.logoUrl ?? undefined,
            address: sellerDocumentIdentityPreview.address ?? undefined,
            phone: sellerDocumentIdentityPreview.phone ?? undefined,
            email: sellerDocumentIdentityPreview.email ?? undefined,
            branchName:
              sellerDocumentIdentityPreview.branchName ??
              boundWorkspace?.branchName ??
              undefined,
            branchAddress: sellerDocumentIdentityPreview.branchAddress ?? undefined,
            showLogo: documentSettings?.header.showLogo,
            showBusinessAddress: documentSettings?.header.showBusinessAddress,
            showBusinessPhone: documentSettings?.header.showBusinessPhone,
            showBusinessEmail: documentSettings?.header.showBusinessEmail,
            showBranchName: documentSettings?.header.showBranchName,
            showBranchAddress: documentSettings?.header.showBranchAddress,
          };
        })(),
        ...(submittedQuotationId ? { quotationId: submittedQuotationId } : {}),
      };
    };

    let requestDispatched = false;

    const submitClaimedSale = async (saleId: string): Promise<CheckoutSaleSubmissionResult> => {
      if (!isOriginCheckoutReady()) {
        throw new PosPreDispatchAbortError(
          "Checkout context changed before shift verification.",
        );
      }
      if (verifyActiveShift) {
        const shiftCheck = await verifyActiveShift({
          organizationId: scope.organizationId,
          branchId: scope.branchId,
          expectedSessionEpoch: originSessionEpoch,
          expectedAccessToken: originAccessToken,
        });
        if (!isOriginSessionAndScopeLive() || shiftCheck.kind === "stale") {
          throw new PosPreDispatchAbortError(
            "Checkout session or workspace changed during shift verification.",
          );
        }
        if (shiftCheck.kind === "failed") {
          if (shiftCheck.error instanceof PosPreDispatchAbortError) {
            throw shiftCheck.error;
          }
          throw new PreDispatchShiftVerificationError(shiftCheck.error);
        }
        if (
          shiftCheck.kind === "unavailable" ||
          !shiftCheck.shift ||
          !isOpenCashierShift(shiftCheck.shift) ||
          shiftCheck.shift.shiftId !== activeShiftId ||
          shiftCheck.shift.organizationId !== scope.organizationId
        ) {
          throw new PreDispatchShiftClosedError();
        }
      } else {
        await refresh();
        if (!isOriginCheckoutReady()) {
          throw new PosPreDispatchAbortError(
            "Checkout context changed during shift refresh.",
          );
        }
      }
      if (!isOriginCheckoutReady()) {
        throw new PosPreDispatchAbortError(
          "Checkout context changed before sale request preparation.",
        );
      }
      const saleRequest = buildSaleRequest(saleId);
      return checkoutSaleWithOutcome(scope, saleRequest, {
        guard: {
          expectedSessionEpoch: originSessionEpoch,
          expectedAccessToken: originAccessToken,
          beforeDispatch: () => {
            if (!isOriginCheckoutReady()) {
              throw new PosPreDispatchAbortError(
                "Checkout context changed immediately before dispatch.",
              );
            }
          },
          onDispatch: () => {
            requestDispatched = true;
          },
        },
      });
    };

    const handleUnsentClaimAbort = async (error: unknown, saleId: string) => {
      const released = await journal
        .releaseUnsent(saleId, attemptScope, { owned: true })
        .catch(() => ({ kind: "gone" as const }));
      if (released.kind === "released") {
        recovery.forget(saleId);
      }
      cart.noteSaleRejected(saleId, submittedCart, {
        terms: submittedTerms,
        keepReserved: released.kind === "retained",
      });
      if (!isOriginSessionAndScopeLive()) {
        return;
      }
      if (error instanceof PreDispatchShiftClosedError) {
        showError(t("checkout.errorNoShift"));
        return;
      }
      if (error instanceof PreDispatchShiftVerificationError) {
        showError(describeCheckoutSaleError(error.causeError, t));
        return;
      }
      if (error instanceof PosPreDispatchAbortError) {
        if (!liveCheckoutBindingRef.current.shiftGateReady || liveCheckoutBindingRef.current.shiftId !== activeShiftId) {
          showError(t("checkout.errorNoShift"));
        }
        return;
      }
      showError(describeCheckoutSaleError(error, t));
    };

    const handleSubmitFailure = async (error: unknown, saleId: string) => {
      const failure = classifyCheckoutFailure(error, saleId);
      if (failure.kind === "rejected") {
        const released = await journal
          .releaseRejected(saleId, attemptScope, { owned: true })
          .catch(() => ({ kind: "retained" as const }));
        cart.noteSaleRejected(saleId, submittedCart, {
          terms: submittedTerms,
          keepReserved: released.kind === "retained",
        });
        if (submittedQuotationId && isTerminalQuotationConversionError(error)) {
          clearPendingQuotationConvert();
          if (inSubmittedScope() && pendingQuotationIdRef.current === submittedQuotationId) {
            pendingQuotationIdRef.current = null;
            setPendingQuotationId(null);
          }
        }
        showError(describeCheckoutSaleError(error, t));
        return;
      }
      if (failure.kind === "recorded_elsewhere") {
        // The reserved sale id already holds an earlier request under DIFFERENT payload terms;
        // prune this mismatched send and require explicit cashier decision before charging again.
        cart.noteSaleRejected(saleId, submittedCart, {
          terms: submittedTerms,
          keepReserved: true,
        });
        const earlier = await lookupCheckoutSale(scopedLookupSale, failure.saleId);
        if (earlier.kind === "recorded") {
          await settleRecordedSale(failure.saleId, earlier.sale, attemptScope, {
            payloadMismatch: true,
          });
          return;
        }
        const conflictUnknown = await journal.markUnknown(saleId, { owned: true }).catch(() => null);
        void requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true });
        if (earlier.kind === "cannot_verify") {
          if (conflictUnknown?.kind === "updated") {
            await journal
              .markUnverified(saleId, { observed: conflictUnknown.attempt })
              .catch(() => null);
          }
          showView(viewForOutcome(failure.saleId, earlier));
          showError(t("checkout.transactionStatusUnknown"));
          return;
        }
        if (earlier.kind === "unreachable") {
          showView(viewForOutcome(failure.saleId, earlier));
          showError(t("checkout.transactionStatusUnknown"));
          return;
        }
        showView({ status: "unknown", saleId: failure.saleId, reason: "network" });
        showError(t("checkout.recovery.recordedEarlier"));
        return;
      }
      // Ambiguous money outcome: the request may have committed before the response was lost.
      // Never resend automatically — read the sale by its id and keep that id reserved.
      const unknown = await journal.markUnknown(saleId, { owned: true }).catch(() => null);
      void requestPersistentStorageIfJustified({ hasUnresolvedCheckout: true });
      showError(t("checkout.confirmingTransaction"));
      const outcome = await lookupCheckoutSale(scopedLookupSale, saleId);
      // Later changes apply only to the record this submission left behind.
      const observed = unknown?.kind === "updated" ? { observed: unknown.attempt } : null;
      switch (outcome.kind) {
        case "recorded":
          await settleRecordedSale(saleId, outcome.sale, attemptScope);
          return;
        case "not_recorded":
          if (observed) {
            await journal.markNotRecorded(saleId, observed).catch(() => null);
          }
          cart.noteSaleNotRecorded(saleId, submittedCart.scopeKey);
          showView({ status: "none" });
          showError(describeCheckoutSaleError(error, t));
          return;
        case "cannot_verify":
          if (observed) {
            await journal.markUnverified(saleId, observed).catch(() => null);
          }
          showView(viewForOutcome(saleId, outcome));
          showError(t("checkout.transactionStatusUnknown"));
          return;
        case "unreachable":
          showView(viewForOutcome(saleId, outcome));
          showError(t("checkout.transactionStatusUnknown"));
          return;
      }
    };

    try {
      const cartFingerprint = await computeCheckoutTransactionFingerprint(
        buildSaleRequest(newSaleId),
        amountToPay,
        submittedCart.instanceId,
      );
      const run = await journal.runExclusive(attemptScope, async (holdsLock) => {
        // Another cashier, session, organization, branch or shift took over while waiting.
        if (!isOriginCheckoutReady()) {
          return;
        }
        const [decisionHolds, scopeOverflow] = await Promise.all([
          journal.listDecisionHolds(attemptScope),
          journal.getScopeOverflow(attemptScope),
        ]);
        for (const hold of decisionHolds) {
          if (!isOriginCheckoutReady()) {
            return;
          }
          if (cart.saleLink(hold.saleId)?.status === "acknowledged") {
            continue;
          }
          const holdOutcome = await lookupCheckoutSale(scopedLookupSale, hold.saleId);
          if (!isOriginCheckoutReady()) {
            return;
          }
          if (holdOutcome.kind === "not_recorded") {
            await journal.complete(hold.saleId, attemptScope, { observed: hold }).catch(() => undefined);
            continue;
          }
          if (holdOutcome.kind !== "recorded") {
            showView(viewForOutcome(hold.saleId, holdOutcome));
            showError(t("checkout.transactionStatusUnknown"));
            return;
          }
          const liveLines = cart.currentLines();
          const holdLink = cart.saleLink(hold.saleId);
          if (
            cart.ownsSale(hold.saleId, submittedTerms) ||
            (liveLines.length > 0 &&
              holdLink?.status !== "acknowledged" &&
              ((holdLink?.sends.length ?? 0) > 0 ||
                saleMatchesCartLines(holdOutcome.sale, liveLines)))
          ) {
            await settleRecordedSale(hold.saleId, holdOutcome.sale, attemptScope);
            return;
          }
        }
        if (
          scopeOverflow &&
          cart.currentLines().length > 0 &&
          !isOverflowAuthorizedForCart(checkoutAttemptScopeKey(attemptScope), cart.identity())
        ) {
          showView({
            status: "overflow",
            saleId: scopeOverflow.lastEvictedSaleId,
            evictedCount: scopeOverflow.evictedCount,
            confirmation: "required",
          });
          return;
        }
        const plan = await prepareCheckoutSubmission({
          journal,
          scope: attemptScope,
          summary: {
            shiftId: activeShiftId,
            amountToPay: roundMoney(amountToPay),
            lineCount: cart.lines.length,
            paymentMethod: apiPaymentMethod,
            cartFingerprint,
          },
          newSaleId,
          lookup: scopedLookupSale,
          exclusive: holdsLock,
          // The attempt this window showed the cashier must still be the open one.
          expectSaleId: recovery.observedSaleId() ?? undefined,
          // A recorded earlier sale stays in the journal until the page settles this cart.
          completeRecorded: false,
        });
        if (plan.kind === "resolved_elsewhere") {
          if (inSubmittedScope()) {
            recovery.showResolvedElsewhere(plan.saleId);
          }
          showError(t("checkout.recovery.resolvedElsewhere"));
          return;
        }
        if (plan.kind === "unavailable") {
          // Without a durable record, a lost response could not be recovered safely.
          showError(
            t(
              plan.reason === "quota_exceeded"
                ? "checkout.recovery.quotaExceeded"
                : "checkout.recovery.unavailable",
            ),
          );
          return;
        }
        if (plan.kind === "busy") {
          showView({ status: "busy" });
          showError(t("checkout.recovery.busy"));
          return;
        }
        if (plan.kind === "reconciled") {
          if (plan.outcome.kind === "recorded") {
            await settleRecordedSale(plan.attempt.saleId, plan.outcome.sale, attemptScope);
            return;
          }
          showView(viewForOutcome(plan.attempt.saleId, plan.outcome));
          showError(t("checkout.transactionStatusUnknown"));
          return;
        }
        if (!isOriginCheckoutReady()) {
          // Claimed for a session/scope/shift no longer active: release unsent safely.
          await journal.releaseUnsent(plan.attempt.saleId, attemptScope, { owned: true }).catch(() => null);
          return;
        }
        const saleId = plan.attempt.saleId;
        attemptSaleIdRef.current = saleId;
        cart.noteSaleSent(saleId, submittedCart, {
          terms: submittedTerms,
          // An id first reserved by another cart: what it recorded is never this cart's unless
          // HTTP 201 Created proves this submission created the sale fresh on the server.
          inherited: saleId !== newSaleId,
          quotationId: submittedQuotationId,
        });
        const endSubmission = beginCheckoutSubmission();
        try {
          const submission = await submitClaimedSale(saleId);
          if (submission.outcome === "created") {
            cart.noteSaleCreated(submission.sale.saleId, submittedCart, {
              terms: submittedTerms,
              quotationId: submittedQuotationId,
            });
          }
          await settleRecordedSale(submission.sale.saleId, submission.sale, attemptScope);
        } catch (error) {
          if (!requestDispatched || error instanceof PosPreDispatchAbortError) {
            await handleUnsentClaimAbort(error, saleId);
          } else {
            await handleSubmitFailure(error, saleId);
          }
        } finally {
          endSubmission();
        }
      });
      if (run.kind === "busy") {
        showView({ status: "busy" });
        showError(t("checkout.recovery.busy"));
      }
    } catch (error) {
      showError(describeCheckoutSaleError(error, t));
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  const confirmDisabled =
    saving ||
    heldSale !== null ||
    recoveryView.status === "overflow" ||
    (recoveryView.status === "recorded" && recoveryView.confirmation === "required") ||
    recovery.view.status === "checking" ||
    recovery.view.status === "resolved_elsewhere" ||
    cart.lineCount === 0 ||
    offlineBlocked ||
    !online ||
    (online && (!quote || Boolean(quoteError))) ||
    offlinePricesLoading ||
    offlinePriceGateBlocked ||
    !tenderOk ||
    !gcashRefOk ||
    utangBlockedZero ||
    utangNeedsCustomerLookup ||
    !utangCustomerOk ||
    !utangCreditOk ||
    !utangPolicyOk;

  return (
    <div data-testid="checkout-cash-page" className="checkout-cash-page">
      <div className="checkout-cash-page__scroll">
      <PageHeader
        title={t("checkout.title")}
        description={t("checkout.cashLede")}
        subtitle={
          currentShift
            ? t("checkout.shiftHint")
                .replace("{shift}", currentShift.shiftNumber)
                .replace("{register}", currentShift.registerCode ?? "—")
            : undefined
        }
      />

      {!online ? (
        <OnlineRequiredPageState
          title={t("checkout.title")}
          detail={t("connectivity.actionRequiresInternet")}
          testId="checkout-online-required"
        />
      ) : null}

      {offlinePriceGateBlocked && organizationWebAllowsOfflineQueueing() ? (
        <Card data-testid="checkout-offline-price-authority-required">
          <p className="m-0 text-[length:var(--exits-text-sm)] font-semibold">
            {t("offline.priceRefreshRequiredTitle")}
          </p>
          <p className="mb-0 mt-1 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]">
            {t("offline.priceRefreshRequired")}
          </p>
        </Card>
      ) : null}

      {!online && (discountsDroppedOffline || offlineDiscountBlocked) ? (
        <OnlineRequiredCard
          testId="checkout-offline-discount-blocked"
          code={ONLINE_REQUIRED_CODES.CommercialDiscount}
        />
      ) : null}

      {offlineOverrideBlocked ? (
        <OnlineRequiredCard
          testId="checkout-offline-price-override-blocked"
          code={ONLINE_REQUIRED_CODES.PriceOverride}
        />
      ) : null}

      <CheckoutRecoveryNotice
        view={recoveryView}
        disabled={saving}
        onCheckAgain={() => void recovery.checkNow()}
        onSellSeparately={sellAsSeparateSale}
        onDismiss={dismissInformationalRecovery}
      />

      {submitError ? (
        <Card data-testid="checkout-error">
          <p className="m-0 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]">
            {submitError}
          </p>
        </Card>
      ) : null}

      <Card data-testid="checkout-money-summary" className="checkout-sale-preview">
        <h2 className="m-0 text-[length:var(--exits-text-md)] font-semibold">
          {t("checkout.orderPreview")}
        </h2>
        <ul className="checkout-sale-preview__lines">
          {cart.lines.map((line, index) => (
            <li
              key={line.lineKey}
              className="flex items-start justify-between gap-2 text-[length:var(--exits-text-sm)]"
              data-testid={`checkout-line-${line.lineKey}`}
            >
              <span className="min-w-0">
                <span className="truncate">
                  {index + 1}. {line.name} × {line.quantity} {line.unitLabel}
                </span>
                {line.priceOverride ? (
                  <span
                    className="mt-0.5 block text-[length:var(--exits-text-xs)] text-muted"
                    data-testid={`checkout-line-price-changed-${line.lineKey}`}
                  >
                    {t("sell.priceChanged")} · {t("sell.regularPrice")}: ₱
                    {line.unitPrice.toFixed(2)}
                  </span>
                ) : null}
              </span>
              <MoneyDisplay amount={lineAmount(line)} />
            </li>
          ))}
        </ul>
        {priceOverrideIntents.length > 0 ? (
          <p
            data-testid="checkout-price-override-note"
            className="mb-0 mt-3 text-[length:var(--exits-text-xs)] text-muted"
          >
            {t("checkout.priceOverrideNote")}
          </p>
        ) : null}

        <div className="checkout-sale-preview__totals">
          {quoteLoading ? (
            <p
              data-testid="checkout-quote-loading"
              className="mb-2 text-[length:var(--exits-text-xs)] text-muted"
            >
              {t("checkout.quoteLoading")}
            </p>
          ) : null}
          {quoteError ? (
            <p
              data-testid="checkout-quote-error"
              className="mb-2 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
            >
              {quoteError}
            </p>
          ) : null}
          <p
            data-testid="checkout-total-amount"
            className="m-0 flex justify-between gap-2 text-[length:var(--exits-text-sm)]"
          >
            <span className="text-muted">{t("checkout.totalAmount")}</span>
            <MoneyDisplay amount={totalAmount} />
          </p>
          <p
            data-testid="checkout-discount-total"
            className="m-0 flex justify-between gap-2 text-[length:var(--exits-text-sm)]"
          >
            <span className="text-muted">{t("checkout.discount")}</span>
            <span>
              {discountTotal > 0 ? "−" : null}
              <MoneyDisplay amount={discountTotal} />
            </span>
          </p>
          <p
            data-testid="checkout-amount-to-pay"
            className="mb-0 flex justify-between gap-2 text-[length:var(--exits-text-md)] font-semibold"
          >
            <span>{t("checkout.amountToPay")}</span>
            <MoneyDisplay amount={amountToPay} />
          </p>
          <span data-testid="checkout-total" className="sr-only">
            {amountToPay}
          </span>
          {zeroTotal && paymentChoice !== "Utang" ? (
            <p
              data-testid="checkout-no-payment-required"
              className="mb-0 mt-3 text-[length:var(--exits-text-sm)] font-medium"
            >
              {t("checkout.noPaymentRequired")}
            </p>
          ) : null}
          {utangBlockedZero ? (
            <p
              data-testid="checkout-utang-zero-blocked"
              className="mb-0 mt-3 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
            >
              {t("checkout.utangZeroBlocked")}
            </p>
          ) : null}
        </div>
      </Card>

      <Card data-testid="checkout-payment-method" className="checkout-section-card">
        <CheckoutCollapsibleSection
          testId="checkout-payment-collapse"
          title={t("checkout.paymentMethod")}
          expandLabel={t("checkout.paymentMethodChoose")}
          summary={paymentMethodLabel}
          open={paymentMethodOpen}
          onOpenChange={setPaymentMethodOpen}
          icon={WalletCards}
          disabled={saving}
        >
          <CheckoutPaymentMethodCards
            value={paymentChoice}
            groupLabel={t("checkout.paymentMethod")}
            onChange={(next) => {
              setPaymentChoice(next);
              setSubmitError(null);
              setPaymentMethodOpen(false);
            }}
            options={entitledUiChoices.map((choice) => {
              const debtBlocked =
                isDebtCreatingPaymentChoice(choice) && utangBlockedByPendingRelationship;
              const base = {
                value: choice,
                disabled: saving || (!online && choice !== "Cash") || debtBlocked,
                hint: debtBlocked
                  ? t("checkout.utangPendingUnavailableHint")
                  : undefined,
              };
              switch (choice) {
                case "GCash":
                  return {
                    ...base,
                    label: t("checkout.paymentGCashManual"),
                    Icon: CHECKOUT_PAYMENT_ICONS.GCash,
                    testId: "checkout-pay-gcash",
                  };
                case "Utang":
                  return {
                    ...base,
                    label: debtBlocked
                      ? t("checkout.paymentUtangUnavailable")
                      : t("checkout.paymentUtang"),
                    Icon: CHECKOUT_PAYMENT_ICONS.Utang,
                    testId: "checkout-pay-utang",
                  };
                case "BankTransfer":
                  return {
                    ...base,
                    label: t("checkout.paymentBankTransfer"),
                    Icon: CHECKOUT_PAYMENT_ICONS.BankTransfer,
                    testId: "checkout-pay-bank-transfer",
                  };
                case "Check":
                  return {
                    ...base,
                    label: t("checkout.paymentCheck"),
                    Icon: CHECKOUT_PAYMENT_ICONS.Check,
                    testId: "checkout-pay-check",
                  };
                case "ManualMaya":
                  return {
                    ...base,
                    label: t("checkout.paymentManualMaya"),
                    Icon: CHECKOUT_PAYMENT_ICONS.ManualMaya,
                    testId: "checkout-pay-maya",
                  };
                default:
                  return {
                    ...base,
                    label: t("checkout.paymentCash"),
                    Icon: CHECKOUT_PAYMENT_ICONS.Cash,
                    testId: "checkout-pay-cash",
                  };
              }
            })}
          />
          {utangBlockedByPendingRelationship ? (
            <p
              data-testid="checkout-pending-utang-helper"
              className="mb-0 mt-2 text-[length:var(--exits-text-xs)] text-muted"
            >
              {t("checkout.utangPendingRelationshipHelper")}
            </p>
          ) : null}          {!online ? (
            <p
              data-testid="checkout-offline-method-hint"
              className="mb-0 mt-2 text-[length:var(--exits-text-xs)] text-muted"
            >
              {t("offline.requiredGCash")} {t("offline.requiredUtang")}
            </p>
          ) : null}
        </CheckoutCollapsibleSection>
        {isManualReferencePaymentChoice(paymentChoice) && !zeroTotal ? (
          <div
            data-testid="checkout-gcash-panel"
            className="checkout-gcash-under-method exits-animate-panel"
          >
            <label
              className="flex flex-col gap-1 text-[length:var(--exits-text-sm)]"
              htmlFor="checkout-gcash-reference"
            >
              <span className="inline-flex flex-wrap items-baseline gap-1">
                {t("checkout.paymentReference")}
                {manualReferenceRequired ? (
                  <span className="text-[length:var(--exits-text-xs)] font-semibold text-[var(--exits-danger)]">
                    {t("checkout.fieldRequired")}
                  </span>
                ) : (
                  <span className="text-[length:var(--exits-text-xs)] text-muted">
                    {t("checkout.fieldOptional")}
                  </span>
                )}
              </span>
              <input
                id="checkout-gcash-reference"
                data-testid="checkout-gcash-reference"
                type="text"
                required={manualReferenceRequired}
                aria-required={manualReferenceRequired}
                maxLength={GCASH_REFERENCE_MAX_LENGTH}
                value={gcashReference}
                disabled={saving}
                className="rounded-[var(--exits-radius-md)] border border-border bg-surface px-3"
                onChange={(event) => setGcashReference(event.target.value)}
              />
            </label>
            <p className="mb-0 mt-1.5 text-[length:var(--exits-text-xs)] text-muted">
              {t("checkout.paymentReferenceHint")}
            </p>
          </div>
        ) : null}
        {/* Prove Card / Debit / provider GCash are not offered */}
        <span data-testid="checkout-no-card" className="sr-only">
          no-card
        </span>
        <span data-testid="checkout-no-debit" className="sr-only">
          no-debit
        </span>
        <span data-testid="checkout-no-provider-gcash" className="sr-only">
          no-provider-gcash
        </span>
      </Card>

      {showDiscountPanel ? (
        <Card data-testid="checkout-discount-panel" className="checkout-section-card">
          <CheckoutCollapsibleSection
            testId="checkout-discount-collapse"
            title={t("checkout.discountSection")}
            expandLabel={t("checkout.discountAdd")}
            summary={
              appliedDiscounts.length > 0
                ? t("checkout.discountAppliedCount").replace(
                    "{count}",
                    String(appliedDiscounts.length),
                  )
                : undefined
            }
            open={discountFormOpen}
            onOpenChange={(next) => {
              setDiscountFormOpen(next);
              if (!next) {
                setDiscountFormError(null);
              }
            }}
            icon={Percent}
            disabled={saving}
          >
            <p className="mb-0 text-[length:var(--exits-text-xs)] text-muted">
              {t("checkout.discountLede")}
            </p>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-[length:var(--exits-text-sm)]">
                {t("checkout.discountScope")}
                <select
                  data-testid="checkout-discount-scope"
                  className="exits-select"
                  value={discountScope}
                  disabled={saving}
                  onChange={(event) => setDiscountScope(event.target.value as DiscountScope)}
                >
                  <option value="Sale">{t("checkout.discountScopeSale")}</option>
                  <option value="Line">{t("checkout.discountScopeLine")}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[length:var(--exits-text-sm)]">
                {t("checkout.discountMethod")}
                <select
                  data-testid="checkout-discount-method"
                  className="exits-select"
                  value={discountMethod}
                  disabled={saving}
                  onChange={(event) => setDiscountMethod(event.target.value as DiscountMethod)}
                >
                  <option value="Percentage">{t("checkout.discountMethodPercent")}</option>
                  <option value="FixedAmount">{t("checkout.discountMethodFixed")}</option>
                </select>
              </label>
              {discountScope === "Line" ? (
                <label className="flex flex-col gap-1 text-[length:var(--exits-text-sm)]">
                  {t("checkout.discountLine")}
                  <select
                    data-testid="checkout-discount-line"
                    className="exits-select"
                    value={discountLineNumber}
                    disabled={saving}
                    onChange={(event) => setDiscountLineNumber(Number(event.target.value))}
                  >
                    {cart.lines.map((line, index) => (
                      <option key={line.lineKey} value={index + 1}>
                        {index + 1}. {line.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <label className="flex flex-col gap-1 text-[length:var(--exits-text-sm)]">
                {t("checkout.discountValue")}
                <input
                  data-testid="checkout-discount-value"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={discountValue}
                  disabled={saving}
                  className="rounded-[var(--exits-radius-md)] border border-border bg-surface px-3 tabular-nums"
                  onChange={(event) => setDiscountValue(event.target.value)}
                />
              </label>
              <label className="flex flex-col gap-1 text-[length:var(--exits-text-sm)] sm:col-span-2">
                {t("checkout.discountReason")}
                <input
                  data-testid="checkout-discount-reason"
                  type="text"
                  value={discountReason}
                  disabled={saving}
                  className="rounded-[var(--exits-radius-md)] border border-border bg-surface px-3 tabular-nums"
                  onChange={(event) => setDiscountReason(event.target.value)}
                />
              </label>
            </div>
            {discountFormError ? (
              <p
                data-testid="checkout-discount-form-error"
                className="mb-0 mt-2 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
              >
                {discountFormError}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                className="checkout-discount-apply flex-1 sm:flex-none"
                data-testid="checkout-discount-add"
                disabled={saving}
                onClick={addDiscount}
              >
                <Plus className="size-4 shrink-0" aria-hidden />
                {t("checkout.discountApply")}
              </Button>
              <Button
                type="button"
                variant="ghost"
                data-testid="checkout-discount-cancel"
                disabled={saving}
                onClick={() => {
                  setDiscountFormOpen(false);
                  setDiscountFormError(null);
                }}
              >
                {t("checkout.discountCancel")}
              </Button>
            </div>
          </CheckoutCollapsibleSection>

          {appliedDiscounts.length === 0 && !discountFormOpen ? (
            <p
              data-testid="checkout-discount-empty"
              className="mb-0 mt-1.5 text-[length:var(--exits-text-sm)] text-muted"
            >
              {t("checkout.discountEmpty")}
            </p>
          ) : null}

          {appliedDiscounts.length > 0 ? (
            <ul className="mb-0 mt-3 list-none space-y-2 p-0" data-testid="checkout-discount-list">
              {appliedDiscounts.map((item) => (
                <li
                  key={item.localId}
                  className="checkout-discount-chip flex items-start justify-between gap-2 text-[length:var(--exits-text-sm)]"
                  data-testid={`checkout-discount-item-${item.localId}`}
                >
                  <span className="min-w-0">
                    {item.scope === "Sale"
                      ? t("checkout.discountScopeSale")
                      : `${t("checkout.discountScopeLine")} #${item.lineNumber}`}{" "}
                    · {item.method === "Percentage" ? `${item.value}%` : item.value} · {item.reason}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    className="min-h-9 shrink-0"
                    data-testid={`checkout-discount-remove-${item.localId}`}
                    disabled={saving}
                    onClick={() => removeDiscount(item.localId)}
                  >
                    {t("checkout.discountRemove")}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}
        </Card>
      ) : null}

      {(paymentChoice === "Cash" || isManualReferencePaymentChoice(paymentChoice)) &&
      allowCheckoutCustomerSearch &&
      online ? (
        <Card data-testid="checkout-optional-customer-panel" className="checkout-section-card">
          <CheckoutCollapsibleSection
            testId="checkout-optional-customer-collapse"
            title={t("checkout.customerSection")}
            expandLabel={t("checkout.addCustomer")}
            summary={
              selectedCustomer
                ? checkoutCustomerTitle(selectedCustomer, t("checkout.walkInCustomer"))
                : undefined
            }
            open={customerPanelOpen}
            onOpenChange={setCustomerPanelOpen}
            icon={UserRound}
            disabled={saving}
            trailing={
              selectedCustomer && !customerPanelOpen ? (
                <Button
                  type="button"
                  variant="outline"
                  className="checkout-customer-clear"
                  data-testid="checkout-customer-clear"
                  disabled={saving}
                  onClick={clearSelectedCustomer}
                >
                  <UserRoundX className="size-3.5 shrink-0" aria-hidden />
                  {t("checkout.customerClear")}
                </Button>
              ) : null
            }
          >
            <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
              {t("checkout.optionalCustomerHint")}
            </p>
            {selectedCustomer ? (
              <div className="mt-3">
                <CheckoutCustomerSelectedCard
                  customer={selectedCustomer}
                  overlay={customerLinkOverlay}
                  disabled={saving}
                  onClear={clearSelectedCustomer}
                />
              </div>
            ) : null}
            {workspaceScope && !selectedCustomer ? (
              <CheckoutPersonalCustomerPicker
                workspace={workspaceScope}
                disabled={saving}
                canLinkCustomer={allowCreateCustomer}
                returnTo={location.pathname}
                onCustomerSelected={(customer) => {
                  selectCheckoutCustomer(customer);
                  setCustomerPanelOpen(false);
                }}
              />
            ) : null}
            {!selectedCustomer ? (
              <CheckoutCustomerDirectory
                searchId="checkout-optional-customer-search"
                searchTestId="checkout-optional-customer-search"
                searchLabel={t("checkout.optionalCustomerSearch")}
                searchValue={customerSearch}
                onSearchChange={setCustomerSearch}
                customers={customers}
                customersLoading={customersLoading}
                customersError={customersError}
                onRetryLoad={() => setCustomersReloadToken((n) => n + 1)}
                selectedCustomer={selectedCustomer}
                overlay={customerLinkOverlay}
                disabled={saving}
                kindFilter={customerKindFilter}
                onKindFilterChange={setCustomerKindFilter}
                onSelect={(customer) => {
                  // Pending relationships may complete immediate (non-debt) sales.
                  // Utang remains blocked via payment-method disable + directory select.
                  selectCheckoutCustomer(customer);
                  setCustomerPanelOpen(false);
                }}
              />
            ) : null}
          </CheckoutCollapsibleSection>
        </Card>
      ) : null}

      {paymentChoice === "Utang" ? (
        <Card
          data-testid="checkout-utang-panel"
          className="checkout-section-card checkout-detail-panel exits-animate-panel"
        >
          <h2 className="m-0 inline-flex flex-wrap items-baseline gap-1.5 text-[length:var(--exits-text-md)] font-semibold">
            {t("checkout.customerSection")}
            <span className="text-[length:var(--exits-text-xs)] font-semibold text-[var(--exits-danger)]">
              {t("checkout.fieldRequired")}
            </span>
          </h2>
          <p className="checkout-utang-panel__lede text-[length:var(--exits-text-xs)] text-muted">
            {t("checkout.utangDebtHint")} {t("checkout.utangCustomerRequired")}
          </p>
          {utangNeedsCustomerLookup ? (
            <p
              data-testid="checkout-utang-customer-denied"
              className="mb-0 mt-2 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
            >
              {t("checkout.utangCustomerDenied")}
            </p>
          ) : (
            <>
              {selectedCustomer && (personCustomerSelected || b2bSelected) ? (
                <div
                  className="checkout-utang-credit-summary"
                  data-testid="checkout-utang-credit-summary"
                >
                  <div className="checkout-utang-credit-summary__header">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <p
                        className="checkout-utang-credit-summary__name"
                        data-testid="checkout-utang-credit-summary-name"
                      >
                        {checkoutCustomerTitle(selectedCustomer, t("checkout.walkInCustomer"))}
                      </p>
                      {creditPolicy ? (
                        <StatusChip tone={creditPolicyStatusTone(creditPolicy.status)}>
                          {t(checkoutCreditStatusLabelKey(creditPolicy.status))}
                        </StatusChip>
                      ) : null}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="checkout-customer-clear shrink-0"
                      data-testid="checkout-customer-clear"
                      disabled={saving}
                      onClick={clearSelectedCustomer}
                    >
                      <UserRoundX className="size-3.5 shrink-0" aria-hidden />
                      {t("checkout.customerClear")}
                    </Button>
                  </div>
                  {creditPolicyLoading ? (
                    <p className="m-0 text-[length:var(--exits-text-xs)] text-muted">
                      {t("checkout.creditPolicy.loading")}
                    </p>
                  ) : null}
                  {creditPolicyBlockMessage ? (
                    <p
                      className="mb-0 text-[length:var(--exits-text-sm)] text-[var(--exits-danger)]"
                      data-testid="checkout-credit-policy-block"
                    >
                      {creditPolicyBlockMessage}
                    </p>
                  ) : null}
                  {creditPolicy?.status === "Approved" ? (
                    <dl
                      className="checkout-utang-credit-summary__metrics"
                      data-testid="checkout-credit-policy-panel"
                    >
                      <div>
                        <dt>{t("checkout.creditPolicy.available")}</dt>
                        <dd data-testid="checkout-credit-available">
                          <MoneyDisplay amount={creditPolicy.availableCredit} />
                        </dd>
                      </div>
                      <div>
                        <dt>{t("checkout.creditPolicy.thisSale")}</dt>
                        <dd>
                          <MoneyDisplay amount={amountToPay} />
                        </dd>
                      </div>
                      <div>
                        <dt>{t("checkout.creditPolicy.afterSale")}</dt>
                        <dd>
                          {availableAfterSale == null ? (
                            "—"
                          ) : (
                            <MoneyDisplay amount={Math.max(0, availableAfterSale)} />
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="sr-only">{t("checkout.creditPolicy.due")}</dt>
                        <dd data-testid="checkout-credit-policy-due">
                          {policyDueDate
                            ? t("checkout.creditPolicy.dueWithDate").replace(
                                "{date}",
                                formatCreditDueDateLabel(policyDueDate),
                              )
                            : "—"}
                        </dd>
                      </div>
                    </dl>
                  ) : null}
                </div>
              ) : selectedCustomer ? (
                <div className="mt-2">
                  <CheckoutCustomerSelectedCard
                    customer={selectedCustomer}
                    overlay={customerLinkOverlay}
                    disabled={saving}
                    onClear={clearSelectedCustomer}
                  />
                </div>
              ) : null}
              {workspaceScope && !selectedCustomer ? (
                <CheckoutPersonalCustomerPicker
                  workspace={workspaceScope}
                  disabled={saving}
                  canLinkCustomer={allowCreateCustomer}
                  returnTo={location.pathname}
                  onCustomerSelected={(customer) => {
                    const block = resolveUtangDirectorySelectBlock({
                      customer,
                      thisSaleAmount: amountToPay,
                      overlay: customerLinkOverlay,
                    });
                    if (block) {
                      showToast(utangDirectorySelectToastMessage(block, t), "error");
                      return;
                    }
                    selectCheckoutCustomer(customer);
                  }}
                />
              ) : null}
              {!selectedCustomer ? (
                <CheckoutCustomerDirectory
                  searchId="checkout-customer-search"
                  searchTestId="checkout-customer-search"
                  searchLabel={t("checkout.utangCustomerSearch")}
                  searchValue={customerSearch}
                  onSearchChange={setCustomerSearch}
                  customers={customers}
                  customersLoading={customersLoading}
                  customersError={customersError}
                  onRetryLoad={() => setCustomersReloadToken((n) => n + 1)}
                  selectedCustomer={selectedCustomer}
                  overlay={customerLinkOverlay}
                  disabled={saving}
                  kindFilter={customerKindFilter}
                  onKindFilterChange={setCustomerKindFilter}
                  includeWalkInsWhenIdle
                  showCreditStatus
                  idleEmptyMessage={t("checkout.utangCustomerIdleEmpty")}
                  onSelect={(customer) => {
                    const block = resolveUtangDirectorySelectBlock({
                      customer,
                      thisSaleAmount: amountToPay,
                      overlay: customerLinkOverlay,
                    });
                    if (block) {
                      showToast(utangDirectorySelectToastMessage(block, t), "error");
                      return;
                    }
                    selectCheckoutCustomer(customer);
                  }}
                />
              ) : null}
            </>
          )}
        </Card>
      ) : null}

      </div>

      <div className="checkout-tender-dock" data-testid="checkout-tender-dock">
      {paymentChoice === "Cash" ? (
        !zeroTotal ? (
          <Card className="checkout-detail-panel exits-animate-panel" key="checkout-cash-tender">
            <label
              className="flex flex-col gap-1 text-[length:var(--exits-text-sm)]"
              htmlFor="checkout-cash-received"
            >
              <span className="checkout-cash-received-label">
                <span className="checkout-collapsible__icon" aria-hidden>
                  <Banknote className="size-4" strokeWidth={2} />
                </span>
                {t("checkout.cashReceived")}
              </span>
              <span className="checkout-cash-received-row">
                <input
                  id="checkout-cash-received"
                  data-testid="checkout-cash-received"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  value={cashReceived}
                  disabled={saving}
                  className="checkout-cash-received-row__input rounded-[var(--exits-radius-md)] border border-border bg-surface px-3 tabular-nums"
                  onChange={(event) => {
                    tenderEditedRef.current = true;
                    setCashReceived(event.target.value);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="checkout-cash-received-row__exact shrink-0"
                  data-testid="checkout-cash-exact"
                  disabled={saving}
                  onClick={() => {
                    tenderEditedRef.current = true;
                    setCashReceived(amountToPay.toFixed(2));
                  }}
                >
                  {t("checkout.cashExact")}
                </Button>
              </span>
            </label>
            <p
              data-testid="checkout-change"
              className="mb-0 mt-1.5 text-[length:var(--exits-text-sm)]"
            >
              {t("checkout.change")}:{" "}
              {changeAdvisory === null ? (
                <span className="text-muted">—</span>
              ) : (
                <MoneyDisplay amount={changeAdvisory} />
              )}
            </p>
            <p className="mb-0 mt-0.5 text-[length:var(--exits-text-xs)] text-muted">
              {t("checkout.changeAdvisory")}
            </p>
          </Card>
        ) : (
          <Card
            data-testid="checkout-zero-tender"
            className="checkout-detail-panel exits-animate-panel"
            key="checkout-zero-tender"
          >
            <p className="checkout-cash-received-label m-0 text-[length:var(--exits-text-sm)] text-muted">
              <span className="checkout-collapsible__icon" aria-hidden>
                <Banknote className="size-4" strokeWidth={2} />
              </span>
              <span>
                {t("checkout.cashReceived")}: <MoneyDisplay amount={0} />
              </span>
            </p>
            <p
              data-testid="checkout-change"
              className="mb-0 mt-1.5 text-[length:var(--exits-text-sm)]"
            >
              {t("checkout.change")}: <MoneyDisplay amount={0} />
            </p>
          </Card>
        )
      ) : null}

      <div className="checkout-actions">
        <Button
          type="button"
          data-testid="checkout-confirm"
          className="checkout-actions__btn h-auto"
          disabled={confirmDisabled}
          onClick={() => void onConfirm()}
        >
          <Check className="size-4 shrink-0" aria-hidden />
          {saving ? t("checkout.confirming") : t("checkout.confirmSale")}
        </Button>
        <Button
          asChild
          type="button"
          variant="outline"
          className="checkout-actions__btn h-auto"
          disabled={saving}
        >
          <Link to="/sell">
            <ArrowLeft className="size-4 shrink-0" aria-hidden />
            {t("checkout.backToCart")}
          </Link>
        </Button>
      </div>
      </div>
    </div>
  );
}

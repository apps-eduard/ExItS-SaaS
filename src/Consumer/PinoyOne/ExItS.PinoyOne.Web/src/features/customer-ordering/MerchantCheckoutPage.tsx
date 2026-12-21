import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  HandCoins,
  Package,
  Smartphone,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import { PosApiError } from "@/api/products/pos/pos-http";
import { describePosApiError } from "@/features/customer-ordering/buyer-commerce-errors";
import {
  getCustomerStorefront,
  getMyCustomerOrder,
  isCustomerOrderingUnavailable,
  isInsufficientStockError,
  placeCustomerOrder,
  quoteCustomerDelivery,
  sellerWorkspace,
  type CustomerStorefrontProductDto,
} from "@/api/products/pos/pos-customer-orders-client";
import { getLinkedCustomerStatement } from "@/api/products/pos/pos-linked-customers-client";
import { CheckoutStoreStatusAlert } from "@/features/customer-ordering/CheckoutStoreStatusAlert";
import { ExitsCardTitleIcon } from "@/components/exits/ExitsCardTitleIcon";
import { ExitsCompactOrderSummary } from "@/components/exits/ExitsCompactOrderSummary";
import { ExitsCreditAvailability } from "@/components/exits/ExitsCreditAvailability";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";
import { CARD_TITLE_ICON_SECTION_TONE } from "@/design-system/locks/card-title-icon-global-default";
import { ExitsSelect } from "@/components/exits/ExitsSelect";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { LoadingState } from "@/components/exits/LoadingState";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { PageHeader } from "@/components/exits/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { formatQuantityDisplay } from "@/features/customer-ordering/buyer-quantity";
import {
  CHECKOUT_STOREFRONT_PAGE_SIZE,
  resolveCheckoutCartProducts,
  syncCheckoutCartAgainstProducts,
} from "@/features/customer-ordering/checkout-cart-products";
import {
  buildCheckoutIntentFingerprint,
  ensureCheckoutClientOrderId,
  isUncertainPlaceFailure,
  markCheckoutPlaceIntentStatus,
  readCheckoutPlaceIntent,
} from "@/features/customer-ordering/checkout-place-intent";
import {
  checkoutPlaceBlocker,
  checkoutPlaceDisabled,
  checkoutSchedulePolicyForSelection,
  fulfillmentBlockerMessage,
  isUtangCreditInsufficient,
  isUtangPaymentEligible,
  resolveCheckoutPaymentMethod,
  type CheckoutPlaceState,
} from "@/features/customer-ordering/checkout-place-readiness";
import {
  GCASH_ARRANGEMENT_DEFAULT,
  GCASH_PAYMENT_REFERENCE_MAX_LENGTH,
  gcashDeferredLabelKey,
  normalizeGcashPaymentReference,
  resolveGcashDeferredLabelKind,
  validateGcashPaymentReference,
  type GcashPaymentArrangement,
} from "@/features/customer-ordering/gcash-payment-arrangement";
import { MerchantShopStoreSummary } from "@/features/customer-ordering/MerchantShopStoreSummary";
import { usePersonalMerchantCart } from "@/features/customer-ordering/PersonalMerchantCartProvider";
import { OrderingUnavailablePanel } from "@/features/customer-ordering/OrderingUnavailablePanel";
import { PersonalCommerceNav } from "@/features/customer-ordering/PersonalCommerceNav";
import {
  eligibleBranches,
  FulfillmentDelivery,
  FulfillmentPickup,
  PAYMENT_METHOD_CODES,
  resolveFulfillmentSelection,
} from "@/features/customer-ordering/personal-merchant-cart";
import {
  personalCustomerRelationshipLabel,
  personalStoreDisplayName,
} from "@/features/customer-ordering/format-personal-store-label";
import {
  PreferredFulfillmentScheduler,
  resolvePreferredScheduleDate,
  type PreferredDayChoice,
} from "@/features/customer-ordering/PreferredFulfillmentScheduler";
import {
  availablePreferredPeriods,
  type PreferredFulfillmentPeriod,
} from "@/features/customer-ordering/preferred-fulfillment-periods";
import { useCustomerStorefrontRealtime } from "@/features/customer-ordering/useCustomerStorefrontRealtime";
import { useLinkedMerchantShopContext } from "@/features/customer-ordering/useLinkedMerchantShopContext";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX } from "@/design-system/locks/segmented-control-global-default";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import { useSession } from "@/session/SessionProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import "@/features/customer-ordering/merchant-checkout.css";


function money(n: number): string {
  return `₱${n.toFixed(2)}`;
}

function paymentLabel(code: string, t: (key: MessageKey) => string): string {
  if (code === "Cash") return t("orders.paymentCash");
  if (code === "ManualGCash") return t("orders.paymentGCashShort");
  return t("orders.paymentUtang");
}

function paymentIcon(code: string) {
  if (code === "ManualGCash") return Smartphone;
  if (code === "Utang") return HandCoins;
  return Wallet;
}

function CheckoutTextField({
  id,
  label,
  value,
  onChange,
  testId,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  testId?: string;
}) {
  return (
    <div className="merchant-checkout-page__field">
      <Label htmlFor={id} className="merchant-checkout-page__label">
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        data-testid={testId}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function MerchantCheckoutPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const online = useBrowserOnline();
  const { session } = useSession();
  const reduceMotion = useExitsReducedMotion();
  const { organizationId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const scheduleCheckoutIntent = searchParams.get("schedule") === "1";
  useCustomerStorefrontRealtime(organizationId || null);
  const {
    cart,
    merchandiseSubtotal: cartSnapshotSubtotal,
    clearAll,
    setQuantity,
  } = usePersonalMerchantCart();

  const [fulfillmentType, setFulfillmentType] = useState(FulfillmentPickup);
  const [branchId, setBranchId] = useState<string | null>(null);
  const [deliveryServiceAreaId, setDeliveryServiceAreaId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHOD_CODES[0]);
  const [gcashArrangement, setGcashArrangement] =
    useState<GcashPaymentArrangement>(GCASH_ARRANGEMENT_DEFAULT);
  const [gcashReference, setGcashReference] = useState("");
  const [gcashReferenceTouched, setGcashReferenceTouched] = useState(false);
  const [utangResetNotice, setUtangResetNotice] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState(session?.displayName ?? "");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [preferredDayChoice, setPreferredDayChoice] = useState<PreferredDayChoice>("today");
  const [preferredAnotherDate, setPreferredAnotherDate] = useState("");
  const [preferredPeriod, setPreferredPeriod] = useState<PreferredFulfillmentPeriod | null>(null);
  const [preferredScheduleError, setPreferredScheduleError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stockConflict, setStockConflict] = useState(false);
  const [tokenReady, setTokenReady] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [priceChangesAcknowledged, setPriceChangesAcknowledged] = useState(false);
  const [placeIntentUncertain, setPlaceIntentUncertain] = useState(false);
  const [scheduleClock, setScheduleClock] = useState(() => new Date());
  const placingRef = useRef(false);

  useEffect(() => {
    const tick = () => setScheduleClock(new Date());
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await ensurePersonalBuyerPosToken();
      if (cancelled) {
        return;
      }
      if (result.ok) {
        setTokenReady(true);
        setTokenError(null);
      } else {
        setTokenReady(false);
        setTokenError(result.detail);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function retryBuyerToken() {
    setTokenError(null);
    setTokenReady(false);
    void ensurePersonalBuyerPosToken().then((result) => {
      if (result.ok) {
        setTokenReady(true);
        setTokenError(null);
      } else {
        setTokenReady(false);
        setTokenError(result.detail);
      }
    });
  }

  const workspace = useMemo(
    () => (organizationId ? sellerWorkspace(organizationId, branchId) : null),
    [organizationId, branchId],
  );

  // Always resolve Platform business-customer id for place (and statement link).
  // Shop page uses an inverted "only when unavailable" gate; that must not be reused here.
  const merchantContextQuery = useLinkedMerchantShopContext(
    organizationId,
    Boolean(organizationId) && tokenReady && online,
  );

  const cartProductIdsKey = cart.lines.map((line) => line.productId).sort().join(",");

  const storefrontQuery = useQuery({
    queryKey: [
      "storefront",
      "checkout",
      organizationId,
      merchantContextQuery.data?.businessCustomerId,
      cartProductIdsKey,
      branchId,
    ],
    enabled:
      Boolean(workspace) &&
      tokenReady &&
      online &&
      Boolean(merchantContextQuery.data?.businessCustomerId) &&
      cart.lines.length > 0 &&
      cart.sellerOrganizationId === organizationId,
    queryFn: async ({ signal }) => {
      const resolution = await resolveCheckoutCartProducts({
        cartLines: cart.lines,
        loadPage: (page, pageSize) =>
          getCustomerStorefront(
            workspace!,
            organizationId,
            {
              page,
              pageSize,
              fulfillmentBranchId: branchId ?? undefined,
              platformBusinessCustomerId:
                merchantContextQuery.data!.businessCustomerId ?? undefined,
            },
            signal,
          ),
        pageSize: CHECKOUT_STOREFRONT_PAGE_SIZE,
      });
      if (!resolution.storefront) {
        return getCustomerStorefront(
          workspace!,
          organizationId,
          {
            page: 1,
            pageSize: CHECKOUT_STOREFRONT_PAGE_SIZE,
            fulfillmentBranchId: branchId ?? undefined,
            platformBusinessCustomerId:
              merchantContextQuery.data!.businessCustomerId ?? undefined,
          },
          signal,
        );
      }
      return {
        ...resolution.storefront,
        products: [...resolution.productsById.values()],
      };
    },
    placeholderData: (previous) => previous,
    meta: { suppressGlobalError: true, operation: "load checkout storefront" },
  });

  const checkoutOrderingUnavailable =
    storefrontQuery.isError && isCustomerOrderingUnavailable(storefrontQuery.error);

  const creditProjectionQuery = useQuery({
    queryKey: [
      "linked-customer-statement",
      "checkout-utang",
      organizationId,
      merchantContextQuery.data?.businessCustomerId,
    ],
    enabled:
      Boolean(organizationId) &&
      tokenReady &&
      online &&
      Boolean(merchantContextQuery.data?.businessCustomerId),
    queryFn: ({ signal }) => {
      const businessCustomerId = merchantContextQuery.data?.businessCustomerId;
      if (!businessCustomerId) {
        return Promise.reject(new Error("Missing business customer."));
      }
      return getLinkedCustomerStatement(organizationId, businessCustomerId, { signal });
    },
    meta: { suppressGlobalError: true, operation: "load checkout utang projection" },
  });

  const utangProjection = creditProjectionQuery.data;
  const utangAvailable = isUtangPaymentEligible({
    creditStatus: utangProjection?.creditStatus,
    availableCredit: utangProjection?.availableCredit,
  });

  useEffect(() => {
    const resolved = resolveCheckoutPaymentMethod({
      selected: paymentMethod,
      utangEligible: utangAvailable,
    });
    if (resolved.resetFromUtang) {
      setPaymentMethod(resolved.paymentMethod);
      setUtangResetNotice(t("orders.utangNoLongerAvailable"));
    }
  }, [paymentMethod, utangAvailable, t]);

  useEffect(() => {
    setPriceChangesAcknowledged(false);
  }, [cartProductIdsKey, storefrontQuery.dataUpdatedAt]);

  const checkoutStoreName =
    personalStoreDisplayName(
      storefrontQuery.data?.organizationDisplayName ??
        merchantContextQuery.data?.organizationDisplayName,
    ) || t("personal.shopLink");
  const relationshipLabel = personalCustomerRelationshipLabel(
    merchantContextQuery.data?.customerDisplayName,
    session?.displayName,
  );

  const selection = useMemo(() => {
    if (!storefrontQuery.data) {
      return null;
    }
    return resolveFulfillmentSelection(
      storefrontQuery.data.branches,
      storefrontQuery.data.canCustomerDelivery,
      fulfillmentType,
      branchId,
    );
  }, [storefrontQuery.data, fulfillmentType, branchId]);

  useEffect(() => {
    if (selection?.branchId && selection.branchId !== branchId) {
      setBranchId(selection.branchId);
    }
    if (selection?.fulfillmentType && selection.fulfillmentType !== fulfillmentType) {
      setFulfillmentType(selection.fulfillmentType);
    }
  }, [selection, branchId, fulfillmentType]);

  const selectedBranch = useMemo(() => {
    if (!storefrontQuery.data || !branchId) {
      return null;
    }
    return storefrontQuery.data.branches.find((b) => b.branchId === branchId) ?? null;
  }, [storefrontQuery.data, branchId]);

  const schedulePolicy = checkoutSchedulePolicyForSelection({
    fulfillmentAvailability: storefrontQuery.data?.fulfillmentAvailability,
    selectedBranch,
    fulfillmentType: selection?.fulfillmentType ?? fulfillmentType,
    canCustomerDelivery: storefrontQuery.data?.canCustomerDelivery ?? false,
    canPlace: selection?.canPlace === true,
    scheduleCheckoutIntent,
  });
  const scheduleRequired = schedulePolicy.scheduleRequired;
  const schedulingDisabledWhileClosed = schedulePolicy.schedulingDisabledWhileClosed;
  const showClosedScheduleBanner = schedulePolicy.showClosedScheduleBanner;

  const preferredDate = resolvePreferredScheduleDate({
    dayChoice: preferredDayChoice,
    anotherDate: preferredAnotherDate,
    timeZoneId: selectedBranch?.timeZoneId,
  });
  const preferredPeriodsForDate =
    preferredDate && selectedBranch
      ? availablePreferredPeriods({
          date: preferredDate,
          now: scheduleClock,
          timeZoneId: selectedBranch.timeZoneId,
          operatingHours: selectedBranch.operatingHours,
          minPreparationLeadMinutes: selectedBranch.minPreparationLeadMinutes ?? 0,
        })
      : [];
  const preferredPeriodValid =
    preferredPeriod != null && preferredPeriodsForDate.includes(preferredPeriod);
  const scheduleComplete =
    preferredDate.trim().length > 0
    && preferredPeriodValid
    && !preferredScheduleError;

  const productsById = useMemo(() => {
    const map = new Map<string, CustomerStorefrontProductDto>();
    for (const product of storefrontQuery.data?.products ?? []) {
      map.set(product.productId, product);
    }
    return map;
  }, [storefrontQuery.data?.products]);

  const cartSync = useMemo(
    () => syncCheckoutCartAgainstProducts(cart.lines, productsById),
    [cart.lines, productsById],
  );
  const merchandiseSubtotal = storefrontQuery.isSuccess
    ? cartSync.merchandiseSubtotal
    : cartSnapshotSubtotal;
  const priceChangesPending =
    storefrontQuery.isSuccess
    && cartSync.priceChanges.length > 0
    && !priceChangesAcknowledged;
  const cartSyncBlocked =
    storefrontQuery.isSuccess
    && productsById.size > 0
    && (cartSync.unavailableProductIds.length > 0 || cartSync.overStockLines.length > 0);

  const deliveryAreas = selectedBranch?.deliveryServiceAreas ?? [];
  const deliveryAreaIdsKey = deliveryAreas.map((area) => area.id).join(",");

  useEffect(() => {
    if (selection?.fulfillmentType !== FulfillmentDelivery) {
      setDeliveryServiceAreaId(null);
      return;
    }
    if (!deliveryAreaIdsKey) {
      setDeliveryServiceAreaId(null);
      return;
    }
    const ids = deliveryAreaIdsKey.split(",");
    if (deliveryServiceAreaId && ids.includes(deliveryServiceAreaId)) {
      return;
    }
    setDeliveryServiceAreaId(ids[0] ?? null);
  }, [selection?.fulfillmentType, deliveryAreaIdsKey, deliveryServiceAreaId]);

  const latNum = Number.parseFloat(latitude);
  const lngNum = Number.parseFloat(longitude);
  const coordsValid =
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180;

  const platformBusinessCustomerId = merchantContextQuery.data?.businessCustomerId ?? null;

  const quoteQuery = useQuery({
    queryKey: [
      "delivery-quote",
      organizationId,
      branchId,
      deliveryServiceAreaId,
      merchandiseSubtotal,
      latitude,
      longitude,
      platformBusinessCustomerId,
    ],
    enabled:
      Boolean(workspace) &&
      tokenReady &&
      selection?.fulfillmentType === FulfillmentDelivery &&
      Boolean(branchId) &&
      Boolean(deliveryServiceAreaId) &&
      coordsValid &&
      cart.lines.length > 0,
    queryFn: () =>
      quoteCustomerDelivery(workspace!, organizationId, {
        fulfillmentBranchId: branchId!,
        merchandiseSubtotal,
        destinationLatitude: latNum,
        destinationLongitude: lngNum,
        deliveryServiceAreaId,
        platformBusinessCustomerId,
      }),
  });

  const branches = storefrontQuery.data
    ? eligibleBranches(
        storefrontQuery.data.branches,
        storefrontQuery.data.canCustomerDelivery,
        selection?.fulfillmentType ?? fulfillmentType,
      )
    : [];

  async function refreshStorefrontAfterStockConflict() {
    setStockConflict(true);
    await storefrontQuery.refetch();
  }

  const isDelivery = selection?.fulfillmentType === FulfillmentDelivery;
  const deliveryIncomplete =
    isDelivery === true
    && (!recipientName.trim() || !addressLine1.trim() || !coordsValid || !deliveryServiceAreaId);
  const deliveryQuoteUnavailable =
    isDelivery === true && (quoteQuery.isLoading || quoteQuery.isError || !quoteQuery.data?.available);
  const deliveryFee =
    isDelivery && quoteQuery.data?.available === true
      ? quoteQuery.data.deliveryFee
      : 0;
  const total = Math.round((merchandiseSubtotal + deliveryFee) * 100) / 100;
  const utangInsufficient =
    utangAvailable
    && utangProjection != null
    && isUtangCreditInsufficient({
      availableCredit: utangProjection.availableCredit,
      merchandiseSubtotal,
      deliveryFee,
    });
  // Storefront has no GCash COD / advance policy fields yet — pass null (safe delivery default).
  const gcashDeferredKind = resolveGcashDeferredLabelKind(
    selection?.fulfillmentType ?? fulfillmentType,
    null,
  );
  const gcashReferenceValidation = validateGcashPaymentReference({
    paymentMethod,
    arrangement: gcashArrangement,
    reference: gcashReference,
  });
  const placeState: CheckoutPlaceState = {
    busy,
    merchantContextLoading: merchantContextQuery.isLoading,
    cartEmpty: cart.lines.length === 0 || cart.sellerOrganizationId !== organizationId,
    workspaceMissing: !workspace,
    selectionMissing: !selection,
    branchId: selection?.branchId ?? null,
    canPlace: selection?.canPlace === true,
    fulfillmentType: selection?.fulfillmentType ?? fulfillmentType,
    onlineOrdersPaused: selectedBranch?.onlineOrdersPaused === true,
    fulfillmentAvailability: storefrontQuery.data?.fulfillmentAvailability ?? null,
    paymentMethod,
    utangInsufficient,
    utangIneligible: paymentMethod === "Utang" && !utangAvailable,
    gcashReferenceInvalid: !gcashReferenceValidation.ok,
    deliveryIncomplete,
    deliveryQuoteUnavailable,
    buyerIdentityMissing: !session?.userId,
    linkedCustomerMissing: !platformBusinessCustomerId,
    scheduleRequired,
    scheduleComplete,
    schedulingDisabledWhileClosed,
    priceChangesPending,
    cartSyncBlocked,
    placeIntentUncertain,
  };
  const placeDisabled = checkoutPlaceDisabled(placeState);

  useEffect(() => {
    if (!organizationId || !workspace || !tokenReady) return;
    const pending = readCheckoutPlaceIntent(organizationId);
    if (!pending || pending.status !== "uncertain") {
      setPlaceIntentUncertain(false);
      return;
    }
    setPlaceIntentUncertain(true);
    let cancelled = false;
    void (async () => {
      try {
        const existing = await getMyCustomerOrder(workspace, pending.clientOrderId);
        if (cancelled) return;
        markCheckoutPlaceIntentStatus(organizationId, "confirmed");
        setPlaceIntentUncertain(false);
        clearAll();
        setError(t("orders.placeUncertainRecovered"));
        navigate(`/personal/orders/${existing.orderId}`);
      } catch {
        if (cancelled) return;
        markCheckoutPlaceIntentStatus(organizationId, "ready");
        setPlaceIntentUncertain(false);
        setError(t("orders.placeUncertainRetryHint"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [organizationId, workspace, tokenReady, clearAll, navigate, t]);

  async function placeOrder() {
    if (placingRef.current) {
      return;
    }
    const blocker = checkoutPlaceBlocker({ ...placeState, busy: false, merchantContextLoading: false });
    if (blocker) {
      const message =
        blocker === "orders.deliveryFieldsRequired" && isDelivery && !deliveryServiceAreaId
          ? deliveryAreas.length === 0
            ? t("orders.deliveryAreaEmpty")
            : t("orders.deliveryAreaRequired")
          : blocker === "orders.deliveryUnavailable" && quoteQuery.data?.unavailableReason
            ? quoteQuery.data.unavailableReason
            : t(blocker);
      if (blocker === "orders.gcashReferenceRequired") {
        setGcashReferenceTouched(true);
      }
      setError(message);
      return;
    }
    if (!workspace || !selection?.branchId) {
      setError(t("orders.checkoutMissingBranch"));
      return;
    }

    const linkedCustomerId = merchantContextQuery.data?.businessCustomerId;
    if (!session?.userId || !linkedCustomerId) {
      setError(t(session?.userId ? "orders.missingLinkedCustomer" : "orders.missingBuyerIdentity"));
      return;
    }

    setBusy(true);
    placingRef.current = true;
    setError(null);
    setStockConflict(false);
    const preferredPayloadDate = resolvePreferredScheduleDate({
      dayChoice: preferredDayChoice,
      anotherDate: preferredAnotherDate,
      timeZoneId: selectedBranch?.timeZoneId,
    });
    const preferredPayloadPeriods =
      preferredPayloadDate && selectedBranch
        ? availablePreferredPeriods({
            date: preferredPayloadDate,
            now: scheduleClock,
            timeZoneId: selectedBranch.timeZoneId,
            operatingHours: selectedBranch.operatingHours,
            minPreparationLeadMinutes: selectedBranch.minPreparationLeadMinutes ?? 0,
          })
        : [];
    const sendPreferred =
      preferredPeriod != null
      && preferredPayloadDate.trim().length > 0
      && preferredPayloadPeriods.includes(preferredPeriod);
    if (scheduleRequired && !sendPreferred) {
      setPreferredScheduleError(t("orders.preferredPeriodRequired"));
      setBusy(false);
      placingRef.current = false;
      return;
    }

    const intentFingerprint = buildCheckoutIntentFingerprint({
      sellerOrganizationId: organizationId,
      fulfillmentType: selection.fulfillmentType,
      fulfillmentBranchId: selection.branchId,
      paymentMethod,
      lines: cart.lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
      preferredFulfillmentDate: sendPreferred ? preferredPayloadDate : null,
      preferredFulfillmentPeriod: sendPreferred ? preferredPeriod : null,
      delivery: isDelivery
        ? {
            deliveryServiceAreaId,
            recipientName,
            addressLine1,
            destinationLatitude: latNum,
            destinationLongitude: lngNum,
          }
        : null,
    });
    const idResult = ensureCheckoutClientOrderId({
      sellerOrganizationId: organizationId,
      intentFingerprint,
    });
    if (!idResult.ok) {
      setError(t("checkout.errorSecureId"));
      setBusy(false);
      placingRef.current = false;
      return;
    }
    const clientOrderId = idResult.clientOrderId;
    markCheckoutPlaceIntentStatus(organizationId, "submitting");

    try {
      const pending = readCheckoutPlaceIntent(organizationId);
      if (pending?.status === "uncertain" || idResult.reused) {
        try {
          const existing = await getMyCustomerOrder(workspace, clientOrderId);
          markCheckoutPlaceIntentStatus(organizationId, "confirmed");
          clearAll();
          navigate(`/personal/orders/${existing.orderId}`);
          return;
        } catch {
          // Not found — continue with place using the same clientOrderId.
        }
      }

      const order = await placeCustomerOrder(workspace, organizationId, {
        fulfillmentType: selection.fulfillmentType,
        fulfillmentBranchId: selection.branchId,
        customerPartyType: "Personal",
        customerDisplayName: session.displayName ?? session.email ?? "Customer",
        customerPlatformUserId: session.userId,
        platformBusinessCustomerId: linkedCustomerId,
        lines: cart.lines.map((l) => ({
          productId: l.productId,
          quantity: l.quantity,
          discount: 0,
        })),
        delivery: isDelivery
          ? {
              recipientName: recipientName.trim(),
              recipientPhone: recipientPhone.trim() || null,
              addressLine1: addressLine1.trim(),
              addressLine2: addressLine2.trim() || null,
              city: city.trim() || null,
              deliveryNotes: deliveryNotes.trim() || null,
              destinationLatitude: latNum,
              destinationLongitude: lngNum,
              deliveryServiceAreaId,
            }
          : null,
        clientOrderId,
        paymentMethod,
        paymentReference:
          paymentMethod === "ManualGCash"
            ? normalizeGcashPaymentReference(gcashArrangement, gcashReference)
            : null,
        requestedPickupDate: null,
        requestedPickupTime: null,
        requestedDeliveryDate: null,
        requestedDeliveryTime: null,
        preferredFulfillmentDate: sendPreferred ? preferredPayloadDate : null,
        preferredFulfillmentPeriod: sendPreferred ? preferredPeriod : null,
      });
      markCheckoutPlaceIntentStatus(organizationId, "confirmed");
      clearAll();
      navigate(`/personal/orders/${order.orderId}`);
    } catch (err) {
      if (isUncertainPlaceFailure(err)) {
        markCheckoutPlaceIntentStatus(organizationId, "uncertain");
        setPlaceIntentUncertain(true);
        setError(t("orders.placeUncertainPending"));
        try {
          const existing = await getMyCustomerOrder(workspace, clientOrderId);
          markCheckoutPlaceIntentStatus(organizationId, "confirmed");
          setPlaceIntentUncertain(false);
          clearAll();
          navigate(`/personal/orders/${existing.orderId}`);
          return;
        } catch {
          markCheckoutPlaceIntentStatus(organizationId, "ready");
          setPlaceIntentUncertain(false);
          setError(t("orders.placeUncertainRetryHint"));
        }
      } else if (isInsufficientStockError(err)) {
        markCheckoutPlaceIntentStatus(organizationId, "ready");
        await refreshStorefrontAfterStockConflict();
        setError(t("orders.stockConflict"));
      } else if (err instanceof PosApiError) {
        markCheckoutPlaceIntentStatus(organizationId, "ready");
        const detail = describePosApiError(err, t, "error.detail");
        const legacyClosedSchedule =
          /store is closed/i.test(detail)
          && /date and time/i.test(detail);
        setError(
          legacyClosedSchedule
            ? t(
                selection.fulfillmentType === FulfillmentDelivery
                  ? "orders.closedNeedsPreferredDelivery"
                  : "orders.closedNeedsPreferredPickup",
              )
            : detail,
        );
      } else {
        markCheckoutPlaceIntentStatus(organizationId, "ready");
        setError(err instanceof Error ? err.message : t("orders.error"));
      }
    } finally {
      placingRef.current = false;
      setBusy(false);
    }
  }

  const pageShell =
    "merchant-checkout-page personal-page personal-commerce-page exits-page";
  const shopPath = `/personal/linked-merchants/${organizationId}/shop`;

  function pageHeader(backTo: string, backLabel: string, description?: string) {
    return (
      <PageHeader
        variant="compact"
        contextual
        title={t("orders.checkoutTitle")}
        description={description}
        backTo={backTo}
        backLabel={backLabel}
        backTestId="page-header-back-checkout"
      />
    );
  }

  if (!tokenReady && !tokenError) {
    return <LoadingState label={t("loading.label")} />;
  }

  if (tokenError) {
    return (
      <div className={pageShell} data-testid="merchant-checkout-token-error">
        {pageHeader(
          organizationId ? shopPath : personalPageBackNav.merchants.to,
          organizationId ? t("orders.backToShop") : t(personalPageBackNav.merchants.labelKey),
        )}
        <div className="merchant-checkout-page__scroll">
          <ErrorState title={t("orders.error")} detail={tokenError} />
          <Button type="button" className="w-fit" data-testid="checkout-token-retry" onClick={retryBuyerToken}>
            {t("orders.retry")}
          </Button>
        </div>
      </div>
    );
  }

  // Keep checkout mounted while storefront refetches (e.g. branchId enters the query key).
  // A full-page skeleton here races place-button portals and hides schedule notices mid-assert.
  if (
    online
    && ((merchantContextQuery.isLoading && !merchantContextQuery.data)
      || (storefrontQuery.isLoading && !storefrontQuery.data))
  ) {
    return <LoadingState label={t("loading.label")} />;
  }

  if (!online) {
    return (
      <div className={pageShell} data-testid="merchant-checkout-offline">
        {pageHeader(
          organizationId ? shopPath : personalPageBackNav.merchants.to,
          organizationId ? t("orders.backToShop") : t(personalPageBackNav.merchants.labelKey),
        )}
        <div className="merchant-checkout-page__scroll">
          <EmptyState
            variant="setup"
            align="center"
            icon={<Users className="size-5" strokeWidth={1.75} />}
            title={t("offline.internetRequiredTitle")}
            detail={t("offline.internetRequiredDetail")}
          />
        </div>
      </div>
    );
  }

  if (cart.lines.length === 0 || cart.sellerOrganizationId !== organizationId) {
    return (
      <div className={pageShell} data-testid="checkout-empty">
        {pageHeader(shopPath, t("orders.backToShop"))}
        <div className="merchant-checkout-page__scroll">
          <EmptyState
            align="center"
            icon={<Users className="size-5" strokeWidth={1.75} />}
            title={t("orders.cartEmptyTitle")}
            detail={t("orders.cartEmptyDetail")}
          />
        </div>
      </div>
    );
  }

  if (checkoutOrderingUnavailable) {
    return (
      <div className={pageShell} data-testid="checkout-ordering-unavailable">
        {pageHeader(
          organizationId ? shopPath : personalPageBackNav.merchants.to,
          organizationId ? t("orders.backToShop") : t(personalPageBackNav.merchants.labelKey),
        )}
        <div className="merchant-checkout-page__scroll">
          <PersonalCommerceNav active="stores" />
          <OrderingUnavailablePanel
            storeName={checkoutStoreName}
            relationshipLabel={relationshipLabel}
            statementTo={merchantContextQuery.data?.statementTo}
          />
        </div>
      </div>
    );
  }

  if (storefrontQuery.isError || !storefrontQuery.data || !selection) {
    return (
      <div className={pageShell}>
        {pageHeader(
          organizationId ? shopPath : personalPageBackNav.merchants.to,
          organizationId ? t("orders.backToShop") : t(personalPageBackNav.merchants.labelKey),
        )}
        <div className="merchant-checkout-page__scroll">
          <ErrorState
            title={t("orders.error")}
            detail={
              storefrontQuery.error instanceof Error
                ? storefrontQuery.error.message
                : t("error.detail")
            }
          />
          <Button
            type="button"
            className="w-fit"
            onClick={() => void storefrontQuery.refetch()}
          >
            {t("orders.retry")}
          </Button>
        </div>
      </div>
    );
  }

  const lineCount = cart.lines.length;
  const itemCountLabel = `${lineCount} ${
    lineCount === 1 ? t("sell.cartItemSingular") : t("sell.cartItemPlural")
  }`;
  const productCountLabel = `${lineCount} ${
    lineCount === 1 ? t("orders.productSingular") : t("orders.productPlural")
  }`;
  const placeBusy = busy || merchantContextQuery.isLoading;

  function renderScheduler(mode: "pickup" | "delivery", testIdPrefix: string) {
    return (
      <PreferredFulfillmentScheduler
        mode={mode}
        dayChoice={preferredDayChoice}
        onDayChoiceChange={(next) => {
          setPreferredDayChoice(next);
          setPreferredScheduleError(null);
        }}
        anotherDate={preferredAnotherDate}
        onAnotherDateChange={(next) => {
          setPreferredAnotherDate(next);
          setPreferredScheduleError(null);
        }}
        period={preferredPeriod}
        onPeriodChange={(next) => {
          setPreferredPeriod(next);
          setPreferredScheduleError(null);
        }}
        timeZoneId={selectedBranch?.timeZoneId}
        operatingHours={selectedBranch?.operatingHours}
        minPreparationLeadMinutes={selectedBranch?.minPreparationLeadMinutes ?? 0}
        maxAdvanceScheduleDays={selectedBranch?.maxAdvanceScheduleDays ?? 0}
        scheduleRequired={scheduleRequired}
        error={preferredScheduleError}
        testIdPrefix={testIdPrefix}
        now={scheduleClock}
      />
    );
  }

  return (
    <div className={pageShell} data-testid="merchant-checkout-page">
      {pageHeader(shopPath, t("orders.backToShop"), t("orders.partialFulfillmentDisclosure"))}

      <PersonalTopBarExtension data-testid="checkout-store-summary-extension">
        <MerchantShopStoreSummary
          storeName={checkoutStoreName}
          branchName={selectedBranch?.name}
          itemCountLabel={itemCountLabel}
          data-testid="checkout-store-summary"
          countTestId="checkout-item-count"
        />
      </PersonalTopBarExtension>

      <div className="merchant-checkout-page__scroll">
        {error ? (
          <div className="flex flex-col gap-2">
            <ErrorState
              title={stockConflict ? t("orders.stockConflictTitle") : t("orders.error")}
              detail={error}
            />
            {stockConflict ? (
              <Button
                type="button"
                variant="ghost"
                tone="neutral"
                className="w-fit"
                data-testid="stock-conflict-refresh"
                onClick={() => void storefrontQuery.refetch()}
              >
                {t("orders.refreshStorefront")}
              </Button>
            ) : null}
          </div>
        ) : null}

        {priceChangesPending ? (
          <section className="merchant-checkout-page__section" data-testid="checkout-price-changes">
            <h2 className="merchant-checkout-page__section-title">{t("orders.priceChangesTitle")}</h2>
            <p className="merchant-checkout-page__note">{t("orders.priceChangesBody")}</p>
            <ul className="m-0 list-disc ps-5 text-sm">
              {cartSync.priceChanges.map((change) => (
                <li key={change.productId}>
                  {change.name}: {money(change.previousUnitPrice)} → {money(change.currentUnitPrice)}
                </li>
              ))}
            </ul>
            <Button
              type="button"
              variant="default"
              tone="primary"
              data-testid="checkout-ack-price-changes"
              onClick={() => {
                for (const change of cartSync.priceChanges) {
                  const product = productsById.get(change.productId);
                  const line = cart.lines.find((item) => item.productId === change.productId);
                  if (product && line) {
                    setQuantity(product, line.quantity);
                  }
                }
                setPriceChangesAcknowledged(true);
              }}
            >
              {t("orders.priceChangesAcknowledge")}
            </Button>
          </section>
        ) : null}

        {utangResetNotice ? (
          <p className="merchant-checkout-page__note" data-testid="checkout-utang-reset">
            {utangResetNotice}
          </p>
        ) : null}

        <section className="merchant-checkout-page__section" data-testid="checkout-fulfillment-method-cards">
          <h2 className="merchant-checkout-page__section-title exits-card-title">
            <ExitsCardTitleIcon
              icon={Package}
              tone={CARD_TITLE_ICON_SECTION_TONE.fulfillment}
              data-testid="checkout-section-icon-fulfillment"
            />
            <span>{t("orders.fulfillmentAndSchedule")}</span>
          </h2>
          {selection.showFulfillmentToggle ? (
            <div className="merchant-checkout-page__segment-wrap">
              <ExitsSegmentedControl<string>
                id="checkout-fulfillment"
                label={t("orders.fulfillmentType")}
                hideLabel
                appearance="solid"
                shape="pill"
                size="md"
                fitContent
                minSegmentWidthPx={SEGMENTED_CONTROL_MIN_SEGMENT_FULFILLMENT_PX}
                value={selection.fulfillmentType}
                onChange={setFulfillmentType}
                options={[
                  {
                    value: FulfillmentPickup,
                    label: t("orders.pickup"),
                    icon: Package,
                    testId: "fulfillment-pickup",
                  },
                  {
                    value: FulfillmentDelivery,
                    label: t("orders.delivery"),
                    icon: Truck,
                    testId: "fulfillment-delivery",
                  },
                ]}
              />
            </div>
          ) : (
            <div
              className="merchant-checkout-page__method"
              data-testid={isDelivery ? "fulfillment-delivery" : "fulfillment-pickup"}
            >
              {isDelivery ? (
                <Truck aria-hidden />
              ) : (
                <Package aria-hidden />
              )}
              <div className="merchant-checkout-page__method-copy">
                <p className="merchant-checkout-page__method-title">
                  {isDelivery ? t("orders.delivery") : t("orders.pickup")}
                </p>
              </div>
            </div>
          )}

          {selection.showBranchSelector ? (
            <div className="merchant-checkout-page__field">
              <Label htmlFor="checkout-branch-select" className="merchant-checkout-page__label">
                {t("orders.branch")}
              </Label>
              <ExitsSelect
                id="checkout-branch-select"
                testId="checkout-branch-select"
                aria-label={t("orders.branch")}
                value={branchId ?? ""}
                placeholder={t("orders.branch")}
                options={branches.map((branch) => ({
                  value: branch.branchId,
                  label: branch.name,
                }))}
                onChange={(next) => setBranchId(next || null)}
              />
            </div>
          ) : null}

          <CheckoutStoreStatusAlert
            operatingHours={selectedBranch?.operatingHours}
            timeZoneId={selectedBranch?.timeZoneId}
            now={scheduleClock}
            onlineOrdersPaused={selectedBranch?.onlineOrdersPaused === true}
            scheduleRequired={scheduleRequired}
            showClosedScheduleBanner={showClosedScheduleBanner}
          />

          {selection.fulfillmentType === FulfillmentPickup ? (
            <div data-testid="pickup-schedule">
              {renderScheduler("pickup", "checkout-pickup-preferred")}
            </div>
          ) : null}

          {selection.fulfillmentType === FulfillmentDelivery ? (
            <div className="merchant-checkout-page__fields" data-testid="delivery-fields">
              <div data-testid="delivery-schedule">
                {renderScheduler("delivery", "checkout-delivery-preferred")}
              </div>
              <div className="merchant-checkout-page__field">
                <Label htmlFor="checkout-delivery-area" className="merchant-checkout-page__label">
                  {t("orders.deliveryArea")}
                </Label>
                {deliveryAreas.length === 0 ? (
                  <p className="merchant-checkout-page__note" data-testid="delivery-area-empty">
                    {t("orders.deliveryAreaEmpty")}
                  </p>
                ) : (
                  <div data-testid="checkout-delivery-area-select">
                    <ExitsSelect
                      id="checkout-delivery-area"
                      aria-label={t("orders.deliveryArea")}
                      value={deliveryServiceAreaId ?? ""}
                      placeholder={t("orders.deliveryArea")}
                      options={deliveryAreas.map((area) => ({
                        value: area.id,
                        label: [area.cityMunicipalityName, area.regionOrProvinceName]
                          .filter(Boolean)
                          .join(", "),
                      }))}
                      onChange={(next) => setDeliveryServiceAreaId(next || null)}
                    />
                    <span className="merchant-checkout-page__sr">
                      {deliveryAreas
                        .map((area) =>
                          [area.cityMunicipalityName, area.regionOrProvinceName]
                            .filter(Boolean)
                            .join(", "),
                        )
                        .join(" ")}
                    </span>
                  </div>
                )}
              </div>
              <CheckoutTextField
                id="delivery-recipient"
                label={t("orders.recipientName")}
                value={recipientName}
                onChange={setRecipientName}
                testId="delivery-recipient"
              />
              <CheckoutTextField
                id="delivery-phone"
                label={t("orders.recipientPhone")}
                value={recipientPhone}
                onChange={setRecipientPhone}
              />
              <CheckoutTextField
                id="delivery-address"
                label={t("orders.addressLine1")}
                value={addressLine1}
                onChange={setAddressLine1}
                testId="delivery-address"
              />
              <CheckoutTextField
                id="delivery-address-2"
                label={t("orders.addressLine2")}
                value={addressLine2}
                onChange={setAddressLine2}
              />
              <CheckoutTextField
                id="delivery-city"
                label={t("orders.city")}
                value={city}
                onChange={setCity}
              />
              <CheckoutTextField
                id="delivery-notes"
                label={t("orders.deliveryNotes")}
                value={deliveryNotes}
                onChange={setDeliveryNotes}
              />
              <div className="merchant-checkout-page__coords">
                <CheckoutTextField
                  id="delivery-lat"
                  label={t("orders.latitude")}
                  value={latitude}
                  onChange={setLatitude}
                  testId="delivery-lat"
                />
                <CheckoutTextField
                  id="delivery-lng"
                  label={t("orders.longitude")}
                  value={longitude}
                  onChange={setLongitude}
                  testId="delivery-lng"
                />
              </div>
              {quoteQuery.isFetching ? <LoadingState label={t("orders.quotingFee")} /> : null}
              {quoteQuery.data ? (
                <p className="merchant-checkout-page__note" data-testid="delivery-fee-quote">
                  {quoteQuery.data.available
                    ? `${t("orders.deliveryFee")}: ${money(quoteQuery.data.deliveryFee)}`
                    : (quoteQuery.data.unavailableReason ?? t("orders.deliveryUnavailable"))}
                </p>
              ) : null}
              <p className="merchant-checkout-page__note">{t("orders.feeServerAuthoritative")}</p>
            </div>
          ) : null}
        </section>

        <section className="merchant-checkout-page__section">
          <h2 className="merchant-checkout-page__section-title exits-card-title">
            <ExitsCardTitleIcon
              icon={Wallet}
              tone={CARD_TITLE_ICON_SECTION_TONE.payment}
              data-testid="checkout-section-icon-payment"
            />
            <span>{t("orders.paymentMethod")}</span>
          </h2>
          <div
            className="merchant-checkout-page__pay-grid"
            role="radiogroup"
            aria-label={t("orders.paymentMethod")}
            style={{
              gridTemplateColumns: `repeat(${
                PAYMENT_METHOD_CODES.filter((code) => code !== "Utang" || utangAvailable).length
              }, minmax(0, 1fr))`,
            }}
          >
            {PAYMENT_METHOD_CODES.filter((code) => code !== "Utang" || utangAvailable).map((code) => {
              const Icon = paymentIcon(code);
              const selected = paymentMethod === code;
              return (
                <button
                  key={code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className="merchant-checkout-page__pay-tile"
                  data-testid={`payment-${code.toLowerCase()}`}
                  onClick={() => {
                    setPaymentMethod(code);
                    if (code !== "ManualGCash") {
                      setGcashArrangement(GCASH_ARRANGEMENT_DEFAULT);
                      setGcashReference("");
                      setGcashReferenceTouched(false);
                    }
                  }}
                >
                  <AnimatePresence>
                    {selected ? (
                      <motion.span
                        key="pay-check"
                        className="merchant-checkout-page__pay-check"
                        initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={reduceMotion ? undefined : { scale: 0.6, opacity: 0 }}
                        transition={reduceMotion ? { duration: 0 } : exitsTween.fast}
                        aria-hidden
                      >
                        <Check strokeWidth={3} />
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                  <Icon aria-hidden />
                  <span className="merchant-checkout-page__pay-tile-label">{paymentLabel(code, t)}</span>
                </button>
              );
            })}
          </div>
          {paymentMethod === "ManualGCash" ? (
            <div
              className="merchant-checkout-page__gcash-arrangement"
              data-testid="checkout-gcash-arrangement"
            >
              <RadioGroup
                value={gcashArrangement}
                onValueChange={(next) => {
                  const value = next === "transferred" ? "transferred" : "deferred";
                  setGcashArrangement(value);
                  if (value !== "transferred") {
                    setGcashReference("");
                    setGcashReferenceTouched(false);
                  }
                }}
                className="merchant-checkout-page__gcash-radio"
                aria-label={t("orders.gcashArrangement")}
              >
                <div className="merchant-checkout-page__gcash-option">
                  <RadioGroupItem value="deferred" id="gcash-arrangement-deferred" />
                  <Label
                    htmlFor="gcash-arrangement-deferred"
                    className="merchant-checkout-page__gcash-option-label"
                  >
                    {t(gcashDeferredLabelKey(gcashDeferredKind))}
                  </Label>
                </div>
                <div className="merchant-checkout-page__gcash-option">
                  <RadioGroupItem value="transferred" id="gcash-arrangement-transferred" />
                  <Label
                    htmlFor="gcash-arrangement-transferred"
                    className="merchant-checkout-page__gcash-option-label"
                  >
                    {t("orders.gcashAlreadyTransferred")}
                  </Label>
                </div>
              </RadioGroup>

              {gcashArrangement === "transferred" ? (
                <>
                  <div className="merchant-checkout-page__field">
                    <Label
                      htmlFor="gcash-payment-reference"
                      className="merchant-checkout-page__label"
                      required
                    >
                      {t("orders.gcashReferenceLabel")}
                    </Label>
                    <Input
                      id="gcash-payment-reference"
                      value={gcashReference}
                      maxLength={GCASH_PAYMENT_REFERENCE_MAX_LENGTH}
                      autoComplete="off"
                      data-testid="checkout-gcash-reference"
                      aria-invalid={
                        gcashReferenceTouched && !gcashReferenceValidation.ok
                          ? true
                          : undefined
                      }
                      onChange={(event) => setGcashReference(event.target.value)}
                      onBlur={() => setGcashReferenceTouched(true)}
                    />
                    {gcashReferenceTouched && !gcashReferenceValidation.ok ? (
                      <p
                        className="m-0 text-sm text-destructive"
                        data-testid="checkout-gcash-reference-error"
                      >
                        {t(gcashReferenceValidation.messageKey)}
                      </p>
                    ) : null}
                  </div>
                  <Alert
                    tone="info"
                    appearance="soft"
                    className="merchant-checkout-page__notice"
                    data-testid="checkout-gcash-unverified-notice"
                  >
                    <AlertTitle>{t("orders.gcashReferenceUnverifiedTitle")}</AlertTitle>
                    <AlertDescription>
                      {t("orders.gcashReferenceUnverifiedDetail")}
                    </AlertDescription>
                  </Alert>
                </>
              ) : null}
            </div>
          ) : null}
          <p className="merchant-checkout-page__note" data-testid="checkout-partial-fulfillment">
            {t("orders.partialFulfillmentDisclosure")}
          </p>
          {paymentMethod === "Utang" && utangAvailable && utangProjection ? (
            <ExitsCreditAvailability
              className="merchant-checkout-page__utang"
              data-testid="checkout-utang-projection"
              creditLimit={utangProjection.creditLimit}
              availableCredit={utangProjection.availableCredit}
              outstandingBalance={utangProjection.outstandingBalance}
              pendingOrders={utangProjection.pendingOnlineUtangCommitment}
              orderTotal={total}
              labels={{
                available: t("orders.utangAvailable"),
                remainingPercent: t("orders.utangRemainingPercent"),
                creditLimit: t("orders.utangCreditLimit"),
                outstanding: t("orders.utangOutstanding"),
                pending: t("orders.utangPending"),
                orderTotal: t("orders.utangOrderTotal"),
                remainingAfterOrder: t("orders.utangRemainingAfterOrder"),
                insufficientTitle: t("orders.utangInsufficientTitle"),
                insufficientDetail: t("orders.utangInsufficient"),
              }}
            />
          ) : null}
        </section>

        <section className="merchant-checkout-page__section" data-testid="checkout-totals">
          <ExitsCompactOrderSummary
            title={t("orders.orderSummary")}
            productCountLabel={productCountLabel}
            lines={cart.lines.map((line) => ({
              id: line.productId,
              quantity: line.quantity,
              name: line.name,
              unit: line.unitOfMeasure || null,
              amount: Math.round(line.unitPrice * line.quantity * 100) / 100,
            }))}
            subtotalLabel={t("orders.subtotal")}
            subtotal={merchandiseSubtotal}
            deliveryFeeLabel={t("orders.deliveryFeeLabel")}
            deliveryFee={isDelivery ? deliveryFee : null}
            totalLabel={t("orders.total")}
            total={total}
            showTotal={false}
            data-testid="checkout-compact-summary"
          />
          {quoteQuery.data?.distanceExceptionApplied ? (
            <p className="merchant-checkout-page__note" data-testid="checkout-distance-exception">
              {t("customers.delivery.extendedApproved")}
            </p>
          ) : null}
          {storefrontQuery.isSuccess
          && (cartSync.unavailableProductIds.length > 0 || cartSync.overStockLines.length > 0) ? (
            <Alert
              tone="info"
              appearance="soft"
              className="merchant-checkout-page__notice"
              data-testid="checkout-availability-notice"
            >
              <AlertTitle>{t("orders.stockConflictTitle")}</AlertTitle>
              <AlertDescription>
                <p className="m-0">{t("orders.stockConflict")}</p>
                {cartSync.unavailableProductIds.map((productId) => {
                  const line = cart.lines.find((item) => item.productId === productId);
                  return (
                    <p key={productId} className="m-0">
                      {line?.name ?? productId}: {t("orders.availabilityOut")}
                    </p>
                  );
                })}
                {cartSync.overStockLines.map((line) => (
                  <p key={line.productId} className="m-0">
                    {line.name}: {formatQuantityDisplay(line.requested)} / {formatQuantityDisplay(line.available)}
                  </p>
                ))}
              </AlertDescription>
            </Alert>
          ) : null}
        </section>

        {(!selection.canPlace || !selection.branchId)
        && !(scheduleRequired && scheduleComplete)
        && selectedBranch?.onlineOrdersPaused !== true
        && !schedulingDisabledWhileClosed ? (
          <p className="merchant-checkout-page__note" data-testid="checkout-place-unavailable">
            {t(
              fulfillmentBlockerMessage(
                selectedBranch?.onlineOrdersPaused
                  ? "paused"
                  : storefrontQuery.data?.fulfillmentAvailability,
                selection.fulfillmentType,
              ),
            )}
          </p>
        ) : null}
        {selectedBranch?.onlineOrdersPaused ? (
          <p className="merchant-checkout-page__note" data-testid="checkout-paused-notice">
            {t("orders.placePaused")}
          </p>
        ) : null}
        {schedulingDisabledWhileClosed ? (
          <p className="merchant-checkout-page__note" data-testid="checkout-closed-no-scheduling">
            {t("orders.closedNoScheduling")}
          </p>
        ) : null}
      </div>

      <div className="merchant-checkout-page__footer">
        <div className="merchant-checkout-page__total">
          <span className="merchant-checkout-page__total-label">{t("orders.total")}</span>
          <MoneyDisplay amount={total} className="merchant-checkout-page__total-amount" />
        </div>
        <Button
          type="button"
          variant="default"
          tone="primary"
          className="w-full"
          data-testid="place-order"
          disabled={placeDisabled || placeBusy}
          aria-busy={placeBusy || undefined}
          onClick={() => placeOrder()}
        >
          {placeBusy
            ? t("orders.placing")
            : t(scheduleRequired ? "orders.scheduleAndPlaceOrder" : "orders.placeOrder")}
        </Button>
      </div>
    </div>
  );
}

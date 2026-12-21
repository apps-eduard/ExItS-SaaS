import { useEffect, useMemo, useState } from "react";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import {
  getCustomerStorefront,
  sellerWorkspace,
  type CustomerStorefrontProductDto,
} from "@/api/products/pos/pos-customer-orders-client";
import {
  formatQuantityDisplay,
  nextWeightCartQuantityKg,
} from "@/features/customer-ordering/buyer-quantity";
import {
  ExitsCleanList,
  ExitsCleanListRow,
  ExitsCleanListRowMain,
  ExitsCleanListRows,
  ExitsCleanListRowTrailing,
} from "@/components/exits/ExitsCleanList";
import { EmptyState } from "@/components/exits/EmptyState";
import { ExitsPillStepper } from "@/components/exits/ExitsPillStepper";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { MoneyDisplay } from "@/components/exits/MoneyDisplay";
import { PageHeader } from "@/components/exits/PageHeader";
import { ConfirmationDialog } from "@/components/exits/SheetDialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/alert";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import {
  shopCheckoutBlocker,
  shopCheckoutUiMode,
} from "@/features/customer-ordering/checkout-place-readiness";
import { personalStoreDisplayName } from "@/features/customer-ordering/format-personal-store-label";
import { MerchantShopStoreSummary } from "@/features/customer-ordering/MerchantShopStoreSummary";
import { merchantShopPath } from "@/features/customer-ordering/merchant-shop-ui-state";
import {
  ProductSelectionSheetHost,
  type ProductSelectionTarget,
} from "@/features/customer-ordering/ProductSelectionSheetHost";
import { usePersonalMerchantCart } from "@/features/customer-ordering/PersonalMerchantCartProvider";
import { formatShopCartQtyPriceMeta } from "@/features/customer-ordering/shop-cart-line-meta";
import { formatStoreHoursSummary } from "@/features/customer-ordering/store-hours-summary";
import { isKiloStorefrontProduct } from "@/features/customer-ordering/storefront-availability";
import { StorefrontProductThumbnail } from "@/features/customer-ordering/StorefrontProductThumbnail";
import { useCustomerStorefrontRealtime } from "@/features/customer-ordering/useCustomerStorefrontRealtime";
import { useLinkedMerchantShopContext } from "@/features/customer-ordering/useLinkedMerchantShopContext";
import type { PersonalMerchantCartLine } from "@/features/customer-ordering/personal-merchant-cart";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/customer-ordering/merchant-shop-cart.css";

function lineProduct(
  line: PersonalMerchantCartLine,
  loaded: CustomerStorefrontProductDto | undefined,
): CustomerStorefrontProductDto {
  if (loaded) return loaded;
  return {
    productId: line.productId,
    name: line.name,
    sku: line.sku,
    unitOfMeasure: line.unitOfMeasure,
    unitPrice: line.unitPrice,
    isAvailable: true,
    tracksInventory: false,
    availableQuantity: null,
    availabilityStatus: "Untracked",
    hasImage: false,
    imageVersion: null,
    imageSource: "None",
    categoryId: null,
  };
}

/**
 * Dedicated Personal Shopping Cart — focused shell · Clean List · Compact Pill Stepper.
 */
export function MerchantShopCartPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const online = useBrowserOnline();
  const { organizationId = "" } = useParams();
  useCustomerStorefrontRealtime(organizationId || null);
  const { cart, merchandiseSubtotal, setQuantity, clearLines, ensureMerchant } =
    usePersonalMerchantCart();
  const [selection, setSelection] = useState<ProductSelectionTarget | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [tokenReady, setTokenReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await ensurePersonalBuyerPosToken();
      if (!cancelled && result.ok) setTokenReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const merchantContextQuery = useLinkedMerchantShopContext(
    organizationId,
    Boolean(organizationId) && tokenReady && online,
  );

  useEffect(() => {
    if (organizationId) {
      ensureMerchant(
        organizationId,
        merchantContextQuery.data?.organizationDisplayName ?? null,
      );
    }
  }, [
    ensureMerchant,
    merchantContextQuery.data?.organizationDisplayName,
    organizationId,
  ]);

  const workspace = useMemo(
    () => (organizationId ? sellerWorkspace(organizationId, null) : null),
    [organizationId],
  );

  const storefrontQuery = useQuery({
    queryKey: [
      "storefront",
      "cart",
      organizationId,
      merchantContextQuery.data?.businessCustomerId,
    ],
    enabled:
      Boolean(workspace) &&
      tokenReady &&
      online &&
      Boolean(merchantContextQuery.data?.businessCustomerId),
    queryFn: ({ signal }) =>
      getCustomerStorefront(
        workspace!,
        organizationId,
        {
          pageSize: 100,
          platformBusinessCustomerId:
            merchantContextQuery.data!.businessCustomerId ?? undefined,
        },
        signal,
      ),
    meta: { suppressGlobalError: true, operation: "load cart storefront" },
  });

  const storefront = storefrontQuery.data;
  const productsById = useMemo(() => {
    const map = new Map<string, CustomerStorefrontProductDto>();
    for (const product of storefront?.products ?? []) {
      map.set(product.productId, product);
    }
    return map;
  }, [storefront?.products]);

  const selectedBranch = storefront?.branches?.[0] ?? null;

  const checkoutBlock = shopCheckoutBlocker(
    storefront?.branches ?? [],
    storefront?.canCustomerDelivery ?? false,
    storefront?.fulfillmentAvailability,
  );
  const checkoutMode = shopCheckoutUiMode(
    storefront?.branches ?? [],
    storefront?.canCustomerDelivery ?? false,
    storefront?.fulfillmentAvailability,
    selectedBranch,
  );

  const storeName = personalStoreDisplayName(
    storefront?.organizationDisplayName ??
      merchantContextQuery.data?.organizationDisplayName,
  );
  const lineCount = cart.lines.length;
  const hoursLine =
    formatStoreHoursSummary(selectedBranch?.operatingHours ?? null) ??
    t("orders.storeHoursUnknown");
  const canContinue = lineCount > 0 && checkoutMode === "open" && !checkoutBlock;

  const backToShop = () => navigate(merchantShopPath(organizationId));

  const itemCountLabel = `${lineCount} ${
    lineCount === 1 ? t("sell.cartItemSingular") : t("sell.cartItemPlural")
  }`;

  return (
    <div
      className="merchant-shop-cart-page personal-page personal-commerce-page exits-page"
      data-testid="merchant-shop-cart-page"
    >
      <PageHeader
        variant="compact"
        contextual
        title={t("sell.shoppingCartTitle")}
        backTo={merchantShopPath(organizationId)}
        backLabel={t("orders.continueShopping")}
        backTestId="page-header-back-shop-cart"
        actions={
          lineCount > 0 ? (
            <Button
              type="button"
              variant="ghost"
              tone="danger"
              size="sm"
              className="merchant-shop-cart-page__clear font-semibold"
              data-testid="shop-cart-clear"
              onClick={() => setClearConfirmOpen(true)}
            >
              {t("sell.cartClear")}
            </Button>
          ) : null
        }
      />

      <PersonalTopBarExtension data-testid="shop-cart-heading-bar">
        <MerchantShopStoreSummary
          storeName={storeName || t("personal.shopLink")}
          branchName={selectedBranch?.name}
          itemCountLabel={itemCountLabel}
          icon={ShoppingCart}
          data-testid="shop-cart-heading"
          countTestId="shop-cart-item-count"
        />
      </PersonalTopBarExtension>

      <div className="merchant-shop-cart-page__scroll" data-testid="shop-cart-scroll">
        {lineCount === 0 ? (
          <EmptyState
            align="center"
            appearance="clean"
            icon={<ShoppingCart className="size-5" strokeWidth={1.75} />}
            title={t("orders.cartEmptyTitle")}
            detail={t("orders.cartEmptyDetail")}
            action={
              <Button type="button" variant="default" tone="primary" onClick={backToShop}>
                {t("orders.continueShopping")}
              </Button>
            }
          />
        ) : (
          <ExitsCleanList ownInlineInset={false} data-testid="shop-cart-list">
            <ExitsCleanListRows>
              {cart.lines.map((line) => {
                const product = lineProduct(line, productsById.get(line.productId));
                const kilo = isKiloStorefrontProduct(product);
                const qtyLabel = formatQuantityDisplay(line.quantity);
                const amount = Math.round(line.unitPrice * line.quantity * 100) / 100;
                const atStockCap =
                  product.tracksInventory &&
                  product.availableQuantity != null &&
                  line.quantity >= product.availableQuantity - 1e-9;

                return (
                  <ExitsCleanListRow
                    key={line.productId}
                    data-testid={`shop-cart-line-${line.productId}`}
                  >
                    <div className="merchant-shop-cart-page__thumb" aria-hidden>
                      <StorefrontProductThumbnail
                        workspace={workspace}
                        sellerOrganizationId={organizationId}
                        product={product}
                      />
                    </div>
                    <ExitsCleanListRowMain
                      title={line.name}
                      meta={
                        <>
                          <MoneyDisplay
                            amount={amount}
                            className="merchant-shop-cart-page__price"
                          />
                          <span className="merchant-shop-cart-page__unit-meta">
                            {formatShopCartQtyPriceMeta(
                              line.unitOfMeasure,
                              line.quantity,
                              line.unitPrice,
                            )}
                          </span>
                        </>
                      }
                    />
                    <ExitsCleanListRowTrailing>
                      <div className="merchant-shop-cart-page__trailing">
                        <ExitsTooltip content={t("sell.cartRemoveLine")} placement="top">
                          <Button
                            type="button"
                            variant="ghost"
                            tone="danger"
                            size="icon"
                            shape="pill"
                            className="merchant-shop-cart-page__remove"
                            aria-label={t("sell.cartRemoveLine")}
                            data-testid={`shop-cart-remove-${line.productId}`}
                            onClick={() => setQuantity(product, 0)}
                          >
                            <Trash2 className="size-4" strokeWidth={2} aria-hidden />
                          </Button>
                        </ExitsTooltip>
                        <ExitsPillStepper
                          size="compact"
                          value={qtyLabel}
                          decreaseLabel={t("sell.cartDecrease")}
                          increaseLabel={t("sell.cartIncrease")}
                          valueClickLabel={
                            kilo ? t("sell.weightEditTitle") : t("sell.quantityEditTitle")
                          }
                          incrementDisabled={atStockCap}
                          onDecrement={() =>
                            setQuantity(
                              product,
                              kilo
                                ? nextWeightCartQuantityKg(line.quantity, -1)
                                : Math.max(0, line.quantity - 1),
                            )
                          }
                          onIncrement={() =>
                            setQuantity(
                              product,
                              kilo
                                ? nextWeightCartQuantityKg(line.quantity, 1)
                                : line.quantity + 1,
                            )
                          }
                          onValueClick={() =>
                            setSelection({
                              product,
                              kind: kilo ? "weight" : "quantity",
                            })
                          }
                          testId={`shop-cart-stepper-${line.productId}`}
                        />
                      </div>
                    </ExitsCleanListRowTrailing>
                  </ExitsCleanListRow>
                );
              })}
            </ExitsCleanListRows>
          </ExitsCleanList>
        )}

        {lineCount > 0 && checkoutMode === "schedule" ? (
          <Alert
            tone="info"
            appearance="soft"
            className="merchant-shop-cart-page__notice"
            data-testid="shop-cart-hours-alert"
          >
            <AlertTitle>{t("orders.storeCurrentlyClosed")}</AlertTitle>
            <AlertDescription>
              <p className="m-0">{hoursLine}</p>
              <p className="m-0">{t("orders.closedStillAccepting")}</p>
            </AlertDescription>
          </Alert>
        ) : null}
        {lineCount > 0 && checkoutMode === "closed" ? (
          <Alert
            tone="info"
            appearance="soft"
            className="merchant-shop-cart-page__notice"
            data-testid="shop-cart-hours-alert"
          >
            <AlertTitle>{t("orders.storeCurrentlyClosed")}</AlertTitle>
            <AlertDescription>
              <p className="m-0">{hoursLine}</p>
              <p className="m-0">{t("orders.closedNoScheduling")}</p>
            </AlertDescription>
          </Alert>
        ) : null}
        {lineCount > 0 && checkoutMode === "paused" ? (
          <Alert
            tone="info"
            appearance="soft"
            className="merchant-shop-cart-page__notice"
            data-testid="shop-cart-paused-alert"
          >
            <AlertTitle>{t("orders.shopPausedTitle")}</AlertTitle>
            <AlertDescription>{t("orders.placePaused")}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      {lineCount > 0 ? (
        <div className="merchant-shop-cart-page__footer" data-testid="shop-cart-footer">
          <div className="merchant-shop-cart-page__total">
            <span className="merchant-shop-cart-page__total-label">{t("sell.cartTotalLabel")}</span>
            <MoneyDisplay
              amount={merchandiseSubtotal}
              className="merchant-shop-cart-page__total-amount"
            />
          </div>
          {checkoutMode === "open" ? (
            <Button
              type="button"
              variant="default"
              tone="primary"
              className="w-full"
              disabled={!canContinue}
              data-testid="shop-cart-checkout"
              onClick={() =>
                navigate(`/personal/linked-merchants/${organizationId}/shop/checkout`)
              }
            >
              {t("sell.continueToPayment")}
            </Button>
          ) : null}
          {checkoutMode === "schedule" ? (
            <Button
              type="button"
              variant="default"
              tone="primary"
              className="w-full"
              data-testid="shop-cart-schedule"
              onClick={() =>
                navigate(
                  `/personal/linked-merchants/${organizationId}/shop/checkout?schedule=1`,
                )
              }
            >
              {t("orders.scheduleAndCheckout")}
            </Button>
          ) : null}
          {(checkoutMode === "closed" ||
            checkoutMode === "paused" ||
            checkoutMode === "blocked") && (
            <Button
              type="button"
              variant="outline"
              tone="neutral"
              className="w-full"
              data-testid="shop-cart-continue-shopping"
              onClick={backToShop}
            >
              {t("orders.continueShopping")}
            </Button>
          )}
          {checkoutMode === "open" && !canContinue && checkoutBlock ? (
            <p className="merchant-shop-cart-page__hint" data-testid="shop-checkout-blocked">
              {t(checkoutBlock)}
            </p>
          ) : null}
        </div>
      ) : null}

      <ProductSelectionSheetHost
        target={selection}
        workspace={workspace}
        sellerOrganizationId={organizationId}
        initialValue={
          selection
            ? (cart.lines.find((l) => l.productId === selection.product.productId)
                ?.quantity ?? 0)
            : 0
        }
        onConfirm={(product, value) => {
          setQuantity(product, value);
          setSelection(null);
        }}
        onOpenChange={(open) => {
          if (!open) setSelection(null);
        }}
      />

      <ConfirmationDialog
        open={clearConfirmOpen}
        title={t("sell.cartClearTitle")}
        detail={t("sell.cartClearDetail")}
        confirmLabel={t("sell.cartClearConfirm")}
        cancelLabel={t("sell.cancel")}
        onCancel={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          clearLines();
          setClearConfirmOpen(false);
        }}
      />
    </div>
  );
}

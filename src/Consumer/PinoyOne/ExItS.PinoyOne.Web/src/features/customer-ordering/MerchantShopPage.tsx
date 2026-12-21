import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { RefreshCw, ShoppingCart, Users, WifiOff } from "lucide-react";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";
import {
  getCustomerStorefront,
  isCustomerOrderingUnavailable,
  sellerWorkspace,
} from "@/api/products/pos/pos-customer-orders-client";
import { ActionTileGrid } from "@/components/exits/ActionTileGrid";
import { CountBadge } from "@/components/exits/CountChip";
import { EmptyState } from "@/components/exits/EmptyState";
import { ErrorState } from "@/components/exits/ErrorState";
import { ExitsExpandableSearch } from "@/components/exits/ExitsExpandableSearch";
import { ExitsFilterTabs } from "@/components/exits/ExitsFilterTabs";
import {
  ExitsFloatingCartBar,
  ExitsFloatingCartClearance,
} from "@/components/exits/ExitsFloatingCartBar";
import { productGridGapStyle } from "@/components/exits/ExitsProductCard";
import { ExitsTooltip } from "@/components/exits/ExitsTooltip";
import { PRODUCT_CARD_GRID_GAP_PX } from "@/design-system/locks/product-card-global-default";
import { LoadingSkeleton } from "@/components/exits/FoundationStates";
import { PageHeader } from "@/components/exits/PageHeader";
import { Button } from "@/components/shadcn/button";
import { useBrowserOnline } from "@/connectivity/browser-online";
import { OrderingUnavailablePanel } from "@/features/customer-ordering/OrderingUnavailablePanel";
import { PersonalStoreIdentityCard } from "@/features/customer-ordering/PersonalStoreIdentity";
import { usePersonalMerchantCart } from "@/features/customer-ordering/PersonalMerchantCartProvider";
import { CommerceLoadMore } from "@/features/customer-ordering/personal-commerce-ui";
import {
  merchantShopCartPath,
  readMerchantShopUiState,
  writeMerchantShopUiState,
} from "@/features/customer-ordering/merchant-shop-ui-state";
import {
  ProductSelectionSheetHost,
  type ProductSelectionTarget,
} from "@/features/customer-ordering/ProductSelectionSheetHost";
import { StoreProductCard } from "@/features/customer-ordering/StoreProductCard";
import { PersonalTopBarExtension } from "@/features/personal/PersonalTopBarExtension";
import {
  canIncrementStorefrontQuantity,
  isKiloStorefrontProduct,
} from "@/features/customer-ordering/storefront-availability";
import {
  personalCustomerRelationshipLabel,
  personalStoreDisplayName,
} from "@/features/customer-ordering/format-personal-store-label";
import { useCustomerStorefrontRealtime } from "@/features/customer-ordering/useCustomerStorefrontRealtime";
import { useLinkedMerchantShopContext } from "@/features/customer-ordering/useLinkedMerchantShopContext";
import { useLinkedMerchantsOrderingProbes } from "@/features/customer-ordering/useLinkedMerchantsOrderingProbes";
import { normalizePublicBranchId } from "@/features/store/business-qr-url";
import { peekStoreAcquisitionIntent } from "@/features/store/store-acquisition";
import { useI18n } from "@/i18n/I18nProvider";
import { personalPageBackNav } from "@/navigation/page-back-nav";
import { useSession } from "@/session/SessionProvider";
import "@/components/exits/exits-product-card.css";

const STOREFRONT_PAGE_SIZE = 40;

export function MerchantShopPage() {
  const { t } = useI18n();
  const { session } = useSession();
  const navigate = useNavigate();
  const online = useBrowserOnline();
  const { organizationId = "" } = useParams();
  const [searchParams] = useSearchParams();
  useCustomerStorefrontRealtime(organizationId || null);
  const {
    cart,
    merchandiseSubtotal,
    ensureMerchant,
    increment,
    setQuantity,
    quantityOf,
    itemCount,
  } = usePersonalMerchantCart();
  const [selection, setSelection] = useState<ProductSelectionTarget | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const restoredUi = useMemo(
    () => (organizationId ? readMerchantShopUiState(organizationId) : null),
    [organizationId],
  );

  const [search, setSearch] = useState(() => restoredUi?.search ?? "");
  const [debounced, setDebounced] = useState(() => restoredUi?.search.trim() ?? "");
  const lockedBranchId = useMemo(() => {
    const fromQuery = normalizePublicBranchId(searchParams.get("branchId"));
    if (fromQuery) {
      return fromQuery;
    }
    return peekStoreAcquisitionIntent()?.branchId ?? null;
  }, [searchParams]);
  const [branchId, setBranchId] = useState<string | null>(() => lockedBranchId);
  const [categoryId, setCategoryId] = useState(() => restoredUi?.categoryId ?? "all");
  const [tokenReady, setTokenReady] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  useEffect(() => {
    if (lockedBranchId) {
      setBranchId(lockedBranchId);
    }
  }, [lockedBranchId]);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebounced(search.trim()), 250);
    return () => window.clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    if (!organizationId || !restoredUi?.scrollY) return;
    const frame = window.requestAnimationFrame(() => {
      const scroller = document.querySelector(
        '[data-testid="personal-shell-scroll"]',
      ) as HTMLElement | null;
      if (scroller) {
        scroller.scrollTop = restoredUi.scrollY;
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [organizationId, restoredUi?.scrollY]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result = await ensurePersonalBuyerPosToken();
      if (cancelled) return;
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

  const workspace = useMemo(
    () => (organizationId ? sellerWorkspace(organizationId, branchId) : null),
    [organizationId, branchId],
  );
  const merchantContextQuery = useLinkedMerchantShopContext(organizationId, Boolean(organizationId));
  const platformBusinessCustomerId = merchantContextQuery.data?.businessCustomerId;

  const query = useInfiniteQuery({
    queryKey: ["storefront", organizationId, branchId, debounced, categoryId, platformBusinessCustomerId],
    enabled: Boolean(workspace) && tokenReady && online && Boolean(platformBusinessCustomerId),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getCustomerStorefront(
        workspace!,
        organizationId,
        {
          search: debounced || undefined,
          categoryId: categoryId === "all" ? undefined : categoryId,
          fulfillmentBranchId: branchId ?? undefined,
          page: pageParam,
          pageSize: STOREFRONT_PAGE_SIZE,
          platformBusinessCustomerId: platformBusinessCustomerId ?? undefined,
        },
        signal,
      ),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.pageSize;
      return loaded < lastPage.productTotalCount ? lastPage.page + 1 : undefined;
    },
    meta: { suppressGlobalError: true, operation: "load merchant storefront" },
  });
  const storefront = query.data?.pages[0] ?? null;
  const products = useMemo(
    () => query.data?.pages.flatMap((page) => page.products) ?? [],
    [query.data?.pages],
  );
  const orderingUnavailable =
    (query.isError && isCustomerOrderingUnavailable(query.error)) ||
    (storefront !== null && !storefront.canCustomerOrder);
  const { byOrganizationId } = useLinkedMerchantsOrderingProbes(
    organizationId
      ? [
          {
            organizationId,
            platformBusinessCustomerId: platformBusinessCustomerId ?? null,
          },
        ]
      : [],
    tokenReady && Boolean(organizationId) && online && Boolean(platformBusinessCustomerId),
  );
  const orderingProbe = byOrganizationId.get(organizationId);

  useEffect(() => {
    if (storefront) {
      ensureMerchant(storefront.organizationId, storefront.organizationDisplayName);
      if (lockedBranchId) {
        // Branch QR / ?branchId= must keep exact branch — never silently fall back.
        return;
      }
      if (!branchId && storefront.branches.length > 0) {
        setBranchId(storefront.branches[0].branchId);
      }
    }
  }, [storefront, ensureMerchant, branchId, lockedBranchId]);

  const lockedBranchMissing =
    Boolean(lockedBranchId) &&
    Boolean(storefront) &&
    !storefront!.branches.some((b) => b.branchId.toLowerCase() === lockedBranchId);

  const pageShell =
    "personal-page personal-commerce-page merchant-shop-page exits-page flex min-w-0 flex-col";
  const storeName = personalStoreDisplayName(
    storefront?.organizationDisplayName ?? merchantContextQuery.data?.organizationDisplayName,
  );
  const relationshipLabel = personalCustomerRelationshipLabel(
    merchantContextQuery.data?.customerDisplayName,
    session?.displayName,
  );

  const openCart = () => {
    if (!organizationId) return;
    const scroller = document.querySelector(
      '[data-testid="personal-shell-scroll"]',
    ) as HTMLElement | null;
    writeMerchantShopUiState(organizationId, {
      search,
      categoryId,
      scrollY: scroller?.scrollTop ?? 0,
    });
    navigate(merchantShopCartPath(organizationId));
  };

  const cartAction = (
    <ExitsTooltip content={t("sell.cartLabel")} placement="bottom">
      <span className="merchant-shop-cart-action">
        <Button
          type="button"
          size="icon"
          shape="pill"
          variant="ghost"
          tone="neutral"
          aria-label={t("sell.cartLabel")}
          data-testid="merchant-shop-cart-action"
          onClick={openCart}
        >
          <ShoppingCart className="size-[1.125rem]" aria-hidden strokeWidth={2} />
        </Button>
        <CountBadge count={itemCount} size="sm" overlay hideZero tone="primary" />
      </span>
    </ExitsTooltip>
  );

  function shopPageHeader(title = storeName || t("personal.shopLink"), withCart = false) {
    return (
      <PageHeader
        variant="compact"
        contextual
        title={title}
        backTo={personalPageBackNav.merchants.to}
        backLabel={t(personalPageBackNav.merchants.labelKey)}
        backTestId="page-header-back-merchant-shop"
        actions={withCart ? cartAction : undefined}
      />
    );
  }

  function shopIdentity(canCustomerOrder: boolean, orderingPending = false) {
    if (!storeName) {
      return null;
    }
    return (
      <PersonalStoreIdentityCard
        storeName={storeName}
        relationshipLabel={relationshipLabel}
        canCustomerOrder={canCustomerOrder}
        orderingPending={orderingPending}
        headingLevel="h2"
      />
    );
  }

  if (!tokenReady && !tokenError) {
    return (
      <div className={pageShell}>
        {shopPageHeader(t("personal.shopLink"))}
        <LoadingSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className={pageShell}>
        {shopPageHeader(t("personal.shopLink"))}
        <ErrorState title={t("orders.error")} detail={tokenError} />
      </div>
    );
  }

  if (!online) {
    return (
      <div className={pageShell} data-testid="merchant-shop-offline">
        {shopPageHeader()}
        {shopIdentity(false, Boolean(orderingProbe?.pending))}
        <section
          className="pc-commerce-status exits-animate-panel"
          data-testid="merchant-shop-offline-panel"
        >
          <span
            className="pc-commerce-status__icon-wrap pc-commerce-status__icon-wrap--offline"
            aria-hidden
          >
            <WifiOff className="pc-commerce-status__icon" />
          </span>
          <EmptyState
            variant="setup"
            align="center"
            icon={<Users className="size-5" strokeWidth={1.75} />}
            title={t("offline.internetRequiredTitle")}
            detail={t("offline.internetRequiredDetail")}
          />
        </section>
      </div>
    );
  }

  if (
    merchantContextQuery.isLoading ||
    query.isLoading ||
    (tokenReady && online && !platformBusinessCustomerId && !merchantContextQuery.isError)
  ) {
    return (
      <div className={pageShell}>
        {shopPageHeader()}
        {shopIdentity(
          Boolean(orderingProbe?.resolved && orderingProbe.canCustomerOrder),
          !orderingProbe || orderingProbe.pending || merchantContextQuery.isLoading,
        )}
        <LoadingSkeleton label={t("loading.label")} />
      </div>
    );
  }

  if (
    orderingUnavailable ||
    (!platformBusinessCustomerId && merchantContextQuery.isFetched) ||
    (orderingProbe?.resolved === true && !orderingProbe.canCustomerOrder)
  ) {
    return (
      <div className={pageShell} data-testid="merchant-shop-unavailable">
        {shopPageHeader()}
        <OrderingUnavailablePanel
          storeName={storeName || t("personal.shopLink")}
          relationshipLabel={relationshipLabel}
          statementTo={merchantContextQuery.data?.statementTo}
        />
      </div>
    );
  }

  if (query.isError || !storefront) {
    return (
      <div className={pageShell} data-testid="merchant-shop-error">
        {shopPageHeader()}
        {shopIdentity(
          Boolean(orderingProbe?.resolved && orderingProbe.canCustomerOrder),
          !orderingProbe || orderingProbe.pending,
        )}
        <ErrorState
          title={t("orders.error")}
          detail={query.error instanceof Error ? query.error.message : t("error.detail")}
        />
        <div className="exits-animate-toolbar">
          <ActionTileGrid
            tiles={[
              {
                key: "retry",
                label: t("orders.retry"),
                icon: RefreshCw,
                onClick: () => void query.refetch(),
              },
            ]}
          />
        </div>
      </div>
    );
  }

  if (lockedBranchMissing) {
    return (
      <div className={pageShell} data-testid="merchant-shop-branch-missing">
        {shopPageHeader()}
        {shopIdentity(storefront.canCustomerOrder)}
        <ErrorState
          title={t("orders.branchUnavailableTitle")}
          detail={t("orders.branchUnavailableDetail")}
        />
      </div>
    );
  }

  const selectedBranch =
    storefront.branches.find((branch) => branch.branchId === branchId) ??
    storefront.branches[0] ??
    null;
  const showFloatingCart = cart.lines.length > 0;

  const categoryItems = [
    {
      value: "all",
      label: t("sell.categoryAll"),
      testId: "sell-category-all",
    },
    ...storefront.categories.map((category) => ({
      value: category.categoryId,
      label: category.name,
      testId: `sell-category-${category.categoryId}`,
    })),
  ];

  return (
    <div className={`${pageShell} merchant-shop-page--floor`} data-testid="merchant-shop-page">
      <PageHeader
        variant="compact"
        contextual
        title={storeName || t("personal.shopLink")}
        subtitle={selectedBranch?.name}
        backTo={personalPageBackNav.merchants.to}
        backLabel={t(personalPageBackNav.merchants.labelKey)}
        backTestId="page-header-back-merchant-shop"
        actions={cartAction}
      />

      <PersonalTopBarExtension
        className="merchant-shop-sticky"
        data-testid="merchant-shop-sticky-chrome"
      >
        <div className="merchant-shop-sticky__search min-w-0">
          <ExitsExpandableSearch
            layoutGroupId="merchant-shop"
            collapsedWidth="100%"
            value={search}
            onValueChange={setSearch}
            expanded={searchOpen}
            onExpandedChange={setSearchOpen}
            label={t("sell.searchLabel")}
            placeholder={t("sell.searchPlaceholder")}
            searchAriaLabel={t("sell.searchLabel")}
            clearAriaLabel={t("personal.todo.searchClear")}
            closeAriaLabel={t("personal.todo.searchClose")}
            data-testid="shop-product-search"
          />
        </div>
        {storefront.branches.length > 1 && !lockedBranchId ? (
          <div className="merchant-shop-sticky__branch">
            <label className="pc-field">
              <span className="pc-field__label">{t("orders.branch")}</span>
              <select
                className="pc-field__control"
                data-testid="shop-branch-select"
                value={branchId ?? ""}
                onChange={(event) => setBranchId(event.target.value || null)}
              >
                {storefront.branches.map((branch) => (
                  <option key={branch.branchId} value={branch.branchId}>
                    {branch.name}
                    {branch.onlineOrdersPaused ? ` (${t("orders.paused")})` : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
        <ExitsFilterTabs
          appearance="soft-solid"
          shape="pill"
          size="md"
          widthMode="content"
          value={categoryId}
          onValueChange={setCategoryId}
          aria-label={t("sell.categoriesLabel")}
          testId="sell-categories"
          items={categoryItems}
        />
      </PersonalTopBarExtension>

      <div className="merchant-shop-floor" data-testid="shop-order-floor">
        <div className="merchant-shop-floor__layout flex min-h-0 min-w-0 flex-1 flex-col">
          <section className="merchant-shop-floor__browse min-h-0 min-w-0 flex-1">
            <div
              className="exits-product-grid merchant-shop-floor__products"
              data-testid="storefront-products"
              style={productGridGapStyle(PRODUCT_CARD_GRID_GAP_PX)}
            >
              {products.length === 0 ? (
                <div className="col-span-full">
                  <EmptyState
                    align="center"
                    appearance="clean"
                    icon={<Users className="size-5" strokeWidth={1.75} />}
                    title={t("orders.noProductsTitle")}
                    detail={t("orders.noProductsDetail")}
                  />
                </div>
              ) : (
                products.map((product) => {
                  const qty = quantityOf(product.productId);
                  const kilo = isKiloStorefrontProduct(product);
                  const canAdd = kilo
                    ? product.isAvailable &&
                      product.unitPrice > 0 &&
                      (!product.tracksInventory || (product.availableQuantity ?? 0) > 0 || qty > 0)
                    : canIncrementStorefrontQuantity(product, qty);
                  return (
                    <StoreProductCard
                      key={product.productId}
                      product={product}
                      workspace={workspace}
                      sellerOrganizationId={organizationId}
                      quantity={qty}
                      canAdd={canAdd}
                      onAdd={() => {
                        // Weighted → Add Weight sheet. Regular units → direct +1 (no sheet).
                        if (kilo) {
                          setSelection({ product, kind: "weight" });
                          return;
                        }
                        increment(product);
                      }}
                      t={t}
                    />
                  );
                })
              )}
              {query.hasNextPage ? (
                <div className="col-span-full">
                  <CommerceLoadMore
                    label={t("inventory.loadMore")}
                    loadingLabel={t("loading.label")}
                    busy={query.isFetchingNextPage}
                    testId="storefront-load-more"
                    onClick={() => void query.fetchNextPage()}
                  />
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </div>

      {showFloatingCart ? (
        <>
          <ExitsFloatingCartClearance />
          <ExitsFloatingCartBar
            itemCount={itemCount}
            total={merchandiseSubtotal}
            itemLabel={`${itemCount} ${
              itemCount === 1 ? t("sell.cartItemSingular") : t("sell.cartItemPlural")
            }`}
            actionLabel={t("sell.floatingCartView")}
            onOpen={openCart}
            testId="shop-floating-cart"
          />
        </>
      ) : null}

      <ProductSelectionSheetHost
        target={selection}
        workspace={workspace}
        sellerOrganizationId={organizationId}
        initialValue={selection ? quantityOf(selection.product.productId) : 0}
        onConfirm={(product, value) => {
          setQuantity(product, value);
          setSelection(null);
        }}
        onOpenChange={(open) => {
          if (!open) setSelection(null);
        }}
      />
    </div>
  );
}

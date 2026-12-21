import type {
  CustomerStorefrontDto,
  CustomerStorefrontProductDto,
} from "@/api/products/pos/pos-customer-orders-client";
import type { PersonalMerchantCartLine } from "@/features/customer-ordering/personal-merchant-cart";

/** POS MaxPageSize — keep in sync with Application PosPagination.MaxPageSize. */
export const CHECKOUT_STOREFRONT_PAGE_SIZE = 100;
const CHECKOUT_STOREFRONT_MAX_PAGES = 20;

export type CheckoutCartProductResolution = {
  productsById: Map<string, CustomerStorefrontProductDto>;
  missingProductIds: string[];
  pagesLoaded: number;
  storefront: CustomerStorefrontDto | null;
};

/**
 * Page the customer storefront until every cart product id is resolved (or pages are exhausted).
 * Avoids checkout pageSize:1 / incomplete first-page stock and price reads.
 */
export async function resolveCheckoutCartProducts(input: {
  cartLines: PersonalMerchantCartLine[];
  loadPage: (page: number, pageSize: number) => Promise<CustomerStorefrontDto>;
  pageSize?: number;
  maxPages?: number;
}): Promise<CheckoutCartProductResolution> {
  const needed = new Set(input.cartLines.map((line) => line.productId));
  const productsById = new Map<string, CustomerStorefrontProductDto>();
  const pageSize = input.pageSize ?? CHECKOUT_STOREFRONT_PAGE_SIZE;
  const maxPages = input.maxPages ?? CHECKOUT_STOREFRONT_MAX_PAGES;
  let pagesLoaded = 0;
  let storefront: CustomerStorefrontDto | null = null;
  let totalCount = Number.POSITIVE_INFINITY;

  while (pagesLoaded < maxPages && needed.size > 0 && pagesLoaded * pageSize < totalCount) {
    const page = pagesLoaded + 1;
    const dto = await input.loadPage(page, pageSize);
    storefront = dto;
    totalCount = dto.productTotalCount ?? dto.products.length;
    pagesLoaded += 1;
    for (const product of dto.products) {
      productsById.set(product.productId, product);
      needed.delete(product.productId);
    }
    if (dto.products.length === 0) break;
  }

  return {
    productsById,
    missingProductIds: [...needed],
    pagesLoaded,
    storefront,
  };
}

export type CheckoutPriceChange = {
  productId: string;
  name: string;
  previousUnitPrice: number;
  currentUnitPrice: number;
};

export type CheckoutCartSyncResult = {
  merchandiseSubtotal: number;
  priceChanges: CheckoutPriceChange[];
  unavailableProductIds: string[];
  overStockLines: Array<{ productId: string; name: string; requested: number; available: number }>;
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Compare cart snapshot prices/qty against authoritative storefront products. */
export function syncCheckoutCartAgainstProducts(
  cartLines: PersonalMerchantCartLine[],
  productsById: Map<string, CustomerStorefrontProductDto>,
): CheckoutCartSyncResult {
  const priceChanges: CheckoutPriceChange[] = [];
  const unavailableProductIds: string[] = [];
  const overStockLines: CheckoutCartSyncResult["overStockLines"] = [];
  let merchandiseSubtotal = 0;

  for (const line of cartLines) {
    const product = productsById.get(line.productId);
    if (!product || !product.isAvailable || product.unitPrice <= 0) {
      unavailableProductIds.push(line.productId);
      continue;
    }
    if (Math.abs(product.unitPrice - line.unitPrice) > 1e-9) {
      priceChanges.push({
        productId: line.productId,
        name: product.name || line.name,
        previousUnitPrice: line.unitPrice,
        currentUnitPrice: product.unitPrice,
      });
    }
    if (
      product.tracksInventory
      && product.availableQuantity != null
      && line.quantity > product.availableQuantity + 1e-9
    ) {
      overStockLines.push({
        productId: line.productId,
        name: product.name || line.name,
        requested: line.quantity,
        available: product.availableQuantity,
      });
    }
    merchandiseSubtotal += roundMoney(product.unitPrice * line.quantity);
  }

  return {
    merchandiseSubtotal: roundMoney(merchandiseSubtotal),
    priceChanges,
    unavailableProductIds,
    overStockLines,
  };
}

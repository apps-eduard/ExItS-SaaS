import { describe, expect, it, vi } from "vitest";
import {
  resolveCheckoutCartProducts,
  syncCheckoutCartAgainstProducts,
} from "@/features/customer-ordering/checkout-cart-products";
import type { CustomerStorefrontDto, CustomerStorefrontProductDto } from "@/api/products/pos/pos-customer-orders-client";

function product(
  partial: Partial<CustomerStorefrontProductDto> & Pick<CustomerStorefrontProductDto, "productId">,
): CustomerStorefrontProductDto {
  return {
    productId: partial.productId,
    name: partial.name ?? "Item",
    sku: null,
    categoryId: null,
    unitOfMeasure: "pc",
    unitPrice: partial.unitPrice ?? 10,
    isAvailable: partial.isAvailable ?? true,
    tracksInventory: partial.tracksInventory ?? false,
    availableQuantity: partial.availableQuantity ?? null,
    availabilityStatus: "Untracked",
    hasImage: false,
    imageVersion: null,
    imageSource: "None",
    ...partial,
  };
}

function page(
  products: CustomerStorefrontProductDto[],
  totalCount: number,
  pageNumber: number,
): CustomerStorefrontDto {
  return {
    organizationId: "org",
    organizationDisplayName: "Store",
    canCustomerOrder: true,
    canCustomerDelivery: false,
    categories: [],
    products,
    productTotalCount: totalCount,
    page: pageNumber,
    pageSize: 100,
    fulfillmentAvailability: "ready",
    branches: [],
  };
}

describe("checkout cart products", () => {
  it("pages until all cart product ids are resolved", async () => {
    const loadPage = vi
      .fn()
      .mockResolvedValueOnce(page([product({ productId: "a", unitPrice: 5 })], 2, 1))
      .mockResolvedValueOnce(page([product({ productId: "b", unitPrice: 7 })], 2, 2));

    const result = await resolveCheckoutCartProducts({
      cartLines: [
        { productId: "a", name: "A", sku: null, unitOfMeasure: "pc", unitPrice: 5, quantity: 1 },
        { productId: "b", name: "B", sku: null, unitOfMeasure: "pc", unitPrice: 7, quantity: 2 },
      ],
      loadPage,
      pageSize: 1,
      maxPages: 5,
    });

    expect(result.missingProductIds).toEqual([]);
    expect(result.productsById.get("a")?.unitPrice).toBe(5);
    expect(result.productsById.get("b")?.unitPrice).toBe(7);
    expect(loadPage).toHaveBeenCalledTimes(2);
  });

  it("detects price changes, unavailable lines, and over-stock", () => {
    const products = new Map([
      ["a", product({ productId: "a", name: "A", unitPrice: 12, tracksInventory: true, availableQuantity: 1 })],
      ["b", product({ productId: "b", name: "B", unitPrice: 0, isAvailable: false })],
    ]);
    const sync = syncCheckoutCartAgainstProducts(
      [
        { productId: "a", name: "A", sku: null, unitOfMeasure: "pc", unitPrice: 10, quantity: 2 },
        { productId: "b", name: "B", sku: null, unitOfMeasure: "pc", unitPrice: 5, quantity: 1 },
        { productId: "c", name: "C", sku: null, unitOfMeasure: "kg", unitPrice: 9, quantity: 0.5 },
      ],
      products,
    );
    expect(sync.priceChanges).toEqual([
      { productId: "a", name: "A", previousUnitPrice: 10, currentUnitPrice: 12 },
    ]);
    expect(sync.overStockLines[0]?.productId).toBe("a");
    expect(sync.unavailableProductIds).toEqual(["b", "c"]);
    expect(sync.merchandiseSubtotal).toBe(24);
  });

  it("keeps weighted quantity precision in subtotal", () => {
    const products = new Map([
      [ "rice", product({ productId: "rice", unitPrice: 50, name: "Rice" }) ],
    ]);
    const sync = syncCheckoutCartAgainstProducts(
      [
        {
          productId: "rice",
          name: "Rice",
          sku: null,
          unitOfMeasure: "kg",
          unitPrice: 50,
          quantity: 1.25,
        },
      ],
      products,
    );
    expect(sync.merchandiseSubtotal).toBe(62.5);
  });
});

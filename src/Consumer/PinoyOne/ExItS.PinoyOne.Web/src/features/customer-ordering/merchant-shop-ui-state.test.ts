import { beforeEach, describe, expect, it } from "vitest";
import {
  clearMerchantShopUiState,
  merchantShopCartPath,
  merchantShopPath,
  readMerchantShopUiState,
  writeMerchantShopUiState,
} from "@/features/customer-ordering/merchant-shop-ui-state";

describe("merchant-shop-ui-state", () => {
  const orgId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

  beforeEach(() => {
    clearMerchantShopUiState(orgId);
  });

  it("round-trips search, category, and scroll", () => {
    writeMerchantShopUiState(orgId, {
      search: "mango",
      categoryId: "produce",
      scrollY: 240,
    });
    expect(readMerchantShopUiState(orgId)).toEqual({
      search: "mango",
      categoryId: "produce",
      scrollY: 240,
    });
  });

  it("builds cart and shop paths", () => {
    expect(merchantShopPath(orgId)).toBe(
      `/personal/linked-merchants/${orgId}/shop`,
    );
    expect(merchantShopCartPath(orgId)).toBe(
      `/personal/linked-merchants/${orgId}/shop/cart`,
    );
  });
});

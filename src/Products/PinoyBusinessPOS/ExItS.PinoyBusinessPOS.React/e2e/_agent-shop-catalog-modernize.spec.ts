import { expect, test, type Page } from "@playwright/test";
import {
  clientNavigate,
  E2E_BRANCH_ID,
  E2E_PERSONAL_USER_ID,
  mockPersonalSession,
  signInAsPersonal,
} from "./mock-bound-session";

const SELLER_ORG = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const BC_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const PRODUCT_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const CATEGORY_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

function storefrontBody() {
  return {
    organizationId: SELLER_ORG,
    organizationDisplayName: "Alpha Market",
    canCustomerOrder: true,
    canCustomerDelivery: true,
    categories: [{ categoryId: CATEGORY_ID, name: "Grocery" }],
    products: [
      {
        productId: PRODUCT_ID,
        name: "Rice 1kg",
        sku: "RICE",
        unitOfMeasure: "pc",
        categoryId: CATEGORY_ID,
        unitPrice: 55,
        isAvailable: true,
        tracksInventory: true,
        availableQuantity: 10,
        availabilityStatus: "InStock",
        hasImage: false,
        imageVersion: null,
        imageSource: "None",
      },
      {
        productId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
        name: "Premium Long Grain Jasmine Rice Family Pack Extra Large",
        sku: "SOY",
        unitOfMeasure: "pc",
        categoryId: CATEGORY_ID,
        unitPrice: 42,
        isAvailable: true,
        tracksInventory: false,
        availableQuantity: null,
        availabilityStatus: "Untracked",
        hasImage: false,
        imageVersion: null,
        imageSource: "None",
      },
    ],
    productTotalCount: 2,
    page: 1,
    pageSize: 40,
    branches: [
      {
        branchId: E2E_BRANCH_ID,
        name: "Main Branch",
        pickupEnabled: true,
        deliveryEnabled: true,
        customerOrderingOperational: true,
        pickupOperational: true,
        deliveryOperational: true,
        onlineOrdersPaused: false,
        storeStatusMessage: null,
        deliveryServiceAreas: [],
      },
    ],
    fulfillmentAvailability: "ready",
  };
}

async function mockShopApis(page: Page) {
  await mockPersonalSession(page);

  await page.route("**/api/v1/personal/linked-merchants**", async (route) => {
    const url = route.request().url();
    if (url.includes("/ordering-capability")) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          organizationId: SELLER_ORG,
          canCustomerOrder: true,
          canCustomerDelivery: true,
          organizationDisplayName: "Alpha Market",
        }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        page: 1,
        pageSize: 50,
        totalCount: 1,
        items: [
          {
            linkedCustomerId: "11111111-1111-4111-8111-111111111111",
            businessCustomerId: BC_ID,
            organizationId: SELLER_ORG,
            organizationDisplayName: "Alpha Market",
            customerDisplayName: "Paul",
            linkStatus: "Linked",
            linkedAtUtc: "2026-08-27T00:00:00.000Z",
            canCustomerOrder: true,
            canCustomerDelivery: true,
            ownerUserIdentityId: E2E_PERSONAL_USER_ID,
          },
        ],
      }),
    });
  });

  await page.route("**/api/v1/platform/auth/token**", async (route) => {
    if (route.request().method() !== "POST") {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        accessToken: "e2e-personal-buyer-token",
        productAccessAllowed: false,
      }),
    });
  });

  await page.route("**/pos-api/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();
    if (url.includes("/storefront") && method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(storefrontBody()),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ canCustomerOrder: true, canCustomerDelivery: true }),
    });
  });
}

test.describe("Merchant shop catalog modernization", () => {
  test.use({
    serviceWorkers: "block",
    baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
  });

  for (const viewport of [
    { name: "mobile-320", width: 320, height: 640 },
    { name: "mobile", width: 393, height: 852 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1280, height: 800 },
  ] as const) {
    test(`${viewport.name} · contextual TopBar · search · categories · product cards`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await mockShopApis(page);
      await signInAsPersonal(page);
      await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
      await clientNavigate(page, `/personal/linked-merchants/${SELLER_ORG}/shop`);

      await expect(page.getByTestId("merchant-shop-page")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("page-header-back-merchant-shop")).toBeVisible();
      await expect(page.getByTestId("merchant-shop-cart-action")).toBeVisible();
      await expect(page.getByTestId("merchant-shop-sticky-chrome")).toBeVisible();
      await expect(page.getByTestId("shop-product-search")).toBeVisible();
      await expect(page.getByTestId("sell-categories")).toBeVisible();
      await expect(page.getByTestId("sell-category-all")).toBeVisible();
      await expect(page.getByTestId(`sell-category-${CATEGORY_ID}`)).toBeVisible();

      // Focused shopping mode — Bottom Nav (incl. More) hidden; no dock clearance.
      await expect(page.getByTestId("personal-shell")).toHaveAttribute(
        "data-focused-navigation",
        "true",
      );
      await expect(page.getByTestId("personal-mobile-bottom-slot")).toHaveCount(0);
      await expect(page.getByTestId("shop-floating-cart")).toHaveCount(0);

      const products = page.getByTestId("storefront-products");
      await expect(products).toBeVisible();
      await expect(products.locator(".exits-product-card")).toHaveCount(2);

      // No legacy Soft Glass outer workspace wrapper.
      await expect(page.locator(".sell-floor-workspace")).toHaveCount(0);
      await expect(page.locator("[data-shell='soft-glass']")).toHaveCount(0);

      // Legacy placement: price alone · unit middle · stock bottom (one line).
      const untracked = products.locator(".exits-product-card").filter({
        hasText: "Stock not tracked",
      });
      await expect(untracked).toBeVisible();
      const stock = untracked.locator(".exits-product-card__stock");
      await expect(stock).toHaveCSS("white-space", "nowrap");
      await expect(stock).toHaveText("Stock not tracked");
      const stockBox = await stock.boundingBox();
      expect(stockBox).toBeTruthy();
      // One line — height stays caption-sized (~10px type · 1.3 lh ≈ ≤18px).
      expect(stockBox!.height).toBeLessThanOrEqual(18);

      const cardBox = await untracked.boundingBox();
      expect(cardBox).toBeTruthy();
      // Compact height — name + 3.15rem media row + padding.
      expect(cardBox!.height).toBeLessThanOrEqual(120);
      // Fixed Soft card radius 12px · picture 10px.
      await expect(untracked).toHaveCSS("border-radius", "12px");
      await expect(untracked.locator(".exits-product-card__media")).toHaveCSS(
        "border-radius",
        "10px",
      );

      // Catalog pad 12px · grid gap 8px · edges align with search chrome.
      const productsPad = await products.evaluate((el) =>
        getComputedStyle(el).paddingLeft,
      );
      expect(productsPad).toBe("12px");
      const gridGap = await products.evaluate((el) => getComputedStyle(el).gap);
      expect(gridGap === "8px" || gridGap === "8px 8px").toBeTruthy();

      const mediaBox = await untracked.locator(".exits-product-card__media").boundingBox();
      expect(mediaBox).toBeTruthy();
      expect(Math.round(mediaBox!.width)).toBeGreaterThanOrEqual(48);
      expect(Math.round(mediaBox!.width)).toBeLessThanOrEqual(52);
      expect(Math.round(mediaBox!.height)).toBe(Math.round(mediaBox!.width));

      await expect(
        products.getByText("Premium Long Grain Jasmine Rice Family Pack Extra Large"),
      ).toBeVisible();

      // Card click adds to cart — selected badge (+ floating cart bar below lg).
      await products.getByTestId("cart-increment").first().click();
      await expect(page.getByTestId("merchant-shop-cart-action")).toBeVisible();
      const addedCard = products.locator(".exits-product-card[data-added='true']").first();
      await expect(addedCard).toBeVisible();
      await expect(addedCard.locator(".exits-product-card__qty-badge")).toBeVisible();
      if (viewport.width < 1024) {
        await expect(page.getByTestId("shop-floating-cart")).toBeVisible();
        await expect(page.getByTestId("shop-floating-cart")).toHaveAttribute(
          "data-minimized",
          "false",
        );
        await expect(page.getByTestId("shop-floating-cart-clearance")).toBeVisible();
      } else {
        await expect(page.getByTestId("shop-floating-cart")).toHaveCount(0);
      }
    });
  }

  test("Design Studio · Product Card playground mounts shared component", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    await mockPersonalSession(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(
      page,
      "/ui-standards/shadcn?section=components&component=cards",
    );

    await expect(page.getByTestId("studio-product-card-playground")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByTestId("studio-product-card-reset")).toBeVisible();
    await expect(page.getByTestId("studio-product-card-copy")).toBeVisible();
    await expect(page.getByTestId("studio-product-card-preview").locator(".exits-product-card")).toHaveCount(4);

    await expect(page.getByTestId("studio-floating-cart-playground")).toBeVisible();
    await expect(page.getByTestId("studio-floating-cart")).toBeVisible();
    await page.getByTestId("studio-floating-cart-state").selectOption("shrunk");
    await expect(page.getByTestId("studio-floating-cart")).toHaveAttribute(
      "data-minimized",
      "true",
    );
  });
});

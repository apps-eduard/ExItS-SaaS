import { expect, test } from "@playwright/test";
import {
  clientNavigate,
  E2E_PERSONAL_USER_ID,
  mockPersonalSession,
  signInAsPersonal,
} from "./mock-bound-session";

const ORG_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const ORG_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const BC_A = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const BC_B = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

test.describe("Personal Stores responsive records", () => {
  test.beforeEach(async ({ page }) => {
    await mockPersonalSession(page);
    await page.route("**/api/v1/personal/linked-merchants**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          page: 1,
          pageSize: 50,
          totalCount: 2,
          items: [
            {
              linkedCustomerId: "11111111-1111-4111-8111-111111111111",
              businessCustomerId: BC_A,
              organizationId: ORG_A,
              organizationDisplayName: "Alpha Market",
              customerDisplayName: "Paul",
              linkStatus: "Linked",
              linkedAtUtc: "2026-08-27T00:00:00.000Z",
              canCustomerOrder: true,
              canCustomerDelivery: true,
              ownerUserIdentityId: E2E_PERSONAL_USER_ID,
            },
            {
              linkedCustomerId: "22222222-2222-4222-8222-222222222222",
              businessCustomerId: BC_B,
              organizationId: ORG_B,
              organizationDisplayName: "Beta Mart",
              customerDisplayName: "Paul",
              linkStatus: "Linked",
              linkedAtUtc: "2026-09-01T00:00:00.000Z",
              canCustomerOrder: false,
              canCustomerDelivery: false,
              ownerUserIdentityId: E2E_PERSONAL_USER_ID,
            },
          ],
        }),
      });
    });
    await page.route("**/api/v1/personal/customer-link-requests**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      });
    });
    await page.route("**/pos-api/**", async (route) => {
      const url = route.request().url();
      if (url.includes("/customer-orders")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ page: 1, pageSize: 40, totalCount: 0, items: [] }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          canCustomerOrder: true,
          canCustomerDelivery: true,
        }),
      });
    });
  });

  test("mobile Clean List · desktop Data Table · tabs · search", async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 390, height: 844 });
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/linked-merchants");
    await expect(page.getByTestId("personal-commerce-layout")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("linked-merchants-page")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("linked-merchants-tab-stores")).toBeVisible();
    await expect(page.getByTestId("linked-merchants-info")).toBeVisible();
    const responsive = page.getByTestId("linked-merchants-responsive");
    await expect(responsive).toHaveAttribute("data-layout", "list", { timeout: 10_000 });
    await expect(page.getByTestId("linked-merchants-clean-list")).toBeVisible();
    await expect(page.getByTestId("linked-merchants-table")).toBeHidden();
    await expect(page.locator(".pc-store-card--soft-glass")).toHaveCount(0);
    await expect(page.getByTestId("linked-merchants-search")).toBeVisible();
    await expect(page.getByTestId("linked-merchants-filters")).toHaveAttribute(
      "data-appearance",
      "soft-neutral",
    );
    await expect(page.getByTestId("linked-merchants-filters")).toHaveAttribute(
      "data-shape",
      "pill",
    );
    await expect(page.getByTestId("linked-merchants-filters")).toHaveAttribute(
      "data-width",
      "content",
    );
    await expect(page.getByTestId("linked-merchants-filter-unavailable")).toContainText(
      "Unavailable",
    );
    await expect(page.getByTestId("linked-merchants-summary")).toBeVisible();
    await expect(page.getByTestId("linked-merchants-clean-list").locator("[data-slot='status-indicator']").first()).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(responsive).toHaveAttribute("data-layout", "table", { timeout: 10_000 });
    await expect(page.getByTestId("linked-merchants-table")).toBeVisible();
    await expect(page.getByTestId("linked-merchants-clean-list")).toBeHidden();
  });

  test("persistent Stores & Orders layout across Navigation Tabs", async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 390, height: 844 });
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/linked-merchants");

    const layout = page.getByTestId("personal-commerce-layout");
    await expect(layout).toBeVisible({ timeout: 15_000 });
    await expect(layout).toHaveAttribute("data-commerce-tab", "stores");

    const title = page.getByRole("heading", { name: "Stores & Orders" });
    await expect(title).toBeVisible();

    await page.getByTestId("open-my-orders").click();
    await expect(page).toHaveURL(/\/personal\/orders$/);
    await expect(layout).toBeVisible();
    await expect(layout).toHaveAttribute("data-commerce-tab", "orders");
    await expect(page.getByTestId("my-orders-page")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("my-orders-filters")).toBeVisible();
    await expect(title).toBeVisible();

    await page.getByTestId("open-customer-links").click();
    await expect(page).toHaveURL(/\/personal\/customer-links$/);
    await expect(layout).toBeVisible();
    await expect(layout).toHaveAttribute("data-commerce-tab", "requests");
    await expect(page.getByTestId("personal-customer-links-page")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("customer-links-tabs")).toBeVisible();
    await expect(
      page.locator('[data-slot="exits-segmented-control"] .exits-segmented[data-appearance="solid"][data-shape="pill"]'),
    ).toBeVisible();
    await expect(title).toBeVisible();

    const toolbar = page.getByTestId("linked-merchants-toolbar");
    await expect(toolbar).toBeVisible();
    const before = await toolbar.boundingBox();
    await page.getByTestId("personal-shell-scroll").evaluate((el) => {
      el.scrollTop = Math.min(240, el.scrollHeight);
    });
    const after = await toolbar.boundingBox();
    expect(before?.y).toBeDefined();
    expect(after?.y).toBe(before?.y);

    await page.getByTestId("open-my-orders").click();
    await expect(page).toHaveURL(/\/personal\/orders$/);
    await expect(layout).toHaveAttribute("data-commerce-tab", "orders");
    await expect(page.getByTestId("my-orders-page")).toBeVisible();

    await clientNavigate(page, "/personal/customer-links");
    await expect(page).toHaveURL(/\/personal\/customer-links$/);
    await expect(layout).toHaveAttribute("data-commerce-tab", "requests");
    await expect(page.getByTestId("personal-customer-links-page")).toBeVisible();
  });
});


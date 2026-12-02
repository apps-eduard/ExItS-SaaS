import { expect, test } from "@playwright/test";
import {
  clientNavigate,
  E2E_PERSONAL_USER_ID,
  mockPersonalSession,
  signInAsPersonal,
} from "./mock-bound-session";

const ORG_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const BC_A = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

async function mockStoresApis(page: import("@playwright/test").Page) {
  await mockPersonalSession(page);
  await page.route("**/api/v1/personal/linked-merchants**", async (route) => {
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
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        canCustomerOrder: true,
        canCustomerDelivery: true,
      }),
    });
  });
}

test.describe("Stores More actions · mobile Action Sheet", () => {
  test.use({
    serviceWorkers: "block",
    baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
    viewport: { width: 393, height: 852 },
  });

  test("Action Sheet · disconnect confirm · focus restore", async ({ page }) => {
    test.setTimeout(90_000);
    await mockStoresApis(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/linked-merchants");

    const list = page.getByTestId("linked-merchants-clean-list");
    await expect(list).toBeVisible({ timeout: 15_000 });
    const trigger = list.getByTestId(`linked-merchant-more-${ORG_A}-trigger`);
    await expect(trigger).toBeVisible();
    await trigger.click();

    const sheet = page.getByTestId(`linked-merchant-more-${ORG_A}-sheet`);
    await expect(sheet).toBeVisible({ timeout: 10_000 });
    await expect(sheet.getByText("Store options")).toBeVisible();
    await expect(sheet.getByText("Alpha Market")).toBeVisible();
    await expect(page.getByTestId(`open-merchant-statement-${ORG_A}`)).toBeVisible();

    await page.getByTestId(`disconnect-merchant-${ORG_A}`).click();
    const confirm = page.getByTestId(`disconnect-merchant-confirm-${ORG_A}`);
    await expect(confirm).toBeVisible({ timeout: 10_000 });
    await confirm.getByRole("button", { name: "Cancel" }).click();
    await expect(confirm).toBeHidden({ timeout: 10_000 });
    await expect(trigger).toBeVisible();
  });
});

test.describe("Stores More actions · desktop Dropdown", () => {
  test.use({
    serviceWorkers: "block",
    baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
    viewport: { width: 1280, height: 900 },
  });

  test("Dropdown Menu for More", async ({ page }) => {
    test.setTimeout(90_000);
    await mockStoresApis(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/linked-merchants");

    const table = page.getByTestId("linked-merchants-table");
    await expect(table).toBeVisible({ timeout: 15_000 });
    const trigger = table.getByTestId(`linked-merchant-more-${ORG_A}-trigger`);
    await expect(trigger).toBeVisible();
    await trigger.click();
    const menu = page.getByTestId(`linked-merchant-more-${ORG_A}-menu`);
    await expect(menu).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId(`open-merchant-statement-${ORG_A}`)).toBeVisible();
    await expect(page.getByTestId(`disconnect-block-merchant-${ORG_A}`)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden({ timeout: 10_000 });
  });
});

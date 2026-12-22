import type { Page } from "@playwright/test";
import { ORG_ID } from "../support/consumer-fixtures";
import {
  cacheInventory,
  expect,
  expectForeignStateIntact,
  installAndControl,
  PRIVATE_MARKERS,
  seedForeignState,
  signIn,
  signOut,
  test,
  webStorageSnapshot,
} from "./support/pwa-test";

const WORKFLOW_SCREENS = [
  { route: "/personal/home", testId: "personal-home-v3-page" },
  { route: "/personal/utang/lent", testId: "personal-utang-lent" },
  { route: "/personal/todo", testId: "personal-todo-hub" },
  { route: "/personal/people", testId: "people-list-section" },
  { route: "/personal/people/deleted", testId: "deleted-contacts-page" },
  { route: "/personal/notifications", testId: "personal-notifications-page" },
  { route: "/personal/workplaces", testId: "personal-workplaces-page" },
  { route: "/personal/staff-invitations", testId: "personal-staff-invitations-page" },
  { route: "/settings/preferences", testId: "preferences-layout" },
  { route: "/personal/linked-merchants", testId: "linked-merchants-page" },
  { route: "/personal/orders", testId: "my-orders-page" },
] as const;

const CORE_SCREENS = WORKFLOW_SCREENS.filter((screen) =>
  ["/personal/home", "/personal/utang/lent", "/personal/todo", "/personal/people"].includes(
    screen.route,
  ),
);

async function visit(page: Page, screens: ReadonlyArray<{ route: string; testId: string }>) {
  for (const screen of screens) {
    await page.goto(screen.route);
    await expect(page.getByTestId(screen.testId), screen.route).toBeVisible({ timeout: 30_000 });
  }
}

async function expectNoPrivateMarkers(page: Page) {
  const body = (await page.locator("body").innerText()) ?? "";
  for (const marker of PRIVATE_MARKERS) expect(body).not.toContain(marker);
  const storage = JSON.stringify(await webStorageSnapshot(page));
  for (const marker of PRIVATE_MARKERS) expect(storage).not.toContain(marker);
}

function collectPageErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test.describe("Pinoy One storage and session isolation (service worker active)", () => {
  test("existing Consumer workflows run under the production worker", async ({ page }) => {
    const errors = collectPageErrors(page);
    await installAndControl(page);
    await signIn(page);
    await visit(page, WORKFLOW_SCREENS);

    await page.goto(`/personal/linked-merchants/${ORG_ID}/shop`);
    const products = page.getByTestId("storefront-products");
    await expect(products).toContainText("Rice 1kg", { timeout: 30_000 });
    await products
      .getByRole("button", { name: /Rice 1kg/ })
      .first()
      .click();
    await page.goto(`/personal/linked-merchants/${ORG_ID}/shop/cart`);
    await expect(page.getByTestId("shop-cart-list")).toContainText("Rice 1kg");
    expect(errors).toEqual([]);
  });

  test("a second account never sees the first account's data, and Back after sign-out shows nothing private", async ({
    page,
  }) => {
    await installAndControl(page);
    await seedForeignState(page);
    await signIn(page, "ana");
    await page.goto("/personal/utang/lent");
    await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });
    await page.goto("/personal/todo");
    await expect(page.getByText("Buy rice for Lola").first()).toBeVisible({ timeout: 20_000 });

    await signOut(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/sign-in/, { timeout: 20_000 });
    await expectNoPrivateMarkers(page);

    await signIn(page, "ben");
    await visit(page, CORE_SCREENS);
    await expectNoPrivateMarkers(page);
    await expectForeignStateIntact(page);
  });

  test("signing out in one tab signs out every Pinoy One tab", async ({ context, page }) => {
    await installAndControl(page);
    await signIn(page);
    const other = await context.newPage();
    await other.goto("/personal/utang/lent");
    await expect(other.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });

    await page.goto("/personal/home");
    await signOut(page);

    await expect(other).toHaveURL(/\/sign-in/, { timeout: 20_000 });
    await expectNoPrivateMarkers(other);
  });

  test("an expired session returns to sign-in and clears this tab's private state", async ({
    page,
    stack,
  }) => {
    await installAndControl(page);
    await signIn(page);
    await page.goto("/personal/utang/lent");
    await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });

    await stack.set({ account: null });
    await page.goto("/personal/todo");
    await expect(page).toHaveURL(/\/sign-in/, { timeout: 30_000 });
    const storage = await webStorageSnapshot(page);
    expect(
      Object.keys(storage.session).filter((key) => key.startsWith("pinoy-one.session.")),
    ).toEqual([]);
    await expectNoPrivateMarkers(page);
  });

  test("a handoff ticket is scrubbed from the address bar and never cached", async ({ page }) => {
    await installAndControl(page);
    await page.goto("/session/establish?ticket=pwa-e2e-single-use-ticket");
    await expect(page).not.toHaveURL(/ticket=/, { timeout: 20_000 });
    const cached = JSON.stringify(await cacheInventory(page));
    expect(cached).not.toContain("pwa-e2e-single-use-ticket");
    const storage = JSON.stringify(await webStorageSnapshot(page));
    expect(storage).not.toContain("pwa-e2e-single-use-ticket");
  });

  test("Pinoy One keeps working when browser storage is denied", async ({ page }) => {
    const errors = collectPageErrors(page);
    await installAndControl(page);
    await page.addInitScript(() => {
      for (const name of ["localStorage", "sessionStorage"] as const) {
        Object.defineProperty(window, name, {
          configurable: true,
          get() {
            throw new DOMException("Storage is disabled", "SecurityError");
          },
        });
      }
    });
    await signIn(page);
    await visit(page, CORE_SCREENS);
    expect(errors).toEqual([]);
  });

  test("Pinoy One keeps working when browser storage is full", async ({ page }) => {
    const errors = collectPageErrors(page);
    await installAndControl(page);
    await page.addInitScript(() => {
      Storage.prototype.setItem = function setItem() {
        throw new DOMException("The quota has been exceeded.", "QuotaExceededError");
      };
    });
    await signIn(page);
    await visit(page, CORE_SCREENS);
    await page.goto(`/personal/linked-merchants/${ORG_ID}/shop`);
    await expect(page.getByTestId("storefront-products")).toContainText("Rice 1kg", {
      timeout: 30_000,
    });
    expect(errors).toEqual([]);
  });

  test("Home, Utang, To-do and People work while Pinoy Business POS is unavailable", async ({
    page,
    stack,
  }) => {
    const errors = collectPageErrors(page);
    await stack.set({ posDown: true });
    await installAndControl(page);
    await signIn(page);
    await visit(page, CORE_SCREENS);
    await expect(page.getByText("Lola Santos").first()).toBeVisible({ timeout: 20_000 });

    await page.goto(`/personal/linked-merchants/${ORG_ID}/shop`);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText("Rice 1kg")).toHaveCount(0);
    await page.goto("/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 30_000 });
    const { apiRequests } = await stack.state();
    expect(apiRequests.some((request) => request.includes("/pos-api/"))).toBe(true);
    expect(errors).toEqual([]);
  });
});

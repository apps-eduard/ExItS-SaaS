import { expect, test } from "@playwright/test";
import { installPersonalFixtures, LENT_ID, ORG_ID } from "./support/consumer-fixtures";
import { mockPlatformSession, signInAsPersonal } from "./support/consumer-session";

export const CONSUMER_ROUTES = [
  { route: "/personal/home", testId: "personal-home-v3-page", name: "home-v3" },
  { route: "/personal/utang", testId: "personal-utang-hub", name: "utang-hub" },
  { route: "/personal/utang/lent", testId: "personal-utang-lent", name: "utang-lent" },
  { route: "/personal/utang/owe", testId: "personal-utang-owe", name: "utang-owe" },
  {
    route: `/personal/utang/relationships/${LENT_ID}`,
    testId: "personal-utang-detail",
    name: "utang-details",
  },
  { route: "/personal/todo", testId: "personal-todo-hub", name: "todo" },
  { route: "/personal/people", testId: "people-list-section", name: "people" },
  { route: "/personal/people/deleted", testId: "deleted-contacts-page", name: "deleted-contacts" },
  { route: "/personal/my-qr", testId: "personal-my-qr-page", name: "qr" },
  {
    route: "/personal/notifications",
    testId: "personal-notifications-page",
    name: "notifications",
  },
  {
    route: "/personal/linked-merchants",
    testId: "linked-merchants-page",
    name: "linked-merchants",
  },
  {
    route: `/personal/linked-merchants/${ORG_ID}/shop`,
    testId: "merchant-shop-page",
    name: "shop",
  },
  {
    route: `/personal/linked-merchants/${ORG_ID}/shop/cart`,
    testId: "merchant-shop-cart-page",
    name: "cart",
  },
  {
    route: `/personal/linked-merchants/${ORG_ID}/shop/checkout`,
    testId: "checkout-empty",
    name: "checkout",
  },
  { route: "/personal/orders", testId: "my-orders-page", name: "orders" },
  { route: "/personal/workplaces", testId: "personal-workplaces-page", name: "workplaces" },
  {
    route: "/personal/staff-invitations",
    testId: "personal-staff-invitations-page",
    name: "staff-invitations",
  },
  { route: "/personal/businesses", testId: "personal-businesses-page", name: "businesses" },
  {
    route: "/personal/subscriptions",
    testId: "personal-subscriptions-page",
    name: "subscriptions",
  },
  { route: "/personal/profile", testId: "personal-profile-card", name: "profile" },
  { route: "/settings/preferences", testId: "preferences-layout", name: "preferences" },
] as const;

test.describe("Pinoy One Consumer routes (mocked Platform API)", () => {
  test("every Consumer screen renders inside the Personal shell without page errors", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page);
    await signInAsPersonal(page);

    for (const screen of CONSUMER_ROUTES) {
      await page.goto(screen.route, { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId(screen.testId), screen.route).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("personal-shell")).toBeVisible();
      await expect(page.locator(".operations-shell")).toHaveCount(0);
    }

    expect(pageErrors).toEqual([]);
  });

  test("buyer adds a product and reaches checkout", async ({ page }) => {
    await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page);
    await signInAsPersonal(page);

    await page.goto(`/personal/linked-merchants/${ORG_ID}/shop`);
    const products = page.getByTestId("storefront-products");
    await expect(products).toContainText("Rice 1kg", { timeout: 20_000 });
    await products
      .getByRole("button", { name: /Rice 1kg/ })
      .first()
      .click();

    await page.goto(`/personal/linked-merchants/${ORG_ID}/shop/cart`);
    await expect(page.getByTestId("shop-cart-list")).toContainText("Rice 1kg");
    await page.getByTestId("shop-cart-checkout").click();
    await expect(page.getByTestId("merchant-checkout-page")).toBeVisible({ timeout: 20_000 });
  });

  test("empty account renders empty states", async ({ page }) => {
    await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page, true);
    await signInAsPersonal(page);

    for (const screen of CONSUMER_ROUTES.filter((s) =>
      ["todo", "people", "utang-lent"].includes(s.name),
    )) {
      await page.goto(screen.route);
      await expect(page.getByTestId(screen.testId)).toBeVisible({ timeout: 20_000 });
    }
  });
});

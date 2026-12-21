/**
 * Stage B5 — independent Pinoy Business POS application (mocked Platform / POS APIs).
 * Authenticated live coverage is separate; these runs prove the Business-only shell, routing,
 * experience ownership, and responsive themes against the production preview build.
 */
import { expect, test, type Page } from "@playwright/test";
import { assertNoHorizontalOverflow } from "./helpers";
import {
  clientNavigate,
  expectSellEntryVisible,
  mockBoundCashierSession,
  mockBoundOwnerSession,
  mockPersonalSession,
  signInAndBindCashier,
  signInAndBindOwner,
  signInAsPersonal,
} from "./mock-bound-session";

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

const THEMES = ["light", "dark"] as const;

async function useTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.addInitScript((value) => {
    window.localStorage.setItem(
      "exits.pos-client.ui-preferences.v1",
      JSON.stringify({ theme: value, locale: "en" }),
    );
  }, theme);
}

async function expectBusinessOnlyChrome(page: Page, theme: (typeof THEMES)[number]) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(page.locator('[data-exits-experience="business"]').first()).toBeAttached();
  await expect(page.locator('[data-exits-experience="personal"]')).toHaveCount(0);
  const consumerLinks = page.locator(
    'a[href^="/personal"], a[href^="/store/"], a[href^="/connect"], a[href^="/subscription-checkout"]',
  );
  await expect(consumerLinks).toHaveCount(0);
  await assertNoHorizontalOverflow(page);
}

test.describe("B5 Pinoy Business POS application", () => {
  for (const viewport of VIEWPORTS) {
    for (const theme of THEMES) {
      test(`owner reaches Administration at ${viewport.name} ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await useTheme(page, theme);
        await mockBoundOwnerSession(page);
        await signInAndBindOwner(page);
        await expect(page.getByRole("heading", { name: "Choose workspace" })).toBeVisible();
        await page.getByTestId("workspace-destination-manage_business").click();
        await expect(page.getByTestId("org-essentials-page")).toBeVisible();
        await expectBusinessOnlyChrome(page, theme);
      });

      test(`staff cashier reaches Sell at ${viewport.name} ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await useTheme(page, theme);
        await mockBoundCashierSession(page);
        await signInAndBindCashier(page);
        await expectSellEntryVisible(page);
        await expectBusinessOnlyChrome(page, theme);
      });
    }
  }

  test("owner opens inventory and seller orders from Business routes", async ({ page }) => {
    await mockBoundOwnerSession(page);
    await signInAndBindOwner(page);
    await page.getByTestId("workspace-destination-manage_business").click();
    await expect(page.getByTestId("org-essentials-page")).toBeVisible();

    await clientNavigate(page, "/inventory");
    await expect(page).toHaveURL(/\/inventory$/);
    await expect(page.getByRole("heading", { name: "Page not found" })).toHaveCount(0);

    await clientNavigate(page, "/orders");
    await expect(page).toHaveURL(/\/orders$/);
    await expect(page.getByRole("heading", { name: "Page not found" })).toHaveCount(0);
  });

  test("a Personal sign-in without a business stays out of Consumer screens", async ({ page }) => {
    await mockPersonalSession(page);
    await signInAsPersonal(page);
    await expect(page).toHaveURL(/\/no-business$/);
    await expect(page.getByTestId("no-business")).toBeVisible();
    // No Pinoy One origin is configured in this build, so no cross-app action is offered.
    await expect(page.getByTestId("no-business-open-pinoy-one")).toHaveCount(0);
    await expect(page.locator('[data-exits-experience="personal"]')).toHaveCount(0);
  });

  for (const consumerPath of ["/personal", "/personal/utang", "/store/kizy-store", "/connect/EX-4827-1936"]) {
    test(`Consumer route ${consumerPath} is not served`, async ({ page }) => {
      await mockBoundOwnerSession(page);
      await signInAndBindOwner(page);
      await expect(page.getByRole("heading", { name: "Choose workspace" })).toBeVisible();
      await clientNavigate(page, consumerPath);
      await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
      await expect(page.locator('[data-exits-experience="personal"]')).toHaveCount(0);
    });
  }

  test("ships only the Business install identity", async ({ request }) => {
    const manifest = await request.get("/manifest.webmanifest");
    expect(manifest.ok()).toBe(true);
    const body = (await manifest.json()) as { name?: string };
    expect(body.name ?? "").toMatch(/Business/i);
    const personal = await request.get("/manifest-personal.webmanifest");
    const text = personal.ok() ? await personal.text() : "";
    expect(text.includes('"name"')).toBe(false);
  });
});

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/utang-final-refinement",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

/** Fixed overdue → "Overdue · 21 Oct" with en-GB short month. */
const overdueIso = "2025-10-21T00:00:00.000Z";
const dueSoonIso = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

async function installUtangHubMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 3,
        activeRelationshipCount: 3,
        totalLentBalance: 12_500,
        totalBorrowedBalance: 3_200,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 800,
        sharedWithMeBorrowedBalance: 0,
        sharedWithMeActiveCount: 1,
      });
    }
    if (url.includes("/api/v1/personal/utang/contacts")) {
      return json(route, [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          displayName: "Ana Santos",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          displayName: "Ben Cruz",
          phone: null,
          email: null,
          linkedUserIdentityId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          displayName: "Cora Lim",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
      ]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return json(route, [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
          perspective: "Lent",
          creditorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          currencyCode: "PHP",
          currentBalance: 12_500,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-01T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
          perspective: "Lent",
          creditorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          creditorContactId: null,
          debtorUserIdentityId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          currencyCode: "PHP",
          currentBalance: 800,
          dueDateUtc: null,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-02T00:00:00Z",
          isSharedLedger: true,
          isPrivate: false,
          isLedgerOwner: false,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
          perspective: "Borrowed",
          creditorUserIdentityId: null,
          creditorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          debtorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          debtorContactId: null,
          currencyCode: "PHP",
          currentBalance: 3_200,
          dueDateUtc: dueSoonIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-03T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((mode) => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.exsTheme = mode;
    root.classList.toggle("dark", mode === "dark");
    try {
      const key = "exits.ui-preferences.v1";
      const raw = localStorage.getItem(key);
      const prefs = raw ? JSON.parse(raw) : {};
      prefs.theme = mode;
      localStorage.setItem(key, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  }, theme);
  await page.waitForTimeout(200);
}

test.describe("Utang final visual refinement screenshots", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installUtangHubMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
  });

  test("mobile + desktop · light + dark", async ({ page }) => {
    const cases: Array<{ w: number; h: number; theme: "light" | "dark"; name: string }> = [
      { w: 390, h: 900, theme: "light", name: "mobile-light" },
      { w: 390, h: 900, theme: "dark", name: "mobile-dark" },
      { w: 1280, h: 900, theme: "light", name: "desktop-light" },
      { w: 1280, h: 900, theme: "dark", name: "desktop-dark" },
    ];

    for (const c of cases) {
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.goto("/personal/utang", { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("personal-utang-hub")).toBeVisible({ timeout: 20_000 });
      await setTheme(page, c.theme);
      // Re-assert viewport after navigate so matchMedia layout settles
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.waitForTimeout(300);
      await expect(page.getByTestId("utang-hub-search")).toBeVisible();
      await expect(page.getByTestId("utang-hub-summary")).toBeVisible();
      await expect(page.getByTestId("utang-hub-finance")).toBeVisible();

      const expectedLayout = c.w < 1024 ? "list" : "table";
      await expect(page.getByTestId("utang-hub-accounts-responsive")).toHaveAttribute(
        "data-layout",
        expectedLayout,
        { timeout: 10_000 },
      );

      // Ownership switch: selected Mine uses primary fill indicator + white label
      const ownershipTabs = page.locator(".exits-sig-fin__ownership-tabs");
      await expect(ownershipTabs).toBeVisible();

      const accounts = page.getByTestId("utang-hub-accounts");
      await accounts.scrollIntoViewIfNeeded();
      // Overdue short date — visible in list (mobile) or table (desktop)
      await expect(accounts).toContainText(/Overdue · 21 Oct/i);

      await page.screenshot({
        path: path.join(shotDir, `utang-final-${c.name}.png`),
        fullPage: true,
      });

      // Accounts detail crop (mobile light/dark)
      if (c.w === 390) {
        await accounts.screenshot({
          path: path.join(shotDir, `utang-final-${c.name}-accounts.png`),
        });
      }
    }
  });
});

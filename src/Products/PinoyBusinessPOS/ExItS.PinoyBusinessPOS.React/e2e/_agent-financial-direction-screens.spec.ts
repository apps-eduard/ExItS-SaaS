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
  "_agent-screenshots/financial-direction",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const overdueIso = "2025-10-21T00:00:00.000Z";
const dueSoonIso = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
const me = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

async function installDirectionMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/me")) {
      return json(route, { userIdentityId: me, accountProfileId: "11111111-1111-4111-8111-111111111111" });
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
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
          displayName: "Diego Reyes",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5",
          displayName: "Elena Cruz",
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
          creditorUserIdentityId: me,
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
          creditorUserIdentityId: me,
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
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4",
          perspective: "Lent",
          creditorUserIdentityId: me,
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
          currencyCode: "PHP",
          currentBalance: 450,
          dueDateUtc: dueSoonIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-04T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb5",
          perspective: "Lent",
          creditorUserIdentityId: me,
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5",
          currencyCode: "PHP",
          currentBalance: 220,
          dueDateUtc: null,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-05T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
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
          debtorUserIdentityId: me,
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
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb6",
          perspective: "Borrowed",
          creditorUserIdentityId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          creditorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          debtorUserIdentityId: me,
          debtorContactId: null,
          currencyCode: "PHP",
          currentBalance: 950,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-06T00:00:00Z",
          isSharedLedger: true,
          isPrivate: false,
          isLedgerOwner: false,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb7",
          perspective: "Borrowed",
          creditorUserIdentityId: null,
          creditorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
          debtorUserIdentityId: me,
          debtorContactId: null,
          currencyCode: "PHP",
          currentBalance: 180,
          dueDateUtc: null,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-07T00:00:00Z",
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

test.describe("Financial direction Money I Lent / I Owe screenshots", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installDirectionMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
  });

  test("lent + owe · mobile/desktop · light/dark + dock clearance", async ({ page }) => {
    const cases: Array<{
      path: "/personal/utang/lent" | "/personal/utang/owe";
      pageTestId: string;
      listTestId: string;
      w: number;
      h: number;
      theme: "light" | "dark";
      name: string;
    }> = [
      {
        path: "/personal/utang/lent",
        pageTestId: "personal-utang-lent",
        listTestId: "utang-lent-list",
        w: 390,
        h: 844,
        theme: "light",
        name: "lent-mobile-light",
      },
      {
        path: "/personal/utang/lent",
        pageTestId: "personal-utang-lent",
        listTestId: "utang-lent-list",
        w: 390,
        h: 844,
        theme: "dark",
        name: "lent-mobile-dark",
      },
      {
        path: "/personal/utang/lent",
        pageTestId: "personal-utang-lent",
        listTestId: "utang-lent-list",
        w: 1280,
        h: 900,
        theme: "light",
        name: "lent-desktop-light",
      },
      {
        path: "/personal/utang/owe",
        pageTestId: "personal-utang-owe",
        listTestId: "utang-owe-list",
        w: 390,
        h: 844,
        theme: "light",
        name: "owe-mobile-light",
      },
      {
        path: "/personal/utang/owe",
        pageTestId: "personal-utang-owe",
        listTestId: "utang-owe-list",
        w: 390,
        h: 844,
        theme: "dark",
        name: "owe-mobile-dark",
      },
      {
        path: "/personal/utang/owe",
        pageTestId: "personal-utang-owe",
        listTestId: "utang-owe-list",
        w: 1280,
        h: 900,
        theme: "light",
        name: "owe-desktop-light",
      },
    ];

    for (const c of cases) {
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.goto(c.path, { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId(c.pageTestId)).toBeVisible({ timeout: 20_000 });
      await setTheme(page, c.theme);
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.waitForTimeout(350);

      await expect(page.getByTestId("utang-direction-summary")).toBeVisible();
      await expect(page.getByTestId("utang-direction-add")).toBeVisible();
      await expect(page.getByTestId("utang-direction-segments")).toBeVisible();
      await expect(page.getByTestId("utang-direction-search")).toBeVisible();
      await expect(page.getByTestId(c.listTestId)).toBeVisible();

      // No legacy Soft Glass money main card / glossy back
      await expect(page.locator(".utang-money-main-card")).toHaveCount(0);
      await expect(page.getByTestId("utang-summary-record")).toHaveCount(0);

      await page.screenshot({
        path: path.join(shotDir, `fd-${c.name}.png`),
        fullPage: false,
      });

      if (c.w === 390) {
        const list = page.getByTestId(c.listTestId);
        const lastRow = list.locator("li").last();
        await lastRow.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        const lastBox = await lastRow.boundingBox();
        const dock = page.getByTestId("personal-mobile-bottom-nav").or(
          page.locator("[data-testid='exits-mobile-bottom-nav']"),
        );
        const dockBox = await dock.first().boundingBox();
        expect(lastBox).toBeTruthy();
        if (dockBox && lastBox) {
          expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(dockBox.y - 2);
        }
        await page.screenshot({
          path: path.join(shotDir, `fd-${c.name}-last-above-dock.png`),
          fullPage: false,
        });
      }
    }
  });
});

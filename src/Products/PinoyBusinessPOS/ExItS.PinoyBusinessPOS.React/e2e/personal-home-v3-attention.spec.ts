import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/personal-home-v3",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const overdueIso = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
const dueSoonIso = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

async function installHomeV3Mocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 4,
        activeRelationshipCount: 4,
        totalLentBalance: 7_000_000,
        totalBorrowedBalance: 420,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 768_000,
        sharedWithMeBorrowedBalance: 50,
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
          linkedUserIdentityId: null,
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
          displayName: "Dan Reyes",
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
          currentBalance: 100,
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
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          currencyCode: "PHP",
          currentBalance: 200,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-02T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
          perspective: "Lent",
          creditorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          currencyCode: "PHP",
          currentBalance: 300,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-03T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4",
          perspective: "Borrowed",
          creditorUserIdentityId: null,
          creditorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
          debtorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          debtorContactId: null,
          currencyCode: "PHP",
          currentBalance: 50,
          dueDateUtc: dueSoonIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-04T00:00:00Z",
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

test.describe("Personal Home V3 Needs Attention redesign", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
  });

  test("390 light/dark: premium header + rows, no View All badge", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await clientNavigate(page, "/personal/home");

    const section = page.getByTestId("personal-home-v3-attention");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20_000 });
    await expect(section).toBeVisible();

    await expect(section.getByRole("heading", { name: "Needs Attention" })).toBeVisible();
    await expect(section).toContainText("items require your action");

    const viewAll = page.getByTestId("personal-home-v3-attention-view-all");
    await expect(viewAll).toBeVisible();
    await expect(viewAll).toHaveAttribute("href", "/personal/utang");
    await expect(viewAll).toContainText("View all");
    await expect(viewAll.locator(".home-v3-attention__badge")).toHaveCount(0);

    const overdue = page.getByTestId("personal-home-v3-attention-overdue");
    const dueSoon = page.getByTestId("personal-home-v3-attention-dueSoon");
    await expect(overdue).toBeVisible();
    await expect(overdue).toContainText("Payments Overdue");
    await expect(overdue).toContainText("3 payments");
    await expect(overdue).toContainText("Action needed");
    await expect(dueSoon).toBeVisible();
    await expect(dueSoon).toContainText("Due Soon");
    await expect(dueSoon).toContainText("Dan Reyes");

    const metrics = await section.evaluate((el) => {
      const viewAllEl = el.querySelector('[data-testid="personal-home-v3-attention-view-all"]');
      const style = viewAllEl ? getComputedStyle(viewAllEl) : null;
      return {
        hasHeaderBadge: !!el.querySelector(".home-v3-attention__badge"),
        rowCount: el.querySelectorAll(".home-v3-attention__row").length,
        pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        viewAllBg: style?.backgroundColor ?? null,
        viewAllBorder: style?.borderStyle ?? null,
      };
    });
    expect(metrics.hasHeaderBadge).toBe(false);
    expect(metrics.rowCount).toBe(2);
    expect(metrics.pageOverflow).toBe(false);

    await page.screenshot({
      path: path.join(shotDir, "home-v3-attention-390-light.png"),
      fullPage: false,
    });

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
      document
        .querySelector('[data-testid="personal-home-v3-page"]')
        ?.setAttribute("data-exs-theme", "dark");
    });
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(shotDir, "home-v3-attention-390-dark.png"),
      fullPage: false,
    });
  });

  for (const width of [320, 360, 430, 768, 1280] as const) {
    test(`${width}px: attention header/rows remain usable`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await clientNavigate(page, "/personal/home");
      const section = page.getByTestId("personal-home-v3-attention");
      await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20_000 });
      await expect(section).toBeVisible();
      await expect(page.getByTestId("personal-home-v3-attention-view-all")).toBeVisible();
      await expect(page.getByTestId("personal-home-v3-attention-overdue")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow).toBe(false);
    });
  }
});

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
  "_agent-screenshots/utang-account-details",
);

const me = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const contactId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const lentRelId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
const oweRelId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3";
const openingId = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
const paymentId = "cccccccc-cccc-4ccc-8ccc-ccccccccccc2";
const pendingId = "cccccccc-cccc-4ccc-8ccc-ccccccccccc3";
const overdueIso = "2025-10-21T00:00:00.000Z";

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

function lentDetail() {
  return {
    id: lentRelId,
    perspective: "Lent",
    creditorUserIdentityId: me,
    creditorContactId: null,
    debtorUserIdentityId: null,
    debtorContactId: contactId,
    currencyCode: "PHP",
          currentBalance: 12_700,
    dueDateUtc: overdueIso,
    status: "Active",
    version: 2,
    updatedAtUtc: "2026-03-01T00:00:00Z",
    createdAtUtc: "2026-10-17T00:00:00Z",
    transactionDate: null,
    isSharedLedger: false,
    isPrivate: true,
    isLedgerOwner: true,
    shareOutcome: "Private",
  };
}

function oweDetail() {
  return {
    id: oweRelId,
    perspective: "Borrowed",
    creditorUserIdentityId: null,
    creditorContactId: contactId,
    debtorUserIdentityId: me,
    debtorContactId: null,
    currencyCode: "PHP",
    currentBalance: 3_400,
    dueDateUtc: overdueIso,
    status: "Active",
    version: 2,
    updatedAtUtc: "2026-03-01T00:00:00Z",
    createdAtUtc: "2026-10-17T12:00:00Z",
    transactionDate: "2026-10-17",
    isSharedLedger: false,
    isPrivate: true,
    isLedgerOwner: true,
    shareOutcome: "Private",
  };
}

function historyFor(relationshipId: string, opening: number) {
  const afterPayment = opening - 500;
  const afterLoan = afterPayment + 200;
  return [
    {
      id: openingId,
      relationshipId,
      entryType: "Loan",
      amount: opening,
      signedDelta: opening,
      balanceAfter: opening,
      notes: "Starting balance",
      dueDateUtc: overdueIso,
      createdByUserIdentityId: me,
      createdAtUtc: "2026-02-20T08:00:00Z",
      status: "Confirmed",
      resolvedByUserIdentityId: null,
      resolvedAtUtc: null,
      disputeReason: null,
      canConfirm: false,
      canDispute: false,
      canCancel: false,
      affectsBalance: true,
      isSharedLedger: false,
      intent: "Regular",
      settlementBalanceSnapshot: null,
      isSettlement: false,
      confirmationSource: "None",
      wasAutoSynced: false,
    },
    {
      id: paymentId,
      relationshipId,
      entryType: "Payment",
      amount: 500,
      signedDelta: -500,
      balanceAfter: afterPayment,
      notes: "Partial payment via GCash",
      dueDateUtc: null,
      createdByUserIdentityId: me,
      createdAtUtc: "2026-02-28T14:30:00Z",
      status: "Confirmed",
      resolvedByUserIdentityId: null,
      resolvedAtUtc: null,
      disputeReason: null,
      canConfirm: false,
      canDispute: false,
      canCancel: false,
      affectsBalance: true,
      isSharedLedger: false,
      intent: "Regular",
      settlementBalanceSnapshot: null,
      isSettlement: false,
      confirmationSource: "None",
      wasAutoSynced: false,
    },
    {
      id: pendingId,
      relationshipId,
      entryType: "Loan",
      amount: 200,
      signedDelta: 200,
      balanceAfter: afterLoan,
      notes: "Extra loan recorded",
      dueDateUtc: null,
      createdByUserIdentityId: me,
      createdAtUtc: "2026-03-01T09:15:00Z",
      status: "Confirmed",
      resolvedByUserIdentityId: null,
      resolvedAtUtc: null,
      disputeReason: null,
      canConfirm: false,
      canDispute: false,
      canCancel: false,
      affectsBalance: true,
      isSharedLedger: false,
      intent: "Regular",
      settlementBalanceSnapshot: null,
      isSettlement: false,
      confirmationSource: "None",
      wasAutoSynced: false,
    },
  ];
}

async function installAccountDetailMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/me")) {
      return json(route, {
        userIdentityId: me,
        accountProfileId: "11111111-1111-4111-8111-111111111111",
      });
    }
    if (url.includes("/api/v1/personal/utang/contacts")) {
      return json(route, [
        {
          id: contactId,
          displayName: "Ana Santos",
          phone: "+639171234567",
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
      ]);
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${lentRelId}/history`)) {
      return json(route, historyFor(lentRelId, 13_000));
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${oweRelId}/history`)) {
      return json(route, historyFor(oweRelId, 3_700));
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${lentRelId}/balance`)) {
      return json(route, {
        relationshipId: lentRelId,
          currentBalance: 12_700,
        currencyCode: "PHP",
        version: 2,
        updatedAtUtc: "2026-03-01T00:00:00Z",
      });
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${oweRelId}/balance`)) {
      return json(route, {
        relationshipId: oweRelId,
        currentBalance: 3_400,
        currencyCode: "PHP",
        version: 2,
        updatedAtUtc: "2026-03-01T00:00:00Z",
      });
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${lentRelId}`)) {
      return json(route, lentDetail());
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${oweRelId}`)) {
      return json(route, oweDetail());
    }
    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return json(route, [lentDetail()]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, [oweDetail()]);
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

test.describe("Utang Account Details screenshots", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installAccountDetailMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
  });

  test("lent + owe · mobile/desktop · light/dark + activity a11y", async ({ page }) => {
    const cases: Array<{
      relId: string;
      perspective: "lent" | "owe";
      w: number;
      h: number;
      theme: "light" | "dark";
      name: string;
    }> = [
      { relId: lentRelId, perspective: "lent", w: 390, h: 844, theme: "light", name: "lent-mobile-light" },
      { relId: lentRelId, perspective: "lent", w: 390, h: 844, theme: "dark", name: "lent-mobile-dark" },
      { relId: lentRelId, perspective: "lent", w: 1280, h: 900, theme: "light", name: "lent-desktop-light" },
      { relId: lentRelId, perspective: "lent", w: 1280, h: 900, theme: "dark", name: "lent-desktop-dark" },
      { relId: oweRelId, perspective: "owe", w: 390, h: 844, theme: "light", name: "owe-mobile-light" },
      { relId: oweRelId, perspective: "owe", w: 1280, h: 900, theme: "dark", name: "owe-desktop-dark" },
    ];

    for (const c of cases) {
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.goto(`/personal/utang/relationships/${c.relId}`, {
        waitUntil: "domcontentloaded",
      });
      const detail = page.getByTestId("personal-utang-detail");
      await expect(detail).toBeVisible({ timeout: 20_000 });
      await expect(detail).toHaveAttribute("data-perspective", c.perspective);
      await setTheme(page, c.theme);
      await page.setViewportSize({ width: c.w, height: c.h });
      await page.waitForTimeout(350);

      await expect(page.getByTestId("utang-balance-card")).toBeVisible();
      await expect(page.getByTestId("utang-detail-avatar")).toBeVisible();
      await expect(page.getByTestId("utang-detail-name")).toBeVisible();
      await expect(page.getByTestId("utang-detail-hero-meta")).toBeVisible();
      if (c.perspective === "lent") {
        await expect(page.getByTestId("utang-detail-hero-meta")).toContainText(
          "Created 17 Oct 2026",
        );
      } else {
        await expect(page.getByTestId("utang-detail-hero-meta")).toContainText(
          "Transaction · 17 Oct 2026",
        );
      }
      await expect(page.getByTestId("utang-detail-quick-actions")).toBeVisible();
      await expect(page.getByTestId("utang-activity-card")).toBeVisible();
      await expect(page.getByTestId("utang-history")).toBeVisible();
      await expect(page.getByTestId("utang-activity-search")).toBeVisible();
      await expect(page.getByTestId("page-header-info-toggle")).toHaveCount(0);
      await expect(page.getByTestId("utang-detail-edit")).toHaveCount(0);
      await expect(page.getByTestId("utang-settle")).toBeVisible();
      await expect(page.getByTestId("utang-settle")).toHaveAttribute("data-appearance", "solid");
      await expect(page.getByTestId("utang-qa-update-balance")).toBeVisible();
      await expect(page.getByTestId("utang-qa-update-balance")).toHaveAttribute(
        "data-appearance",
        "outline",
      );
      await expect(page.getByTestId("utang-detail-avatar")).toHaveText(/AS/i);
      await expect(page.getByTestId("utang-detail-ledger")).toHaveText(/My Record/i);
      await expect(page.getByTestId("utang-detail-contact")).toHaveText(/Local contact/i);
      await expect(page.getByTestId("utang-qa-view-contact")).toBeVisible();
      await expect(page.getByTestId("utang-qa-reminders")).toBeVisible();
      await expect(page.getByTestId("utang-qa-lend")).toHaveText(/Lend/i);
      await expect(page.getByTestId("utang-qa-borrow")).toHaveText(/Borrow/i);
      await expect(page.getByTestId("utang-qa-edit-contact")).toHaveCount(0);

      // Legacy Soft Glass activity / ribbon chrome removed
      await expect(page.locator(".utang-ribbon-card")).toHaveCount(0);
      await expect(page.locator(".utang-detail-glass")).toHaveCount(0);

      const activity = page.getByTestId("utang-activity-card");
      await expect(activity).toHaveAccessibleName(/activity/i);

      await page.screenshot({
        path: path.join(shotDir, `ad-${c.name}.png`),
        fullPage: false,
      });

      if (c.w === 390 && c.name.includes("lent-mobile-light")) {
        await page.getByTestId("utang-history").scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await page.screenshot({
          path: path.join(shotDir, `ad-${c.name}-activity.png`),
          fullPage: false,
        });
      }
    }
  });
});

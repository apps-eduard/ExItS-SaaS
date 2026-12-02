import { expect, test, type Page } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const me = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const contactId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const relationshipId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

function detail() {
  return {
    id: relationshipId,
    perspective: "Lent",
    creditorUserIdentityId: me,
    creditorContactId: null,
    debtorUserIdentityId: null,
    debtorContactId: contactId,
    currencyCode: "PHP",
    currentBalance: 500,
    dueDateUtc: null,
    status: "Active",
    version: 3,
    updatedAtUtc: "2026-01-02T00:00:00Z",
    createdAtUtc: "2026-01-01T00:00:00Z",
    transactionDate: "2026-01-01",
    isSharedLedger: false,
    isPrivate: true,
    isLedgerOwner: true,
    shareOutcome: "Private",
  };
}

async function installMocks(page: Page) {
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
          displayName: "Ana Reyes",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
      ]);
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${relationshipId}/history`)) {
      return json(route, []);
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${relationshipId}/balance`)) {
      return json(route, {
        relationshipId,
        currentBalance: 500,
        currencyCode: "PHP",
        version: 3,
        updatedAtUtc: "2026-01-02T00:00:00Z",
      });
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${relationshipId}`)) {
      return json(route, detail());
    }
    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return json(route, [detail()]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, []);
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
      const key = "exits.pos-client.ui-preferences.v1";
      const raw = localStorage.getItem(key);
      const prefs = raw ? JSON.parse(raw) : {};
      prefs.theme = mode;
      localStorage.setItem(key, JSON.stringify(prefs));
    } catch {
      /* ignore */
    }
  }, theme);
  await page.waitForTimeout(150);
}

test.describe("Utang Settle + Update Balance FormSheets", () => {
  test("opens ExitsFormSheet chrome · light/dark", async ({ page }) => {
    await mockPersonalSession(page);
    await installMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/personal/utang/relationships/${relationshipId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("personal-utang-detail")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("utang-settle")).toBeVisible();
    await expect(page.getByTestId("utang-qa-update-balance")).toBeVisible();

    for (const theme of ["light", "dark"] as const) {
      await setTheme(page, theme);

      await page.getByTestId("utang-settle").click();
      const settle = page.getByTestId("utang-settle-dialog");
      await expect(settle).toBeVisible();
      await expect(settle.getByTestId("utang-settle-dialog-header")).toBeVisible();
      await expect(settle.getByTestId("utang-settle-dialog-handle")).toBeVisible();
      await expect(settle.getByTestId("utang-settle-summary")).toBeVisible();
      await expect(settle.getByTestId("utang-settle-summary")).toContainText("₱");
      await expect(settle.getByTestId("utang-settle-note")).toBeVisible();
      await expect(settle.getByTestId("utang-settle-cancel")).toHaveAttribute(
        "data-appearance",
        "outline",
      );
      await expect(settle.getByTestId("utang-settle-confirm")).toHaveAttribute(
        "data-appearance",
        "solid",
      );
      await settle.getByTestId("utang-settle-dialog-close").click();
      await expect(settle).toBeHidden({ timeout: 8_000 });

      await page.getByTestId("utang-qa-update-balance").click();
      const entry = page.getByTestId("utang-entry-dialog");
      await expect(entry).toBeVisible();
      await expect(entry.getByTestId("utang-entry-dialog-header")).toBeVisible();
      await expect(entry.getByTestId("utang-entry-dialog-head")).toBeVisible();
      await expect(entry.getByTestId("utang-entry-type")).toBeVisible();
      await expect(entry.getByTestId("utang-entry-amount")).toBeVisible();
      await expect(entry.getByTestId("utang-entry-notes")).toBeVisible();
      await expect(entry.getByTestId("utang-entry-cancel")).toHaveAttribute(
        "data-appearance",
        "outline",
      );
      await expect(entry.getByTestId("utang-entry-submit")).toHaveAttribute(
        "data-appearance",
        "solid",
      );
      await expect(entry.getByTestId("utang-entry-dialog-ribbon")).toHaveCount(0);
      await entry.getByTestId("utang-entry-dialog-close").click();
      await expect(entry).toBeHidden({ timeout: 8_000 });
    }

    // Desktop centered dialog presentation
    await page.setViewportSize({ width: 1280, height: 900 });
    await setTheme(page, "light");
    await page.getByTestId("utang-settle").click();
    const settleDesktop = page.getByTestId("utang-settle-dialog");
    await expect(settleDesktop).toBeVisible();
    await expect(settleDesktop).toHaveAttribute(
      "data-presentation",
      "sheet-mobile-dialog-desktop",
    );
    await settleDesktop.getByTestId("utang-settle-dialog-close").click();
    await expect(settleDesktop).toBeHidden({ timeout: 8_000 });
  });
});

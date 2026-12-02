import { expect, test, type Page } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const me = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const contactId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
const relationshipId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const contact = {
  id: contactId,
  displayName: "Ana Reyes",
  phone: null,
  email: null,
  linkedUserIdentityId: null,
  status: "Active",
  createdAtUtc: "2026-01-01T00:00:00Z",
};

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
    if (url.includes(`/api/v1/personal/utang/contacts/${contactId}`)) {
      return json(route, contact);
    }
    if (url.includes("/api/v1/personal/utang/contacts")) {
      return json(route, [contact]);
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

async function assertSheetHeader(page: Page, sheetTestId: string) {
  const sheet = page.getByTestId(sheetTestId);
  await expect(sheet).toBeVisible();
  await expect(sheet.getByTestId(`${sheetTestId}-header`)).toBeVisible();
  await expect(sheet.getByTestId(`${sheetTestId}-close`)).toBeVisible();
  await expect(sheet.getByTestId(`${sheetTestId}-handle`)).toBeVisible();

  const metrics = await page.evaluate((id) => {
    const panel = document.querySelector(`[data-testid="${id}"]`) as HTMLElement | null;
    const hdr = document.querySelector(`[data-testid="${id}-header"]`) as HTMLElement | null;
    const btn = document.querySelector(`[data-testid="${id}-close"]`) as HTMLElement | null;
    const bar = document.querySelector(
      `[data-testid="${id}-handle"] .bottom-sheet__handle-bar`,
    ) as HTMLElement | null;
    if (!panel || !hdr || !btn || !bar) return null;
    const pr = panel.getBoundingClientRect();
    const hr = hdr.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const barR = bar.getBoundingClientRect();
    const cs = getComputedStyle(hdr);
    const body = panel.querySelector(
      ".exits-floating-sheet__body, .exits-action-sheet__body",
    ) as HTMLElement | null;
    return {
      closeW: Math.round(br.width),
      closeH: Math.round(br.height),
      closeRight: Math.round(pr.right - br.right),
      closeTop: Math.round(br.top - pr.top),
      titleCloseAlign: Math.abs(br.top + br.height / 2 - (hr.top + hr.height / 2)) < 5,
      headerPadBottom: cs.paddingBottom,
      handleW: Math.round(barR.width),
      handleH: Math.round(barR.height),
      bodyPadTop: body ? getComputedStyle(body).paddingTop : "",
    };
  }, sheetTestId);

  expect(metrics).not.toBeNull();
  expect(metrics!.closeW).toBe(32);
  expect(metrics!.closeH).toBe(32);
  expect(metrics!.closeRight).toBeGreaterThanOrEqual(14);
  expect(metrics!.closeRight).toBeLessThanOrEqual(18);
  expect(metrics!.closeTop).toBeGreaterThanOrEqual(14);
  expect(metrics!.closeTop).toBeLessThanOrEqual(22);
  expect(metrics!.titleCloseAlign).toBe(true);
  expect(metrics!.headerPadBottom).toBe("8px");
  expect(metrics!.handleW).toBe(32);
  expect(metrics!.handleH).toBe(4);
  expect(metrics!.bodyPadTop).toBe("12px");
}

test.describe("Sheet Header foundation", () => {
  test("Settle · Update Balance · Record borrowed · Edit contact", async ({ page }) => {
    await mockPersonalSession(page);
    await installMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto(`/personal/utang/relationships/${relationshipId}`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("personal-utang-detail")).toBeVisible({ timeout: 20_000 });

    await page.getByTestId("utang-settle").click();
    await assertSheetHeader(page, "utang-settle-dialog");
    await page.getByTestId("utang-settle-dialog-close").click();
    await expect(page.getByTestId("utang-settle-dialog")).toBeHidden({ timeout: 8_000 });

    await page.getByTestId("utang-qa-update-balance").click();
    await assertSheetHeader(page, "utang-entry-dialog");
    await page.getByTestId("utang-entry-dialog-close").click();
    await expect(page.getByTestId("utang-entry-dialog")).toBeHidden({ timeout: 8_000 });

    await page.getByTestId("utang-qa-borrow").click();
    await assertSheetHeader(page, "utang-detail-record");
    await page.getByTestId("utang-detail-record-close").click();
    await expect(page.getByTestId("utang-detail-record")).toBeHidden({ timeout: 8_000 });

    await page.goto(`/personal/people/${contactId}`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("person-detail-page")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("person-detail-qa-options").click();
    await expect(page.getByTestId("person-detail-options-sheet")).toBeVisible();
    await assertSheetHeader(page, "person-detail-options-sheet");
    await page.getByTestId("person-detail-options-edit").click();
    await assertSheetHeader(page, "utang-edit-contact-dialog");
  });
});

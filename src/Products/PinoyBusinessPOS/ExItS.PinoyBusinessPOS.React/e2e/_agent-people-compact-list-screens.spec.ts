/**
 * Visual capture for V1 Personal People directory (alphabetical contact list).
 */
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "_agent-screenshots");

const LOCAL_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const CONNECTED_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const PENDING_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
/** Second "A" contact so letter A is a multi-contact group for spacing checks. */
const LOCAL_A2_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2";
const LINKED_USER_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const PENDING_USER_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installPeopleMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/v1/personal/utang/contacts") && method === "GET") {
      return json(route, [
        {
          id: LOCAL_ID,
          displayName: "Eduard Uytoco",
          phone: "09171234567",
          email: "eduard@example.com",
          resolvedUserIdentityId: null,
          resolvedPublicUserId: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-08-25T00:00:00.000Z",
        },
        {
          id: CONNECTED_ID,
          displayName: "Ana Cruz",
          phone: "09179876543",
          email: "ana@example.com",
          resolvedUserIdentityId: LINKED_USER_ID,
          resolvedPublicUserId: "EX-ANA-0001",
          linkedUserIdentityId: LINKED_USER_ID,
          status: "Active",
          createdAtUtc: "2026-08-25T00:00:00.000Z",
        },
        {
          id: LOCAL_A2_ID,
          displayName: "Alex Rivera",
          phone: "09170002222",
          email: "alex@example.com",
          resolvedUserIdentityId: null,
          resolvedPublicUserId: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-08-26T00:00:00.000Z",
        },
        {
          id: PENDING_ID,
          displayName: "Juan Dela Cruz",
          phone: "09170001111",
          email: "juan@example.com",
          resolvedUserIdentityId: PENDING_USER_ID,
          resolvedPublicUserId: "EX-JUAN-0002",
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-08-25T00:00:00.000Z",
        },
      ]);
    }

    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return json(route, [
        {
          id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
          perspective: "Lent",
          creditorUserIdentityId: null,
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: LOCAL_ID,
          currencyCode: "PHP",
          currentBalance: 4000,
          dueDateUtc: "2020-11-11T00:00:00.000Z",
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-11-01T00:00:00.000Z",
          isLedgerOwner: true,
          isSharedLedger: false,
        },
      ]);
    }

    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, []);
    }

    if (url.includes("/api/v1/personal/connections")) {
      return json(route, [
        {
          id: "99999999-9999-4999-8999-999999999999",
          requesterUserIdentityId: LINKED_USER_ID,
          targetUserIdentityId: PENDING_USER_ID,
          requesterContactId: PENDING_ID,
          requesterDisplayName: "Me",
          requesterPublicUserId: "EX-ME-0000",
          targetPublicUserId: "EX-JUAN-0002",
          status: "Pending",
          createdAtUtc: "2026-11-01T00:00:00.000Z",
          updatedAtUtc: "2026-11-01T00:00:00.000Z",
          expiresAtUtc: "2026-12-01T00:00:00.000Z",
          direction: "Sent",
        },
        {
          id: "88888888-8888-4888-8888-888888888888",
          requesterUserIdentityId: "ffffffff-ffff-4fff-8fff-fffffffffff1",
          targetUserIdentityId: LINKED_USER_ID,
          requesterContactId: null,
          requesterDisplayName: "Maria Santos",
          requesterPublicUserId: "EX-MARIA-0003",
          targetPublicUserId: "EX-ME-0000",
          status: "Pending",
          createdAtUtc: "2026-11-02T00:00:00.000Z",
          updatedAtUtc: "2026-11-02T00:00:00.000Z",
          expiresAtUtc: "2026-12-02T00:00:00.000Z",
          direction: "Received",
        },
      ]);
    }

    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: LINKED_USER_ID,
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 3,
        activeRelationshipCount: 1,
        totalLentBalance: 4000,
        totalBorrowedBalance: 0,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 0,
        sharedWithMeBorrowedBalance: 0,
        sharedWithMeActiveCount: 0,
      });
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

async function assertDirectoryBasics(page: Page) {
  await expect(page.getByTestId("people-list-section")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("page-header-back-people")).toBeVisible();
  await expect(page.getByTestId("people-add-speed-dial-trigger")).toBeVisible();
  await expect(page.getByTestId("people-list-summary")).toBeVisible();
  await expect(page.getByTestId("people-list-summary-count")).toHaveText("4 People");
  await expect(page.getByTestId("people-search")).toBeVisible();
  await expect(page.getByTestId("people-filter")).toBeVisible();
  await expect(page.getByTestId("people-sort")).toBeVisible();
  await expect(page.getByTestId("people-sort")).toHaveAttribute("data-direction", "asc");
  await expect(page.getByTestId("people-status-filters")).toBeVisible();
  await expect(page.getByTestId("people-list")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId(`people-row-${LOCAL_ID}`)).toBeVisible();
  await expect(page.getByTestId(`people-row-status-${LOCAL_ID}`)).toHaveText("Local Contact");
  await expect(page.getByTestId(`people-row-status-${CONNECTED_ID}`)).toHaveText("Connected");
  await expect(page.getByTestId(`people-row-status-${PENDING_ID}`)).toHaveText("Pending");
  // Alphabetical letter headings (A / E / J) — A is multi-contact
  await expect(page.locator(".people-directory__letter-label").filter({ hasText: "A" })).toBeVisible();
  await expect(page.locator(".people-directory__letter-label").filter({ hasText: "E" })).toBeVisible();
  await expect(page.locator(".people-directory__letter-label").filter({ hasText: "J" })).toBeVisible();
  await expect(page.getByTestId(`people-row-${LOCAL_A2_ID}`)).toBeVisible();
  await expect(page.getByText(/I Lent/i)).toHaveCount(0);
  await expect(page.getByText(/I Owe/i)).toHaveCount(0);
  await expect(page.getByTestId("people-table")).toHaveCount(0);
  await expect(page.getByTestId("people-list-ribbon")).toHaveCount(0);
}

test("capture People directory — mobile/desktop light/dark", async ({ page }) => {
  test.setTimeout(120_000);
  await mockPersonalSession(page);
  await installPeopleMocks(page);
  await signInAsPersonal(page);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });

  // Mobile light
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/personal/people");
  await expect(page).toHaveURL(/\/personal\/people/);
  await setTheme(page, "light");
  await assertDirectoryBasics(page);

  // Compact group spacing — identical for 1-contact and multi-contact groups
  const spacing = await page.evaluate(() => {
    const history = document.querySelector(".people-directory__history");
    const blocks = [...document.querySelectorAll(".people-directory__letter-block")];
    const historyGap = history ? getComputedStyle(history).gap : null;
    const measure = (block: Element) => {
      const letter = block.querySelector(".people-directory__letter");
      const row = block.querySelector(".people-directory-row, .people-mobile-row");
      const letterCs = letter ? getComputedStyle(letter) : null;
      const rowCs = row ? getComputedStyle(row) : null;
      return {
        letterMarginBottom: letterCs?.marginBottom ?? null,
        rowPaddingTop: rowCs?.paddingTop ?? null,
        rowPaddingBottom: rowCs?.paddingBottom ?? null,
        rowMinHeight: rowCs?.minHeight ?? null,
        rowCount: block.querySelectorAll(".people-directory-row, .people-mobile-row").length,
      };
    };
    const name = document.querySelector(".people-directory-row__name");
    const status = document.querySelector(".people-directory-row__status");
    const avatar = document.querySelector(".people-directory-row__avatar");
    return {
      historyGap,
      historyRowGap: history ? getComputedStyle(history).rowGap : null,
      groups: blocks.map(measure),
      nameFs: name ? getComputedStyle(name).fontSize : null,
      nameFw: name ? getComputedStyle(name).fontWeight : null,
      statusFs: status ? getComputedStyle(status).fontSize : null,
      avatar: avatar
        ? { w: getComputedStyle(avatar).width, h: getComputedStyle(avatar).height }
        : null,
    };
  });
  const gap = spacing.historyRowGap ?? spacing.historyGap;
  expect(gap).toBe("8px");
  expect(spacing.groups.length).toBeGreaterThanOrEqual(3);
  const multi = spacing.groups.find((g) => g.rowCount >= 2);
  const single = spacing.groups.find((g) => g.rowCount === 1);
  expect(multi).toBeTruthy();
  expect(single).toBeTruthy();
  for (const g of [multi!, single!]) {
    expect(g.letterMarginBottom).toBe("6px");
    expect(g.rowPaddingTop).toBe("8px");
    expect(g.rowPaddingBottom).toBe("8px");
    expect(g.rowMinHeight === "0px" || g.rowMinHeight === "auto").toBeTruthy();
  }
  expect(spacing.nameFs).toBe("14px");
  expect(spacing.nameFw).toBe("600");
  expect(spacing.statusFs).toBe("12px");
  expect(spacing.avatar).toEqual({ w: "44px", h: "44px" });

  // A–Z → Z–A toggle preserves filter tabs and reverses letter order
  const letterLabels = page.locator(".people-directory__letter-label");
  await expect(letterLabels.first()).toHaveText("A");
  await page.getByTestId("people-sort").click();
  await expect(page.getByTestId("people-sort")).toHaveAttribute("data-direction", "desc");
  await expect(letterLabels.first()).toHaveText("J");
  await expect(page.getByTestId("people-status-filters")).toBeVisible();
  await page.getByTestId("people-sort").click();
  await expect(page.getByTestId("people-sort")).toHaveAttribute("data-direction", "asc");
  await expect(letterLabels.first()).toHaveText("A");

  await page.screenshot({
    path: path.join(OUT_DIR, "people-directory-compact-spacing-390-light.png"),
    fullPage: false,
  });
  await page.screenshot({
    path: path.join(OUT_DIR, "people-directory-390-light.png"),
    fullPage: false,
  });

  // Shared action sheet — open, close by backdrop, reopen for screenshot
  await page.getByTestId("people-add-speed-dial-trigger").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toBeVisible();
  await expect(page.getByText("Create and manage a personal contact.")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-action-sheet-390-light.png"),
    fullPage: false,
  });
  await page.getByTestId("people-add-speed-dial-actions-backdrop").click({ position: { x: 10, y: 10 } });
  await expect(page.getByTestId("people-add-speed-dial-actions")).toHaveCount(0);

  // Last contact row remains keyboard-focusable (a11y)
  const lastRow = page.getByTestId(`people-row-${PENDING_ID}`);
  await lastRow.focus();
  await expect(lastRow).toBeFocused();

  // Mobile dark
  await setTheme(page, "dark");
  await page.getByTestId("people-add-speed-dial-trigger").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-action-sheet-390-dark.png"),
    fullPage: false,
  });
  await page.getByTestId("people-add-speed-dial-actions-close").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toHaveCount(0);
  await page.screenshot({
    path: path.join(OUT_DIR, "people-directory-390-dark.png"),
    fullPage: false,
  });

  // Desktop light — same directory list (no Soft Glass table)
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/personal/people");
  await setTheme(page, "light");
  await assertDirectoryBasics(page);
  await page.screenshot({
    path: path.join(OUT_DIR, "people-directory-1440-light.png"),
    fullPage: false,
  });
  await page.getByTestId("people-add-speed-dial-trigger").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-action-sheet-1440-light.png"),
    fullPage: false,
  });
  await page.getByTestId("people-add-speed-dial-actions-close").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toHaveCount(0);

  // Desktop dark
  await setTheme(page, "dark");
  await page.getByTestId("people-add-speed-dial-trigger").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-action-sheet-1440-dark.png"),
    fullPage: false,
  });
  await page.getByTestId("people-add-speed-dial-actions-close").click();
  await expect(page.getByTestId("people-add-speed-dial-actions")).toHaveCount(0);
  await page.screenshot({
    path: path.join(OUT_DIR, "people-directory-1440-dark.png"),
    fullPage: false,
  });

  // Row opens stacked contact sheet
  await page.getByTestId(`people-row-${LOCAL_ID}`).click();
  const sheet = page.getByTestId(`personal-contact-sheet-${LOCAL_ID}`);
  await expect(sheet).toHaveAttribute("data-open", "true", { timeout: 10000 });
  await expect(page.getByTestId(`personal-contact-sheet-name-${LOCAL_ID}`)).toHaveText(
    "Eduard Uytoco",
  );
});

test("capture People add workflows — local form, ExItS search, connection requests", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await mockPersonalSession(page);
  await installPeopleMocks(page);
  await signInAsPersonal(page);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/personal/people?add=1&kind=walkin");
  await setTheme(page, "light");
  await expect(page.getByTestId("person-form-page")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId("person-display-name")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-add-local-390-light.png"),
    fullPage: false,
  });
  await setTheme(page, "dark");
  await page.screenshot({
    path: path.join(OUT_DIR, "people-add-local-390-dark.png"),
    fullPage: false,
  });

  await page.goto("/personal/people?add=1&kind=exits");
  await setTheme(page, "light");
  await expect(page.getByTestId("person-form-page")).toBeVisible({ timeout: 15000 });
  await expect(page.getByText("Connect with people")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-add-exits-390-light.png"),
    fullPage: false,
  });
  await setTheme(page, "dark");
  await page.screenshot({
    path: path.join(OUT_DIR, "people-add-exits-390-dark.png"),
    fullPage: false,
  });

  await page.goto("/personal/invitations");
  await setTheme(page, "light");
  await expect(page.getByTestId("invitations-page")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId("invitations-page-title")).toHaveText("Connection requests");
  await expect(page.getByTestId("invitations-tabs")).toBeVisible();
  await page.screenshot({
    path: path.join(OUT_DIR, "people-connection-requests-390-light.png"),
    fullPage: false,
  });
  await setTheme(page, "dark");
  await page.screenshot({
    path: path.join(OUT_DIR, "people-connection-requests-390-dark.png"),
    fullPage: false,
  });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/personal/people?add=1&kind=walkin");
  await setTheme(page, "light");
  await expect(page.getByTestId("person-form-page")).toBeVisible({ timeout: 15000 });
  await page.screenshot({
    path: path.join(OUT_DIR, "people-add-local-1440-light.png"),
    fullPage: false,
  });

  await page.goto("/personal/people?add=1&kind=exits");
  await setTheme(page, "light");
  await expect(page.getByTestId("person-form-page")).toBeVisible({ timeout: 15000 });
  await page.screenshot({
    path: path.join(OUT_DIR, "people-add-exits-1440-light.png"),
    fullPage: false,
  });

  await page.goto("/personal/invitations");
  await setTheme(page, "light");
  await expect(page.getByTestId("invitations-page")).toBeVisible({ timeout: 15000 });
  await page.screenshot({
    path: path.join(OUT_DIR, "people-connection-requests-1440-light.png"),
    fullPage: false,
  });
  await setTheme(page, "dark");
  await page.screenshot({
    path: path.join(OUT_DIR, "people-connection-requests-1440-dark.png"),
    fullPage: false,
  });
});


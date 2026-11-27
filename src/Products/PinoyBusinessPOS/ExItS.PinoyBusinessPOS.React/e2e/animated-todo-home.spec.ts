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
  "_agent-screenshots/animated-todo",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const now = Date.now();
const todayIso = new Date(now + 2 * 60 * 60 * 1000).toISOString();
const upcomingIso = new Date(now + 3 * 24 * 60 * 60 * 1000).toISOString();
const overdueIso = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();

function makeTodo(
  id: string,
  title: string,
  dueAtUtc: string | null,
  status: "Open" | "Completed" = "Open",
) {
  return {
    id,
    ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    title,
    notes: null,
    dueAtUtc,
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    status,
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-02T00:00:00Z",
    completedAtUtc: status === "Completed" ? "2026-01-02T00:00:00Z" : null,
    version: 1,
  };
}

const populatedTodos = [
  makeTodo("11111111-1111-4111-8111-111111111101", "Confirm repayment with Ana", todayIso),
  makeTodo("11111111-1111-4111-8111-111111111102", "Review store credit", todayIso),
  makeTodo("11111111-1111-4111-8111-111111111103", "Call Ben", todayIso),
  makeTodo("11111111-1111-4111-8111-111111111104", "Grocery list", todayIso),
  makeTodo("11111111-1111-4111-8111-111111111105", "Send reminder", todayIso),
  makeTodo("11111111-1111-4111-8111-111111111106", "Sixth today task", todayIso),
  makeTodo("11111111-1111-4111-8111-111111111201", "Plan trip", upcomingIso),
  makeTodo("11111111-1111-4111-8111-111111111301", "Overdue invoice", overdueIso),
];

async function installHomeMocks(page: Page, todos: unknown[]) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 2,
        activeRelationshipCount: 1,
        totalLentBalance: 100,
        totalBorrowedBalance: 20,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 0,
        sharedWithMeBorrowedBalance: 0,
        sharedWithMeActiveCount: 0,
      });
    }
    if (url.includes("/api/v1/personal/todos")) {
      const method = route.request().method();
      if (method === "GET") return json(route, todos);
      if (method === "POST" && url.includes("/complete")) {
        const id = url.split("/todos/")[1]?.split("/")[0];
        const row = (todos as Array<{ id: string }>).find((t) => t.id === id);
        return json(route, {
          ...row,
          status: "Completed",
          completedAtUtc: new Date().toISOString(),
          version: 2,
        });
      }
      return json(route, {});
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

test.describe("Animated To-do Home widget", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test("Studio + Home populated / empty / max-five", async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=animated-todo", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-animated-todo")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("studio-todo-colors")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "studio-animated-todo-light-1280.png"),
      fullPage: false,
    });
    await page.getByTestId("studio-todo-home-preview").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-todo-home-preview-1280.png"),
      fullPage: false,
    });
    await page.getByTestId("studio-todo-card-empty-overdue").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-todo-empty-states-1280.png"),
      fullPage: false,
    });

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.getByTestId("studio-todo-home-preview").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-animated-todo-dark-1280.png"),
      fullPage: false,
    });
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.dataset.theme = "light";
      document.documentElement.setAttribute("data-exs-theme", "light");
    });

    await mockPersonalSession(page);
    await installHomeMocks(page, populatedTodos);
    await signInAsPersonal(page);

    const viewports: Array<{ name: string; width: number; height: number }> = [
      { name: "320", width: 320, height: 844 },
      { name: "375", width: 375, height: 844 },
      { name: "390", width: 390, height: 844 },
      { name: "430", width: 430, height: 932 },
      { name: "landscape-844x390", width: 844, height: 390 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "desktop-1280", width: 1280, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
      await expect(page.getByTestId("personal-home-v3-todo-heading-icon")).toBeVisible();
      await expect(page.getByTestId("personal-home-v3-todo-view-all")).toBeVisible();
      await expect(
        page.getByTestId("personal-home-v3-todo-view-all").locator("svg.lucide-arrow-right"),
      ).toHaveCount(1);
      await expect(
        page.getByTestId("personal-home-v3-todo-view-all").locator("svg.lucide-chevron-right"),
      ).toHaveCount(0);

      await expect(page.getByTestId("personal-home-v3-todo-today")).toContainText("6");
      const list = page.getByTestId("personal-home-v3-todo-list-today");
      await expect(list.locator("[data-testid^='personal-home-v3-todo-item-']")).toHaveCount(5);

      const check = page
        .locator("[data-testid^='personal-home-v3-todo-check-']")
        .first();
      const box = check.locator(".exits-task-check__box");
      const boxBox = await box.boundingBox();
      expect(boxBox?.width).toBeGreaterThanOrEqual(21);
      expect(boxBox?.width).toBeLessThanOrEqual(23);
      expect(boxBox?.height).toBeGreaterThanOrEqual(21);
      expect(boxBox?.height).toBeLessThanOrEqual(23);
      const target = await check.boundingBox();
      expect(target?.width).toBeGreaterThanOrEqual(44);
      expect(target?.height).toBeGreaterThanOrEqual(44);

      const firstRow = list.locator("[data-testid^='personal-home-v3-todo-item-']").first();
      const rowBox = await firstRow.boundingBox();
      expect(rowBox?.height).toBeGreaterThanOrEqual(60);

      const title = firstRow.locator(".exits-task-title").first();
      const titleBox = await title.boundingBox();
      const detail = firstRow.locator(".exits-home-todo-row__detail").first();
      const detailBox = await detail.boundingBox();
      if (boxBox && titleBox && rowBox) {
        /* Visible box aligned to row/line start */
        expect(Math.abs(boxBox.x - rowBox.x)).toBeLessThanOrEqual(2);
        /* Title + due date share the content column (~12px after checkbox) */
        const gap = titleBox.x - (boxBox.x + boxBox.width);
        expect(gap).toBeGreaterThanOrEqual(10);
        expect(gap).toBeLessThanOrEqual(14);
        if (detailBox) {
          expect(Math.abs(detailBox.x - titleBox.x)).toBeLessThanOrEqual(2);
        }
      }

      const menu = firstRow.locator(".exits-home-todo-row__menu");
      const menuBox = await menu.boundingBox();
      if (rowBox && menuBox) {
        const menuCenter = menuBox.y + menuBox.height / 2;
        const rowCenter = rowBox.y + rowBox.height / 2;
        expect(Math.abs(menuCenter - rowCenter)).toBeLessThanOrEqual(4);
      }

      const rows = list.locator(".exits-home-todo-row");
      const rowCount = await rows.count();
      expect(rowCount).toBe(5);
      for (let i = 0; i < rowCount; i++) {
        const border = await rows.nth(i).evaluate((el) => getComputedStyle(el).borderBottomWidth);
        if (i < rowCount - 1) {
          expect(border).toBe("1px");
        } else {
          expect(border).toBe("0px");
        }
      }

      await page.locator('[data-testid="personal-home-v3-tasks"]').scrollIntoViewIfNeeded();
      await page.screenshot({
        path: path.join(shotDir, `home-todo-populated-${vp.name}.png`),
        fullPage: false,
      });
    }

    // Complete one today task → still ≤5 visible, sixth may reveal
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId("personal-home-v3-todo-today").click();
    const firstCheck = page.locator("[data-testid^='personal-home-v3-todo-check-']").first();
    await firstCheck.click();
    await page.waitForTimeout(700);
    await expect(page.getByTestId("personal-home-v3-todo-list-today").locator("[data-testid^='personal-home-v3-todo-item-']")).toHaveCount(5);
    await page.screenshot({
      path: path.join(shotDir, "home-todo-after-complete-390.png"),
      fullPage: false,
    });

    // Empty states on Home (fresh mocks + reload clears React Query cache)
    await page.unroute("**/platform-api/**");
    await mockPersonalSession(page);
    await installHomeMocks(page, []);
    await page.reload({ waitUntil: "domcontentloaded" });
    await signInAsPersonal(page);
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("personal-home-v3-todo-empty")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("personal-home-v3-todo-empty")).toContainText("caught up");

    const emptyWidths = [320, 375, 390, 430] as const;
    const cardHeights: Record<string, number> = {};

    for (const width of emptyWidths) {
      await page.setViewportSize({ width, height: width >= 430 ? 932 : 844 });
      await page.getByTestId("personal-home-v3-todo-today").click();
      const emptyHost = page.getByTestId("personal-home-v3-todo-empty");
      await expect(emptyHost).toBeVisible({ timeout: 10000 });
      await expect(emptyHost).toContainText("caught up");

      const icon = emptyHost.locator(".exits-home-todo-empty__icon");
      const glyph = emptyHost.locator(".exits-home-todo-empty__glyph");
      await expect(icon).toBeVisible();
      await expect(glyph).toBeVisible();
      const iconBox = await icon.boundingBox();
      const glyphBox = await glyph.boundingBox();
      expect(iconBox).toBeTruthy();
      expect(glyphBox).toBeTruthy();
      expect(iconBox!.width).toBeGreaterThanOrEqual(39);
      expect(iconBox!.width).toBeLessThanOrEqual(41);
      expect(iconBox!.height).toBeGreaterThanOrEqual(39);
      expect(iconBox!.height).toBeLessThanOrEqual(41);
      expect(glyphBox!.width).toBeGreaterThanOrEqual(21);
      expect(glyphBox!.width).toBeLessThanOrEqual(23);

      const padBlock = await emptyHost.evaluate((el) => {
        const s = getComputedStyle(el);
        return { top: s.paddingTop, bottom: s.paddingBottom };
      });
      expect(padBlock.top).toBe("8px");
      expect(padBlock.bottom).toBe("8px");

      const addCta = page.getByTestId("personal-home-v3-todo-empty-add");
      await expect(addCta).toBeVisible();
      const ctaBox = await addCta.boundingBox();
      expect(ctaBox?.height).toBeGreaterThanOrEqual(35);
      expect(ctaBox?.height).toBeLessThanOrEqual(37);
      const hit = page.locator(".exits-home-todo-empty__action-hit");
      const hitBox = await hit.boundingBox();
      expect(hitBox?.height).toBeGreaterThanOrEqual(35);
      expect(hitBox?.height).toBeLessThanOrEqual(37);
      /* Layout 36px + ::before ±4px = 44px accessible target */
      expect((hitBox?.height ?? 0) + 8).toBeGreaterThanOrEqual(44);

      const card = page.getByTestId("personal-home-v3-tasks");
      await card.scrollIntoViewIfNeeded();
      const todayEmptyBox = await emptyHost.boundingBox();
      const todayCard = await card.boundingBox();
      if (width === 390 && todayCard && todayEmptyBox) {
        cardHeights.today = Math.round(todayCard.height);
        cardHeights.todayEmpty = Math.round(todayEmptyBox.height);
        expect(todayEmptyBox.height).toBeLessThanOrEqual(160);
        expect(todayCard.height).toBeLessThanOrEqual(300);
      }
      await page.screenshot({
        path: path.join(shotDir, `home-todo-empty-today-${width}.png`),
        fullPage: false,
      });

      await page.getByTestId("personal-home-v3-todo-upcoming").click();
      const upcomingEmpty = page.getByTestId("personal-home-v3-todo-empty");
      await expect(upcomingEmpty).toContainText("Nothing coming up");
      await expect(page.getByTestId("personal-home-v3-todo-empty-add")).toBeVisible();
      const upcomingEmptyBox = await upcomingEmpty.boundingBox();
      const upcomingCard = await card.boundingBox();
      if (width === 390 && upcomingCard && upcomingEmptyBox) {
        cardHeights.upcoming = Math.round(upcomingCard.height);
        cardHeights.upcomingEmpty = Math.round(upcomingEmptyBox.height);
        expect(upcomingEmptyBox.height).toBeLessThanOrEqual(160);
        expect(upcomingCard.height).toBeLessThanOrEqual(300);
      }
      await page.screenshot({
        path: path.join(shotDir, `home-todo-empty-upcoming-${width}.png`),
        fullPage: false,
      });

      await page.getByTestId("personal-home-v3-todo-overdue").click();
      const overdueEmpty = page.getByTestId("personal-home-v3-todo-empty");
      await expect(overdueEmpty).toContainText("No overdue tasks");
      await expect(page.getByTestId("personal-home-v3-todo-empty-add")).toHaveCount(0);
      await expect(page.locator(".exits-home-todo-empty__action-hit")).toHaveCount(0);
      const overdueEmptyBox = await overdueEmpty.boundingBox();
      const overdueCard = await card.boundingBox();
      if (width === 390 && overdueCard && overdueEmptyBox) {
        cardHeights.overdue = Math.round(overdueCard.height);
        cardHeights.overdueEmpty = Math.round(overdueEmptyBox.height);
        /* Overdue omits CTA — empty block must be shorter than Today/Upcoming */
        expect(overdueEmptyBox.height).toBeLessThan(cardHeights.todayEmpty - 30);
        expect(overdueEmptyBox.height).toBeLessThanOrEqual(120);
      }
      await page.screenshot({
        path: path.join(shotDir, `home-todo-empty-overdue-${width}.png`),
        fullPage: false,
      });
    }

    // Full home with Recent Activity below To-do (empty)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByTestId("personal-home-v3-todo-today").click();
    await page.getByTestId("personal-home-v3-activity").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "home-todo-empty-with-activity-390.png"),
      fullPage: false,
    });

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.getByTestId("personal-home-v3-tasks").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "home-todo-empty-today-dark-390.png"),
      fullPage: false,
    });

    // Persist measured heights for report (console + file via attach not needed)
    console.log("TODO_EMPTY_CARD_HEIGHTS", JSON.stringify(cardHeights));
  });
});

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

const now = Date.now();
const todayIso = new Date(now).toISOString();
const upcomingIso = new Date(now + 4 * 24 * 60 * 60 * 1000).toISOString();
const overdueIso = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();

async function installHomeV3Mocks(page: Page) {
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
        totalBorrowedBalance: 50,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 0,
        sharedWithMeBorrowedBalance: 0,
        sharedWithMeActiveCount: 0,
      });
    }
    if (url.includes("/api/v1/personal/todos")) {
      return json(route, [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          title: "Pay Ana today",
          notes: null,
          dueAtUtc: todayIso,
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          priority: "Normal",
          status: "Open",
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: todayIso,
          updatedAtUtc: todayIso,
          completedAtUtc: null,
          version: 1,
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          title: "Follow up next week",
          notes: null,
          dueAtUtc: upcomingIso,
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          priority: "Normal",
          status: "Open",
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: todayIso,
          updatedAtUtc: todayIso,
          completedAtUtc: null,
          version: 1,
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          title: "Overdue receipt",
          notes: null,
          dueAtUtc: overdueIso,
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          priority: "High",
          status: "Open",
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: todayIso,
          updatedAtUtc: todayIso,
          completedAtUtc: null,
          version: 1,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function indicatorBox(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector(
      '[data-testid="personal-home-v3-todo-tabs"] [data-slot="tabs-indicator"]',
    ) as HTMLElement | null;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
  });
}

test.describe("Personal Home V3 To-Do Animate UI tabs", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
  });

  test("390: sliding indicator, filtering, single View all", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await clientNavigate(page, "/personal/home");

    const section = page.getByTestId("personal-home-v3-tasks");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20_000 });
    await expect(section).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-todo-tabs")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-todo-view-all")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-todo-view-all")).toHaveAttribute(
      "href",
      "/personal/todo",
    );

    await expect(page.getByTestId("personal-home-v3-todo-today")).toContainText("1");
    await expect(page.getByTestId("personal-home-v3-todo-upcoming")).toContainText("1");
    await expect(page.getByTestId("personal-home-v3-todo-overdue")).toContainText("1");

    const viewAllCount = await section.locator("a,button").filter({ hasText: /view all/i }).count();
    expect(viewAllCount).toBe(1);

    const todayItem = page.getByTestId(
      "personal-home-v3-todo-item-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    );
    const upcomingItem = page.getByTestId(
      "personal-home-v3-todo-item-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
    );
    const overdueItem = page.getByTestId(
      "personal-home-v3-todo-item-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
    );

    await expect(todayItem).toBeVisible();
    const before = await indicatorBox(page);
    expect(before).not.toBeNull();

    await page.getByTestId("personal-home-v3-todo-upcoming").click();
    await expect(page.getByTestId("personal-home-v3-todo-panel-upcoming")).toBeVisible();
    await expect(upcomingItem).toBeVisible();
    await expect(todayItem).toHaveCount(0);

    await page.waitForTimeout(280);
    const afterUpcoming = await indicatorBox(page);
    expect(afterUpcoming).not.toBeNull();
    expect(afterUpcoming!.x).toBeGreaterThan(before!.x);

    await page.getByTestId("personal-home-v3-todo-overdue").click();
    await expect(page.getByTestId("personal-home-v3-todo-panel-overdue")).toBeVisible();
    await expect(overdueItem).toBeVisible();
    await page.waitForTimeout(280);
    const afterOverdue = await indicatorBox(page);
    expect(afterOverdue).not.toBeNull();
    expect(afterOverdue!.x).toBeGreaterThan(afterUpcoming!.x);

    const indicators = await page
      .locator('[data-testid="personal-home-v3-todo-tabs"] [data-slot="tabs-indicator"]')
      .count();
    expect(indicators).toBe(1);

    await page.screenshot({
      path: path.join(shotDir, "home-v3-todo-tabs-390-light.png"),
      fullPage: false,
    });

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
      document
        .querySelector('[data-testid="personal-home-v3-page"]')
        ?.setAttribute("data-exs-theme", "dark");
    });
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(shotDir, "home-v3-todo-tabs-390-dark.png"),
      fullPage: false,
    });
  });

  for (const width of [320, 360, 430, 768, 1280] as const) {
    test(`${width}px: tabs usable without overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-home-v3-todo-tabs")).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByTestId("personal-home-v3-todo-view-all")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow).toBe(false);
    });
  }
});

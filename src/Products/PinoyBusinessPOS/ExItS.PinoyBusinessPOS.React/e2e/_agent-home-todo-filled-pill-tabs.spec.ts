import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const now = Date.now();
const todayIso = new Date(now + 2 * 60 * 60 * 1000).toISOString();
const upcomingIso = new Date(now + 3 * 24 * 60 * 60 * 1000).toISOString();
const overdueIso = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();

function todo(id: string, title: string, dueAtUtc: string) {
  return {
    id,
    ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    title,
    notes: null,
    dueAtUtc,
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    status: "Open",
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-02T00:00:00Z",
    completedAtUtc: null,
    version: 1,
  };
}

const todos = [
  todo("11111111-1111-4111-8111-111111111101", "Today A", todayIso),
  todo("11111111-1111-4111-8111-111111111102", "Today B", todayIso),
  todo("11111111-1111-4111-8111-111111111201", "Upcoming A", upcomingIso),
  todo("11111111-1111-4111-8111-111111111301", "Overdue A", overdueIso),
];

test.describe("Home To-do filled-pill Tabs", () => {
  test("uses Soft-neutral Pill track with Preferences primary selected indicator", async ({
    page,
  }) => {
    await mockPersonalSession(page);
    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      if (url.includes("/api/v1/personal/dashboard")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
            accountProfileId: "11111111-1111-4111-8111-111111111111",
            accountClass: "Personal",
            utangAvailable: true,
            contactCount: 0,
            activeRelationshipCount: 0,
            totalLentBalance: 0,
            totalBorrowedBalance: 0,
            pendingConfirmationCount: 0,
            sharedWithMeLentBalance: 0,
            sharedWithMeBorrowedBalance: 0,
            sharedWithMeActiveCount: 0,
          }),
        });
        return;
      }
      if (url.includes("/api/v1/personal/todos") && route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos),
        });
        return;
      }
      if (url.includes("/api/v1/personal/")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "[]",
        });
        return;
      }
      await route.fallback();
    });

    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });

    const list = page.getByTestId("personal-home-v3-todo-tabs");
    await expect(list).toBeVisible({ timeout: 20_000 });
    await expect(list).toHaveAttribute("data-appearance", "filled-pill");
    await expect(page.getByTestId("personal-home-v3-todo-today")).toContainText("2");

    const chrome = await list.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        radius: cs.borderRadius,
        borderWidth: cs.borderTopWidth,
        boxShadow: cs.boxShadow,
      };
    });
    expect(chrome.radius === "9999px" || Number.parseFloat(chrome.radius) >= 999).toBeTruthy();
    expect(chrome.borderWidth).toBe("0px");
    expect(chrome.boxShadow === "none" || chrome.boxShadow === "").toBeTruthy();

    await page.getByTestId("personal-home-v3-todo-upcoming").click();
    await expect(page.getByTestId("personal-home-v3-todo-upcoming")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.getByTestId("personal-home-v3-todo-panel-upcoming")).toBeVisible();
  });
});

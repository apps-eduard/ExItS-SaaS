import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const OPEN_ID = "11111111-1111-4111-8111-111111111911";
const DONE_ID = "11111111-1111-4111-8111-111111111912";

function todo(partial: Record<string, unknown>) {
  return {
    ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    notes: null,
    dueAtUtc: null,
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-02T00:00:00Z",
    completedAtUtc: null,
    version: 1,
    ...partial,
  };
}

test.describe("Completed to-do + Form Sheet height", () => {
  test("completed row blocks Details; reopen via checkbox; sheet is content-capped", async ({
    page,
  }) => {
    await mockPersonalSession(page);

    let todos = [
      todo({ id: OPEN_ID, title: "Open task", status: "Open" }),
      todo({
        id: DONE_ID,
        title: "Done task",
        status: "Completed",
        completedAtUtc: "2026-01-03T00:00:00Z",
      }),
    ];

    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      if (url.includes(`/api/v1/personal/todos/${DONE_ID}/reopen`) && method === "POST") {
        todos = todos.map((row) =>
          row.id === DONE_ID
            ? { ...row, status: "Open", completedAtUtc: null, version: row.version + 1 }
            : row,
        );
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos.find((row) => row.id === DONE_ID)),
        });
        return;
      }

      if (url.includes("/api/v1/personal/todos") && method === "GET") {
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
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/personal/todo");
    await expect(page.getByTestId("personal-todo-hub")).toBeVisible({ timeout: 20_000 });

    await expect(page.getByTestId(`todo-title-${DONE_ID}`)).toBeVisible();
    await expect(page.locator(`a[href="/personal/todo/${DONE_ID}"]`)).toHaveCount(0);
    await expect(page.getByTestId(`todo-edit-${DONE_ID}`)).toHaveCount(0);
    await expect(page.getByTestId(`todo-delete-${DONE_ID}`)).toBeVisible();
    await expect(page.getByTestId(`todo-edit-${OPEN_ID}`)).toBeVisible();

    await page.getByTestId(`todo-title-${DONE_ID}`).click();
    await expect(page).toHaveURL(/\/personal\/todo\/?(\?|$)/);

    await page.getByTestId(`todo-reopen-${DONE_ID}`).click();
    await expect.poll(() => todos.find((row) => row.id === DONE_ID)?.status).toBe("Open");

    await page.getByTestId("todo-new-todo").click();
    const sheet = page.getByTestId("todo-create-sheet");
    await expect(sheet).toBeVisible();
    const metrics = await sheet.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        height: el.getBoundingClientRect().height,
        maxHeight: cs.maxHeight,
        viewport: window.innerHeight,
      };
    });
    expect(metrics.height).toBeLessThan(metrics.viewport - 48);
    expect(metrics.maxHeight).not.toBe("none");

    await page.getByTestId("todo-create-cancel").click();
    await expect(sheet).toBeHidden();
  });
});

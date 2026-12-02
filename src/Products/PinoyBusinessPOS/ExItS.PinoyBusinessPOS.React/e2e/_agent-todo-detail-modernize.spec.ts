import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const TODO_ID = "11111111-1111-4111-8111-111111111901";

const sampleTodo = {
  id: TODO_ID,
  ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  title: "Modernize detail sample",
  notes: "Keep notes visible",
  dueAtUtc: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
  reminderAtUtc: null,
  reminderNotifiedAtUtc: null,
  priority: "High",
  status: "Open",
  relatedEntityType: null,
  relatedEntityId: null,
  createdAtUtc: "2026-01-01T00:00:00Z",
  updatedAtUtc: "2026-01-02T00:00:00Z",
  completedAtUtc: null,
  version: 3,
};

test.describe("To-do Detail modernization", () => {
  test("contextual chrome, badges, edit form, and save toast", async ({ page }) => {
    await mockPersonalSession(page);

    let savedBody: Record<string, unknown> | null = null;
    let currentTodo = { ...sampleTodo };

    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      if (url.includes(`/api/v1/personal/todos/${TODO_ID}`) && method === "PUT") {
        savedBody = JSON.parse(route.request().postData() ?? "{}") as Record<string, unknown>;
        currentTodo = {
          ...currentTodo,
          title: String(savedBody.title ?? currentTodo.title),
          notes: String(savedBody.notes ?? currentTodo.notes),
          priority: String(savedBody.priority ?? currentTodo.priority),
          version: currentTodo.version + 1,
        };
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(currentTodo),
        });
        return;
      }

      if (url.includes(`/api/v1/personal/todos/${TODO_ID}`) && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(currentTodo),
        });
        return;
      }

      if (url.includes("/api/v1/personal/todos") && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([currentTodo]),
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
    await page.goto(`/personal/todo/${TODO_ID}`);

    const detail = page.getByTestId("personal-todo-detail");
    await expect(detail).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("page-header-back-todo-detail")).toBeVisible();
    await expect(page.getByText("To-do details").first()).toBeVisible();
    await expect(page.getByTestId("todo-detail-more")).toBeVisible();
    await expect(page.getByTestId("todo-detail-complete-check")).toBeVisible();
    await expect(page.getByTestId("todo-detail-title")).toContainText(sampleTodo.title);
    await expect(page.locator(".exits-badge-group")).toContainText("Open");
    await expect(page.locator(".exits-badge-group")).toContainText("High");

    const overflowX = await detail.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        overflowX: cs.overflowX,
        padInline: cs.getPropertyValue("--personal-todo-detail-inline").trim(),
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      };
    });
    expect(overflowX.padInline).toBe("1rem");
    expect(overflowX.scrollWidth).toBeLessThanOrEqual(overflowX.clientWidth + 1);

    await page.getByTestId("todo-detail-more").click();
    await expect(page.getByTestId("todo-detail-more-menu")).toBeVisible();
    await expect(page.getByTestId("todo-detail-more-sheet")).toHaveCount(0);
    await page.getByTestId("todo-detail-edit").click();
    await expect(page.getByTestId("todo-detail-more-menu")).toBeHidden();

    await expect(page.getByTestId("todo-edit-sheet")).toBeVisible();
    await expect(page.getByTestId("todo-edit-form")).toBeVisible();
    await expect(page.getByTestId("todo-edit-title")).toBeVisible();
    await expect(page.getByTestId("todo-edit-notes")).toBeVisible();
    await expect(page.getByTestId("todo-edit-due")).toBeVisible();
    await expect(page.getByTestId("todo-edit-reminder")).toBeVisible();
    await expect(page.getByTestId("todo-edit-priority")).toBeVisible();
    await expect(page.getByTestId("todo-edit-cancel")).toBeVisible();
    await expect(page.getByTestId("todo-edit-save")).toBeVisible();

    const footerEqual = await page.getByTestId("todo-edit-sheet-footer").evaluate((el) => {
      const cs = getComputedStyle(el);
      return cs.gridTemplateColumns;
    });
    expect(footerEqual.split(" ").length).toBe(2);

    await page.getByTestId("todo-edit-title").fill("Modernize detail saved");
    await page.getByTestId("todo-edit-save").click();

    await expect.poll(() => savedBody?.title).toBe("Modernize detail saved");
    await expect(page.getByText("Changes saved")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("todo-edit-sheet")).toBeHidden();
    await expect(page.getByTestId("todo-detail-title")).toContainText("Modernize detail saved");

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/personal/todo/${TODO_ID}?edit=1`);
    await expect(page.getByTestId("todo-edit-sheet")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("todo-edit-form")).toBeVisible();
    const rowCols = await page.locator(".personal-todo-form__datetime-row").evaluate((el) =>
      getComputedStyle(el).gridTemplateColumns,
    );
    expect(rowCols.split(" ").length).toBeGreaterThanOrEqual(2);
  });
});

import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const TODO_ID = "11111111-1111-4111-8111-111111111902";

const sampleTodo = {
  id: TODO_ID,
  ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  title: "Hub edit sample",
  notes: "Notes stay",
  dueAtUtc: null,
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

test.describe("Unified To-do Create/Edit Form Sheet", () => {
  test("Plus create, Cancel, Pencil edit, Save refresh list", async ({ page }) => {
    await mockPersonalSession(page);

    let todos = [{ ...sampleTodo }];
    let createdTitle: string | null = null;
    let updatedTitle: string | null = null;

    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      if (url.includes("/api/v1/personal/todos") && method === "POST") {
        const body = JSON.parse(route.request().postData() ?? "{}") as Record<string, unknown>;
        createdTitle = String(body.title ?? "");
        const created = {
          ...sampleTodo,
          id: "22222222-2222-4222-8222-222222222901",
          title: createdTitle,
          version: 1,
        };
        todos = [created, ...todos];
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(created),
        });
        return;
      }

      if (url.includes(`/api/v1/personal/todos/${TODO_ID}`) && method === "PUT") {
        const body = JSON.parse(route.request().postData() ?? "{}") as Record<string, unknown>;
        updatedTitle = String(body.title ?? "");
        todos = todos.map((row) =>
          row.id === TODO_ID
            ? { ...row, title: updatedTitle!, version: row.version + 1 }
            : row,
        );
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos.find((row) => row.id === TODO_ID)),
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

    await page.getByTestId("todo-new-todo").click();
    await expect(page.getByTestId("todo-create-sheet")).toBeVisible();
    await expect(page.getByText("New to-do").first()).toBeVisible();
    await expect(page.getByTestId("todo-create-reset")).toHaveCount(0);
    await page.getByTestId("todo-create-cancel").click();
    await expect(page.getByTestId("todo-create-sheet")).toBeHidden();

    await page.getByTestId("todo-new-todo").click();
    await page.getByTestId("todo-create-title").fill("Created from hub");
    await page.getByTestId("todo-create-submit").click();
    await expect.poll(() => createdTitle).toBe("Created from hub");
    await expect(page.getByText("To-do added")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("todo-create-sheet")).toBeHidden();
    await expect(page.getByText("Created from hub").first()).toBeVisible();

    await page.getByTestId(`todo-edit-${TODO_ID}`).click();
    await expect(page.getByTestId("todo-edit-sheet")).toBeVisible();
    await expect(page.getByText("Edit to-do").first()).toBeVisible();
    await expect(page).toHaveURL(/\/personal\/todo\/?(\?|$)/);
    await page.getByTestId("todo-edit-title").fill("Edited from pencil");
    await page.getByTestId("todo-edit-save").click();
    await expect.poll(() => updatedTitle).toBe("Edited from pencil");
    await expect(page.getByText("Changes saved")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("todo-edit-sheet")).toBeHidden();
    await expect(page.getByText("Edited from pencil").first()).toBeVisible();
  });
});

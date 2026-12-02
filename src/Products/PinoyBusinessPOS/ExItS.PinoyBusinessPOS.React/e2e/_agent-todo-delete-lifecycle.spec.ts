import { expect, test } from "@playwright/test";
import {
  clientNavigate,
  E2E_PERSONAL_USER_ID,
  mockPersonalSession,
  signInAsPersonal,
} from "./mock-bound-session";

const OPEN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const DELETED_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

function todoDto(partial: Record<string, unknown>) {
  return {
    id: OPEN_ID,
    ownerUserIdentityId: E2E_PERSONAL_USER_ID,
    title: "Pay rent",
    notes: null,
    status: "Open",
    priority: "Normal",
    dueAtUtc: null,
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-01T00:00:00Z",
    completedAtUtc: null,
    version: 1,
    ...partial,
  };
}

test.describe("To-do deletion lifecycle", () => {
  test("soft delete confirm · Undo · restore · permanent delete confirm", async ({ page }) => {
    test.setTimeout(120_000);
    let todos = [
      todoDto({ id: OPEN_ID, title: "Pay rent", status: "Open", version: 1 }),
      todoDto({
        id: DELETED_ID,
        title: "Old chore",
        status: "Cancelled",
        version: 3,
      }),
    ];

    await mockPersonalSession(page);
    await page.route("**/api/v1/personal/todos**", async (route) => {
      const req = route.request();
      const method = req.method();
      const url = req.url();

      const cancelMatch = url.match(/\/todos\/([^/?]+)\/cancel(?:\?|$)/);
      if (method === "POST" && cancelMatch) {
        const id = cancelMatch[1];
        todos = todos.map((row) =>
          row.id === id
            ? { ...row, status: "Cancelled", version: Number(row.version) + 1 }
            : row,
        );
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos.find((row) => row.id === id)),
        });
        return;
      }

      const reopenMatch = url.match(/\/todos\/([^/?]+)\/reopen(?:\?|$)/);
      if (method === "POST" && reopenMatch) {
        const id = reopenMatch[1];
        todos = todos.map((row) =>
          row.id === id
            ? { ...row, status: "Open", version: Number(row.version) + 1 }
            : row,
        );
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos.find((row) => row.id === id)),
        });
        return;
      }

      if (method === "DELETE") {
        const deleteMatch = url.match(/\/todos\/([^/?]+)/);
        const id = deleteMatch?.[1];
        if (id) {
          todos = todos.filter((row) => row.id !== id);
          await route.fulfill({ status: 204, body: "" });
          return;
        }
      }

      if (method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos),
        });
        return;
      }

      await route.continue();
    });

    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/todo");
    await expect(page.getByTestId("personal-todo-hub")).toBeVisible({ timeout: 15_000 });

    await expect(page.getByRole("tab", { name: /Deleted/i })).toBeVisible();
    await expect(page.getByRole("tab", { name: /^Cancelled$/i })).toHaveCount(0);

    await page.getByTestId(`todo-cancel-${OPEN_ID}`).click();
    const soft = page.getByTestId("todo-soft-delete-confirm");
    await expect(soft).toBeVisible();
    await expect(soft.getByText("Delete to-do?")).toBeVisible();
    await expect(soft.getByText(/moved to Deleted to-dos/i)).toBeVisible();
    await expect(soft.getByText("This action is reversible.")).toBeVisible();
    await soft.getByRole("button", { name: "Delete", exact: true }).click();

    const deletedToast = page.locator('[data-testid="exits-toast"][data-tone="success"]').filter({
      hasText: "To-do deleted",
    });
    await expect(deletedToast).toBeVisible({ timeout: 5000 });
    await expect(deletedToast.getByTestId("exits-toast-action")).toHaveText("Undo");
    await deletedToast.getByTestId("exits-toast-action").click();
    await expect(deletedToast).toHaveCount(0, { timeout: 8000 });

    await page.getByRole("tab", { name: /All to-dos/i }).click();
    await expect(page.getByTestId(`todo-cancel-${OPEN_ID}`)).toBeVisible({ timeout: 8000 });
    await page.getByTestId(`todo-cancel-${OPEN_ID}`).click();
    await page
      .getByTestId("todo-soft-delete-confirm")
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await expect(page.getByRole("tab", { name: /Deleted/i })).toHaveAttribute(
      "data-state",
      "active",
    );

    await expect(page.getByTestId(`todo-reset-${DELETED_ID}`)).toBeVisible();
    await page.getByTestId(`todo-reset-${DELETED_ID}`).click();
    await expect(page.getByTestId(`todo-reset-confirm-${DELETED_ID}`)).toHaveCount(0);
    await expect(
      page.locator('[data-testid="exits-toast"]').filter({ hasText: "To-do restored" }),
    ).toBeVisible({ timeout: 5000 });

    await page.getByRole("tab", { name: /Deleted/i }).click();
    await page.getByTestId(`todo-delete-${OPEN_ID}`).click();
    const hard = page.getByTestId("todo-delete-confirm");
    await expect(hard).toBeVisible();
    await expect(hard.getByText("Permanently delete to-do?")).toBeVisible();
    await expect(hard.getByText(/cannot be restored/i)).toBeVisible();
    await expect(hard.getByText("This action cannot be undone.")).toBeVisible();
    await hard.getByRole("button", { name: "Delete permanently" }).click();
    await expect(
      page.locator('[data-testid="exits-toast"]').filter({ hasText: "To-do permanently deleted" }),
    ).toBeVisible({ timeout: 5000 });
  });
});

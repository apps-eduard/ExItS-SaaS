import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const TODO_ID = "11111111-1111-4111-8111-111111111921";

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
    status: "Open",
    title: "Nested select task",
    ...partial,
  };
}

test.describe("Nested Select inside Form Sheet", () => {
  test("Priority / Related open above sheet; Escape keeps form values", async ({
    page,
  }) => {
    await mockPersonalSession(page);
    const row = todo({ id: TODO_ID });

    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      if (url.includes("/api/v1/personal/todos") && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([row]),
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
    await expect(page.getByTestId("personal-todo-hub")).toBeVisible({
      timeout: 20_000,
    });

    await page.getByTestId("todo-new-todo").click();
    const sheet = page.getByTestId("todo-create-sheet");
    await expect(sheet).toBeVisible();

    /* Reminder explanation only appears under Reminder — not as a top duplicate */
    await expect(sheet.locator(".personal-todo-form-sheet__fields")).not.toContainText(
      /in-app notification/i,
    );

    const title = page.getByTestId("todo-create-title");
    await title.fill("Keep my draft title");

    const priority = page.getByTestId("todo-create-priority");
    await priority.scrollIntoViewIfNeeded();
    await priority.click();

    const priorityMenu = page.getByTestId("todo-create-priority-menu");
    await expect(priorityMenu).toBeVisible();

    const zIndex = await priorityMenu.evaluate((el) => {
      const value = Number.parseInt(getComputedStyle(el).zIndex, 10);
      return Number.isFinite(value) ? value : 0;
    });
    expect(zIndex).toBeGreaterThanOrEqual(85);
    await expect(priorityMenu).toHaveAttribute("data-exits-nested-floating", "");

    await page.getByTestId("todo-create-priority-option-High").click();
    await expect(priorityMenu).toBeHidden();
    await expect(priority).toContainText(/high/i);

    const related = page.getByTestId("todo-create-related-type");
    await related.click();
    const relatedMenu = page.getByTestId("todo-create-related-type-menu");
    await expect(relatedMenu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(relatedMenu).toBeHidden();

    /* Sheet stays open; draft values preserved */
    await expect(sheet).toBeVisible();
    await expect(title).toHaveValue("Keep my draft title");
    await expect(priority).toContainText(/high/i);
  });
});

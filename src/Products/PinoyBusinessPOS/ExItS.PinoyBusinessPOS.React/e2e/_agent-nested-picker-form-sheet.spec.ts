import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.describe("Nested picker inside Form Sheet", () => {
  test("DateTime opens above New to-do sheet; dismiss keeps form values", async ({
    page,
  }) => {
    await mockPersonalSession(page);

    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      if (url.includes("/api/v1/personal/todos") && route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "[]",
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
    const formSheet = page.getByTestId("todo-create-sheet");
    await expect(formSheet).toBeVisible();

    await page.getByTestId("todo-create-title").fill("Nested picker keeps title");

    const dueTrigger = page.getByTestId("todo-create-due");
    await dueTrigger.click();

    const pickerSurface = page.locator("[data-exits-picker-surface][data-state='open']");
    await expect(pickerSurface).toBeVisible({ timeout: 10_000 });

    const stacking = await page.evaluate(() => {
      const host = document.querySelector("[data-exits-overlay-host]");
      const child = document.querySelector("[data-exits-picker-surface][data-state='open']");
      if (!host || !child) return null;
      const hostZ = Number.parseInt(getComputedStyle(host).zIndex, 10);
      const childZ = Number.parseInt(getComputedStyle(child).zIndex, 10);
      return { hostZ, childZ };
    });
    expect(stacking).not.toBeNull();
    expect(stacking!.childZ).toBeGreaterThan(stacking!.hostZ);

    await page.keyboard.press("Escape");
    await expect(pickerSurface).toHaveCount(0);
    await expect(formSheet).toBeVisible();
    await expect(page.getByTestId("todo-create-title")).toHaveValue(
      "Nested picker keeps title",
    );

    await page.getByTestId("todo-create-cancel").click();
    await expect(formSheet).toBeHidden();
  });
});

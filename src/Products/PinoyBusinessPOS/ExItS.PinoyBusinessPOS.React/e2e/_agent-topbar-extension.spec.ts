import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const DETAIL_ID = "11111111-1111-4111-8111-111111111900";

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
    ...partial,
  };
}

test.describe("Personal Top Bar Extension · To-do", () => {
  test("hosts toolbar in TopBar; silk stays stationary on scroll; clears on navigate", async ({
    page,
  }) => {
    await mockPersonalSession(page);

    const todos = Array.from({ length: 18 }, (_, index) =>
      todo({
        id: `11111111-1111-4111-8111-1111111119${String(index).padStart(2, "0")}`,
        title: `TopBar extension task ${index + 1}`,
      }),
    );

    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();
      if (
        url.includes(`/api/v1/personal/todos/${DETAIL_ID}`) &&
        method === "GET"
      ) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(todos[0]),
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
    await expect(page.getByTestId("personal-todo-hub")).toBeVisible({
      timeout: 20_000,
    });

    const topBar = page.getByTestId("personal-top-bar");
    await expect(page.getByTestId("personal-top-bar-extension")).toBeVisible();
    await expect(page.getByTestId("todo-search")).toBeVisible();
    await expect(page.getByTestId("personal-todo-filter-scroll")).toBeVisible();
    await expect(topBar).toHaveAttribute("data-extended", "true");
    await expect(topBar).toHaveAttribute("data-silk-cover", "synchronized");
    await expect(topBar).toHaveAttribute("data-scrolled", "false");
    await expect(page.getByTestId("personal-top-bar-silk-cover")).toBeVisible();
    await expect(page.locator(".exits-sticky-toolbar")).toHaveCount(0);

    const readChrome = () =>
      topBar.evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          backgroundColor: style.backgroundColor,
          borderBottomWidth: style.borderBottomWidth,
          boxShadow: style.boxShadow,
          backdropFilter: style.backdropFilter || style.getPropertyValue("backdrop-filter"),
        };
      });

    const atRest = await readChrome();
    expect(atRest.backgroundColor === "rgba(0, 0, 0, 0)" || atRest.backgroundColor === "transparent").toBe(
      true,
    );
    expect(atRest.borderBottomWidth).toBe("0px");
    expect(atRest.boxShadow === "none" || atRest.boxShadow === "").toBe(true);

    const scroll = page.getByTestId("personal-shell-scroll");
    await scroll.evaluate((el) => {
      el.scrollTop = 240;
    });
    await expect(topBar).toHaveAttribute("data-scrolled", "true", {
      timeout: 5_000,
    });
    const scrolled = await readChrome();
    expect(scrolled.backgroundColor).toBe(atRest.backgroundColor);
    expect(scrolled.borderBottomWidth).toBe(atRest.borderBottomWidth);
    expect(scrolled.boxShadow).toBe(atRest.boxShadow);

    await page.getByTestId("todo-search").click();
    await expect(page.getByTestId("todo-search").locator("input")).toBeVisible();

    await page.evaluate(() => {
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await expect(topBar).toHaveAttribute("data-scrolled", "true");
    const darkScrolled = await readChrome();
    expect(
      darkScrolled.backgroundColor === "rgba(0, 0, 0, 0)" ||
        darkScrolled.backgroundColor === "transparent",
    ).toBe(true);

    await scroll.evaluate((el) => {
      el.scrollTop = 0;
    });
    await expect(topBar).toHaveAttribute("data-scrolled", "false", {
      timeout: 5_000,
    });
    const backTop = await readChrome();
    expect(backTop.backgroundColor).toBe(atRest.backgroundColor);

    /* Detail has no extension — slot clears without stale Search/filters */
    await page.goto(`/personal/todo/${DETAIL_ID}`);
    await expect(page.getByTestId("personal-todo-detail")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByTestId("personal-top-bar-extension")).toHaveCount(0);
  });
});

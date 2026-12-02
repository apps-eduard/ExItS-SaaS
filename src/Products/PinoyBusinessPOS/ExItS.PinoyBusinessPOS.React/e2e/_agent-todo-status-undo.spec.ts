import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const TODO_ID = "11111111-1111-4111-8111-111111111101";

function makeTodo(status: "Open" | "Completed" = "Open", version = 1) {
  const noonToday = new Date();
  noonToday.setHours(12, 0, 0, 0);
  return {
    id: TODO_ID,
    ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    title: "Undo protection sample",
    notes: null,
    dueAtUtc: noonToday.toISOString(),
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    status,
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-01-01T00:00:00Z",
    updatedAtUtc: "2026-01-02T00:00:00Z",
    completedAtUtc: status === "Completed" ? "2026-01-02T00:00:00Z" : null,
    version,
  };
}

async function installTodoMocks(page: Page) {
  let current = makeTodo("Open", 1);
  const completeHits: string[] = [];
  const reopenHits: string[] = [];

  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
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
      });
    }
    if (url.includes("/api/v1/personal/todos")) {
      const method = route.request().method();
      if (method === "GET") {
        return json(route, [current]);
      }
      if (method === "POST" && url.includes("/complete")) {
        completeHits.push(url);
        current = makeTodo("Completed", current.version + 1);
        return json(route, current);
      }
      if (method === "POST" && url.includes("/reopen")) {
        reopenHits.push(url);
        current = makeTodo("Open", current.version + 1);
        return json(route, current);
      }
      return json(route, current);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });

  return { completeHits, reopenHits };
}

test.describe("To-do status Undo protection", () => {
  test("Home checkbox complete → Undo toast → reopen; rapid tap does not double-complete", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await mockPersonalSession(page);
    const mocks = await installTodoMocks(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("personal-home-v3-todo-today")).toContainText("1", {
      timeout: 15000,
    });

    const check = page.getByTestId(`personal-home-v3-todo-check-${TODO_ID}`);
    await expect(check).toBeVisible({ timeout: 20000 });

    // Rapid taps while the first request is in flight must not double-POST complete.
    await page.evaluate((id) => {
      const el = document.querySelector(
        `[data-testid="personal-home-v3-todo-check-${id}"]`,
      ) as HTMLButtonElement | null;
      el?.click();
      el?.click();
      el?.click();
    }, TODO_ID);

    const completedToast = page
      .getByTestId("exits-toast")
      .filter({ hasText: "Task completed" });
    await expect(completedToast).toBeVisible({ timeout: 10000 });
    expect(mocks.completeHits.length).toBe(1);

    await completedToast.getByTestId("exits-toast-action").click();
    await expect
      .poll(() => mocks.reopenHits.length, { timeout: 10000 })
      .toBe(1);
    await expect(check).toHaveAttribute("data-state", "unchecked", { timeout: 10000 });
  });

  test("To-do List checkbox complete → Undo", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await mockPersonalSession(page);
    const mocks = await installTodoMocks(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await page.goto("/personal/todo");
    await expect(page.getByTestId("personal-todo-hub")).toBeVisible({ timeout: 20000 });

    const check = page.getByTestId(`todo-check-${TODO_ID}`);
    await expect(check).toBeVisible({ timeout: 15000 });
    await check.click();
    await expect(
      page.getByTestId("exits-toast").filter({ hasText: "Task completed" }),
    ).toBeVisible({ timeout: 10000 });
    expect(mocks.completeHits.length).toBe(1);

    await page
      .getByTestId("exits-toast")
      .filter({ hasText: "Task completed" })
      .getByTestId("exits-toast-action")
      .click();
    await expect.poll(() => mocks.reopenHits.length, { timeout: 10000 }).toBe(1);
  });

  test("UI Standards live Undo toast sample", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    await mockPersonalSession(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await page.goto("/ui-standards?category=messages", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("ui-standard-message-gallery")).toBeVisible({ timeout: 20000 });
    const undoBtn = page.getByTestId("ui-standard-msg-undo-toast");
    await expect(undoBtn).toBeVisible({ timeout: 10000 });
    await undoBtn.click();
    await expect(page.getByTestId("exits-toast")).toContainText("Task completed");
    await expect(page.getByTestId("exits-toast-action")).toHaveText("Undo");
    await page.getByTestId("exits-toast-action").click();
    await expect(page.getByTestId("exits-toast")).toContainText("Undone");
  });
});

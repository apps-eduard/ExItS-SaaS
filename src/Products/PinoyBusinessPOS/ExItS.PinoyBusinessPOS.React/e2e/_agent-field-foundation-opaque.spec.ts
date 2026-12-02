import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

const TODO_ID = "11111111-1111-4111-8111-111111111902";

const sampleTodo = {
  id: TODO_ID,
  ownerUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  title: "Field foundation sample",
  notes: "Notes",
  dueAtUtc: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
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

async function readFieldChrome(
  page: import("@playwright/test").Page,
  testId: string,
) {
  return page.getByTestId(testId).evaluate((el) => {
    // Signature Accent Edge: opaque fill lives on the shell; input stays transparent.
    const shell = el.closest(".exits-input-shell") as HTMLElement | null;
    const surface = shell ?? el;
    const cs = getComputedStyle(surface);
    const fieldCs = getComputedStyle(el);
    return {
      background: cs.backgroundColor,
      height: fieldCs.height || cs.height,
      fontSize: fieldCs.fontSize,
      boxShadow: cs.boxShadow,
      radius: cs.borderRadius || fieldCs.borderRadius,
      focusMotion:
        shell?.getAttribute("data-focus-motion") ??
        el.getAttribute("data-focus-motion"),
    };
  });
}

function isOpaqueRgb(bg: string): boolean {
  // rgb/rgba with alpha 1, or hex-like computed without alpha channel
  if (bg === "transparent" || bg.includes("rgba(0, 0, 0, 0)")) return false;
  const rgba = bg.match(
    /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/,
  );
  if (!rgba) return bg.length > 0 && bg !== "rgba(0, 0, 0, 0)";
  const alpha = rgba[4] == null ? 1 : Number(rgba[4]);
  return alpha >= 0.99;
}

test.describe("Field Foundation opaque solid lock", () => {
  test("To-do edit fields: solid fill · 40px · Soft/Pill radius · Signature Accent", async ({
    page,
  }) => {
    await mockPersonalSession(page);
    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      const method = route.request().method();
      if (url.includes(`/api/v1/personal/todos/${TODO_ID}`) && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(sampleTodo),
        });
        return;
      }
      if (url.includes("/api/v1/personal/todos") && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify([sampleTodo]),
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
    await page.evaluate(() => {
      const key = "exits.pos-client.ui-preferences.v1";
      const raw = localStorage.getItem(key);
      const prefs = raw ? JSON.parse(raw) : {};
      prefs.theme = "light";
      prefs.fieldShape = "soft";
      localStorage.setItem(key, JSON.stringify(prefs));
    });
    await page.goto(`/personal/todo/${TODO_ID}?edit=1`);
    await expect(page.getByTestId("todo-edit-form")).toBeVisible({ timeout: 20_000 });

    const title = await readFieldChrome(page, "todo-edit-title");
    expect(isOpaqueRgb(title.background)).toBeTruthy();
    expect(title.height).toBe("40px");
    expect(title.fontSize).toBe("14px");
    expect(title.boxShadow === "none" || title.boxShadow === "").toBeTruthy();
    expect(Number.parseFloat(title.radius)).toBeGreaterThan(0);
    expect(title.focusMotion === "signature-accent-edge" || title.focusMotion == null).toBeTruthy();

    const notes = await page.getByTestId("todo-edit-notes").evaluate((el) => {
      const shell = el.closest(".exits-input-shell") as HTMLElement | null;
      const surface = shell ?? el;
      const cs = getComputedStyle(surface);
      const fieldCs = getComputedStyle(el);
      return {
        background: cs.backgroundColor,
        height: (shell ?? el).getBoundingClientRect().height,
        fontSize: fieldCs.fontSize,
      };
    });
    expect(isOpaqueRgb(notes.background)).toBeTruthy();
    expect(notes.height).toBeGreaterThanOrEqual(64);
    expect(notes.fontSize).toBe("14px");

    const priority = await readFieldChrome(page, "todo-edit-priority");
    expect(isOpaqueRgb(priority.background)).toBeTruthy();
    expect(priority.height).toBe("40px");
    expect(page.getByTestId("todo-edit-priority")).toHaveAttribute(
      "data-exits-field-trigger",
      "",
    );

    await page.getByTestId("todo-edit-priority").click();
    await expect(page.getByTestId("todo-edit-priority-menu")).toBeVisible();
    await expect(page.locator(".receive-stock-category-menu")).toHaveCount(0);
    await expect(page.locator(".exits-dropdown-hover-glide")).toBeVisible();

    const softRadius = Number.parseFloat(title.radius);

    // Soft → Pill (persist before navigation; no initScript overwrite)
    await page.evaluate(() => {
      const key = "exits.pos-client.ui-preferences.v1";
      const prefs = JSON.parse(localStorage.getItem(key) ?? "{}");
      prefs.theme = "light";
      prefs.fieldShape = "pill";
      localStorage.setItem(key, JSON.stringify(prefs));
    });
    await page.goto(`/personal/todo/${TODO_ID}?edit=1`);
    await expect(page.getByTestId("todo-edit-title")).toBeVisible({ timeout: 20_000 });
    const pill = await readFieldChrome(page, "todo-edit-title");
    expect(isOpaqueRgb(pill.background)).toBeTruthy();
    const pillR = Number.parseFloat(pill.radius);
    expect(pillR).toBeGreaterThan(softRadius);
    expect(pillR === 9999 || pillR >= 18).toBeTruthy();

    // Dark theme solid card surface
    await page.evaluate(() => {
      const key = "exits.pos-client.ui-preferences.v1";
      const prefs = JSON.parse(localStorage.getItem(key) ?? "{}");
      prefs.theme = "dark";
      prefs.fieldShape = "soft";
      localStorage.setItem(key, JSON.stringify(prefs));
    });
    await page.goto(`/personal/todo/${TODO_ID}?edit=1`);
    await expect(page.getByTestId("todo-edit-title")).toBeVisible({ timeout: 20_000 });
    const dark = await readFieldChrome(page, "todo-edit-title");
    expect(isOpaqueRgb(dark.background)).toBeTruthy();
    expect(dark.height).toBe("40px");
  });
});

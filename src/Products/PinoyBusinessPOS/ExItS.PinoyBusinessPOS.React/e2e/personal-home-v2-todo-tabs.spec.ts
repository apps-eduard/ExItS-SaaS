import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/personal-home-v2-todo-tabs",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const ownerId = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const now = Date.now();
function sampleTodo(
  id: string,
  title: string,
  dueAtUtc: string,
): Record<string, unknown> {
  return {
    id,
    ownerUserIdentityId: ownerId,
    title,
    notes: null,
    dueAtUtc,
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    status: "Open",
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-11-01T00:00:00Z",
    updatedAtUtc: "2026-11-01T00:00:00Z",
    completedAtUtc: null,
    version: 1,
  };
}

const SAMPLE_TODOS = [
  sampleTodo(
    "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "Pay water",
    new Date(now).toISOString(),
  ),
  sampleTodo(
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "Call supplier",
    new Date(now + 3 * 86400000).toISOString(),
  ),
  sampleTodo(
    "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    "Past due invoice",
    new Date(now - 2 * 86400000).toISOString(),
  ),
];

async function installMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 4,
        activeRelationshipCount: 2,
        totalLentBalance: 1250.5,
        totalBorrowedBalance: 420,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 100,
        sharedWithMeBorrowedBalance: 50,
        sharedWithMeActiveCount: 1,
      });
    }
    if (url.includes("/api/v1/personal/todos")) {
      return json(route, SAMPLE_TODOS);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function openHomeV2(page: Page, width: number, height = 900) {
  await page.setViewportSize({ width, height });
  await clientNavigate(page, "/personal/home-v2");
  await expect(page.getByTestId("personal-home-v2-page")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("personal-home-v2-todo")).toBeVisible();
  await expect(page.getByTestId("personal-home-v2-todo-tabs")).toBeVisible({ timeout: 15_000 });
}

async function setPalette(
  page: Page,
  primary: "teal" | "violet" | "blue" | "orange",
  theme: "light" | "dark",
) {
  await page.evaluate(
    ({ primary, theme }) => {
      const el = document.querySelector('[data-testid="personal-home-v2-page"]') as HTMLElement;
      el?.setAttribute("data-exs-primary", primary);
      el?.setAttribute("data-exs-theme", theme);
      document.documentElement.setAttribute("data-exits-design-system", "shadcn");
      document.documentElement.setAttribute("data-exs-primary", primary);
      document.documentElement.setAttribute("data-exs-theme", theme);
    },
    { primary, theme },
  );
  await expect(page.getByTestId("personal-home-v2-page")).toHaveAttribute(
    "data-exs-primary",
    primary,
  );
}

async function shotTodoTabs(page: Page, name: string) {
  const section = page.getByTestId("personal-home-v2-todo");
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(220);
  await section.screenshot({ path: path.join(shotDir, name) });
}

function parseRgb(color: string): { r: number; g: number; b: number } | null {
  const m = color.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
  if (!m) return null;
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
}

test.describe("Personal Home V2 Animate UI To-do tabs", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await mockPersonalSession(page);
    await installMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
  });

  test("filled-pill primary indicator + keyboard + screenshots", async ({ page }) => {
    await openHomeV2(page, 390);

    const list = page.getByTestId("personal-home-v2-todo-tabs");
    await expect(list).toHaveAttribute("data-appearance", "filled-pill");
    await expect(list).toHaveAttribute("data-slot", "tabs-list");

    const today = page.getByTestId("personal-home-v2-todo-today");
    const upcoming = page.getByTestId("personal-home-v2-todo-upcoming");
    const overdue = page.getByTestId("personal-home-v2-todo-overdue");

    await expect(today).toHaveAttribute("data-state", "active");
    await expect(today).toContainText(/Today/i);

    // Three equal-width triggers — no horizontal page overflow
    const widths = await list.evaluate((el) => {
      const triggers = [...el.querySelectorAll('[data-slot="tabs-trigger"]')] as HTMLElement[];
      return {
        list: el.getBoundingClientRect().width,
        triggers: triggers.map((t) => t.getBoundingClientRect().width),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      };
    });
    expect(widths.triggers).toHaveLength(3);
    expect(Math.abs(widths.triggers[0]! - widths.triggers[1]!)).toBeLessThan(8);
    expect(Math.abs(widths.triggers[1]! - widths.triggers[2]!)).toBeLessThan(8);
    expect(widths.overflow).toBe(false);

    await setPalette(page, "teal", "light");
    const tealPrimary = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--exs-primary").trim(),
    );
    expect(tealPrimary.toLowerCase()).toContain("0f766e");

    const tealActiveBg = await today.evaluate((el) => {
      const listEl = el.closest('[data-slot="tabs-list"]') as HTMLElement;
      const indicator = listEl?.querySelector(
        '[data-slot="tabs-indicator"]',
      ) as HTMLElement | null;
      const surface = indicator ?? el;
      return getComputedStyle(surface).backgroundColor;
    });
    const tealRgb = parseRgb(tealActiveBg);
    expect(tealRgb).not.toBeNull();
    // Teal #0f766e ≈ rgb(15, 118, 110)
    expect(tealRgb!.g).toBeGreaterThan(tealRgb!.r + 40);

    await shotTodoTabs(page, "390-teal.png");

    await setPalette(page, "violet", "light");
    await page.waitForTimeout(80);
    const violetActiveBg = await today.evaluate((el) => {
      const listEl = el.closest('[data-slot="tabs-list"]') as HTMLElement;
      const indicator = listEl?.querySelector(
        '[data-slot="tabs-indicator"]',
      ) as HTMLElement | null;
      return getComputedStyle(indicator ?? el).backgroundColor;
    });
    const violetRgb = parseRgb(violetActiveBg);
    expect(violetRgb).not.toBeNull();
    // Violet #6d28d9 — blue channel high
    expect(violetRgb!.b).toBeGreaterThan(violetRgb!.g);
    await shotTodoTabs(page, "390-violet.png");

    await setPalette(page, "blue", "dark");
    await page.waitForTimeout(80);
    await shotTodoTabs(page, "390-dark.png");

    // Sliding: move selection Upcoming → Overdue; indicator must exist
    await upcoming.click();
    await expect(upcoming).toHaveAttribute("data-state", "active");
    await expect(today).not.toHaveAttribute("data-state", "active");
    await expect
      .poll(async () =>
        list.locator('[data-slot="tabs-indicator"]').count(),
      )
      .toBeGreaterThan(0);

    const before = await list.locator('[data-slot="tabs-indicator"]').evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, w: r.width };
    });
    await overdue.click();
    await expect(overdue).toHaveAttribute("data-state", "active");
    await expect
      .poll(async () => {
        const after = await list.locator('[data-slot="tabs-indicator"]').evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.x, w: r.width };
        });
        return after.x > before.x + 4;
      })
      .toBe(true);

    // Keyboard: focus + ArrowLeft keeps focus-visible capability
    await overdue.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(upcoming).toHaveAttribute("data-state", "active");
    await expect(upcoming).toBeFocused();

    // Desktop shot
    await openHomeV2(page, 1280, 900);
    await setPalette(page, "teal", "light");
    await page.getByTestId("personal-home-v2-todo").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "1280-desktop.png"),
      fullPage: false,
    });
  });

  for (const width of [320, 430, 768] as const) {
    test(`equal tabs no overflow @ ${width}`, async ({ page }) => {
      await openHomeV2(page, width);
      const list = page.getByTestId("personal-home-v2-todo-tabs");
      const box = await list.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeLessThanOrEqual(width + 1);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );
      expect(overflow).toBe(false);
    });
  }
});

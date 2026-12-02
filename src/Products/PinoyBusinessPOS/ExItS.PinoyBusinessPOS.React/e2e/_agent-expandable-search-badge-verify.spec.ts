import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/expandable-search-badge",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const me = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const overdueIso = "2025-10-21T00:00:00.000Z";

async function installMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/me")) {
      return json(route, { userIdentityId: me, accountProfileId: "11111111-1111-4111-8111-111111111111" });
    }
    if (url.includes("/api/v1/personal/todos")) {
      return json(route, [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa9",
          ownerUserIdentityId: me,
          title: "Pay Ana",
          notes: null,
          status: "Open",
          priority: "High",
          dueAtUtc: overdueIso,
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          completedAtUtc: null,
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: "2026-01-01T00:00:00Z",
          updatedAtUtc: "2026-01-01T00:00:00Z",
          version: 1,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/utang/contacts")) {
      return json(route, [
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          displayName: "Ana Santos",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          displayName: "Ben Cruz",
          phone: null,
          email: null,
          linkedUserIdentityId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
      ]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return json(route, [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
          perspective: "Lent",
          creditorUserIdentityId: me,
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          currencyCode: "PHP",
          currentBalance: 12_500,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-01T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
          perspective: "Lent",
          creditorUserIdentityId: me,
          creditorContactId: null,
          debtorUserIdentityId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          currencyCode: "PHP",
          currentBalance: 800,
          dueDateUtc: null,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-02T00:00:00Z",
          isSharedLedger: true,
          isPrivate: false,
          isLedgerOwner: false,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
          perspective: "Borrowed",
          creditorUserIdentityId: null,
          creditorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          debtorUserIdentityId: me,
          debtorContactId: null,
          currencyCode: "PHP",
          currentBalance: 3_200,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-03T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((mode) => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.dataset.exsTheme = mode;
    root.classList.toggle("dark", mode === "dark");
  }, theme);
  await page.waitForTimeout(150);
}

test.describe("Expandable search focus + Badge foundation + Money parity", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
  });

  test("search Signature Accent Edge + badge heights + lent/owe parity", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // ---- Money I Lent ----
    await page.goto("/personal/utang/lent", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("personal-utang-lent")).toBeVisible({ timeout: 20_000 });
    await setTheme(page, "light");

    const lentSearch = page.getByTestId("utang-direction-search");
    await expect(lentSearch).toBeVisible();
    await lentSearch.getByTestId("utang-direction-search-open").click();
    const lentInput = page.getByTestId("utang-direction-search-input");
    await expect(lentInput).toBeFocused({ timeout: 5_000 });
    const lentSurface = page.getByTestId("utang-direction-search-surface");
    await expect(lentSurface).toHaveAttribute("data-focus-motion", "signature-accent-edge");

    // Wait for 4px accent scaleY reveal (180ms)
    await page.waitForTimeout(220);
    const lentMetrics = await lentSurface.evaluate((el) => {
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const page = el.closest(".financial-direction-page") ?? el.closest(".personal-page");
      const pageRect = page?.getBoundingClientRect();
      const before = getComputedStyle(el, "::before");
      const m = before.transform.match(/matrix\(([^)]+)\)/);
      const scaleY = m ? Number(m[1]!.split(",")[3]) : NaN;
      return {
        height: rect.height,
        width: rect.width,
        overflow: cs.overflow,
        borderWidth: cs.borderTopWidth,
        borderRadius: cs.borderRadius,
        boxShadow: cs.boxShadow,
        beforeWidth: before.width,
        scaleY,
        pageLeft: pageRect ? rect.left - pageRect.left : null,
        pageRight: pageRect ? pageRect.right - rect.right : null,
        noHorizontalOverflow: pageRect ? rect.right <= pageRect.right + 1 : false,
      };
    });
    expect(lentMetrics.height).toBe(40);
    expect(lentMetrics.overflow).toMatch(/hidden|clip/);
    expect(lentMetrics.borderWidth).toBe("1px");
    expect(lentMetrics.boxShadow === "none" || lentMetrics.boxShadow === "").toBeTruthy();
    expect(lentMetrics.beforeWidth).toBe("4px");
    expect(lentMetrics.scaleY).toBeGreaterThan(0.95);
    expect(lentMetrics.noHorizontalOverflow).toBe(true);

    await page.screenshot({
      path: path.join(shotDir, "lent-search-focus-390-light.png"),
      fullPage: false,
    });

    // Badge heights on Money list
    const badgeHeights = await page.locator('[data-slot="badge"][data-size="xs"]').evaluateAll((nodes) =>
      nodes.slice(0, 6).map((n) => Math.round(n.getBoundingClientRect().height)),
    );
    expect(badgeHeights.length).toBeGreaterThan(0);
    for (const h of badgeHeights) {
      expect(h).toBe(20);
    }

    // ---- Money I Owe parity ----
    await page.goto("/personal/utang/owe", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("personal-utang-owe")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("utang-direction-summary")).toBeVisible();
    await expect(page.getByTestId("utang-direction-segments")).toBeVisible();
    await expect(page.getByTestId("utang-direction-search")).toBeVisible();
    await expect(page.getByTestId("utang-owe-list")).toBeVisible();
    await expect(page.locator(".utang-money-main-card")).toHaveCount(0);

    const oweCard = page.locator(".exits-sig-fin__card").first();
    await expect(oweCard).toHaveAttribute("data-side", "owe");

    await page.getByTestId("utang-direction-search-open").click();
    await expect(page.getByTestId("utang-direction-search-input")).toBeFocused();
    await expect(page.getByTestId("utang-direction-search-surface")).toHaveAttribute(
      "data-focus-motion",
      "signature-accent-edge",
    );

    await setTheme(page, "dark");
    await page.screenshot({
      path: path.join(shotDir, "owe-search-focus-390-dark.png"),
      fullPage: false,
    });

    // ---- To-do expandable search ----
    await setTheme(page, "light");
    await page.goto("/personal/todo", { waitUntil: "domcontentloaded" });
    const todoExpandable = page.getByTestId("todo-search");
    await expect(todoExpandable).toBeVisible({ timeout: 20_000 });
    await todoExpandable.getByTestId("todo-search-open").click();
    await expect(page.getByTestId("todo-search-surface")).toHaveAttribute(
      "data-focus-motion",
      "signature-accent-edge",
    );
    await expect(page.getByTestId("todo-search-input")).toBeFocused({ timeout: 5_000 });
    await page.waitForTimeout(220);

    await page.screenshot({
      path: path.join(shotDir, "todo-search-focus-390-light.png"),
      fullPage: false,
    });

    // Studio badge sizes (optional — may need login still personal)
    await page.goto("/ui-standards/shadcn?component=badges", { waitUntil: "domcontentloaded" });
    const studioBadges = page.locator('[data-slot="badge"][data-size]');
    if ((await studioBadges.count()) > 0) {
      const measured = await studioBadges.evaluateAll((nodes) => {
        const bySize: Record<string, number[]> = {};
        for (const n of nodes) {
          const size = n.getAttribute("data-size") ?? "sm";
          const h = Math.round(n.getBoundingClientRect().height);
          (bySize[size] ??= []).push(h);
        }
        return bySize;
      });
      if (measured.xs?.length) {
        for (const h of measured.xs) expect(h).toBe(20);
      }
      if (measured.sm?.length) {
        for (const h of measured.sm) expect(h).toBe(22);
      }
      if (measured.md?.length) {
        for (const h of measured.md) expect(h).toBe(26);
      }
      await page.screenshot({
        path: path.join(shotDir, "studio-badges-sizes.png"),
        fullPage: false,
      });
    }

  });
});

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/color-treatments",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

const overdueIso = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
const dueSoonIso = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

async function installHomeMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 4,
        activeRelationshipCount: 4,
        totalLentBalance: 7_000_000,
        totalBorrowedBalance: 420,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 768_000,
        sharedWithMeBorrowedBalance: 50,
        sharedWithMeActiveCount: 1,
        overdueCount: 3,
        dueSoonCount: 1,
      });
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
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          displayName: "Cora Lim",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
          status: "Active",
          createdAtUtc: "2026-01-01T00:00:00Z",
        },
        {
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
          displayName: "Dan Reyes",
          phone: null,
          email: null,
          linkedUserIdentityId: null,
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
          creditorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
          currencyCode: "PHP",
          currentBalance: 100,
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
          creditorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
          currencyCode: "PHP",
          currentBalance: 200,
          dueDateUtc: overdueIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-02T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
          perspective: "Lent",
          creditorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          creditorContactId: null,
          debtorUserIdentityId: null,
          debtorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
          currencyCode: "PHP",
          currentBalance: 300,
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
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, [
        {
          id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb4",
          perspective: "Borrowed",
          creditorUserIdentityId: null,
          creditorContactId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4",
          debtorUserIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
          debtorContactId: null,
          currencyCode: "PHP",
          currentBalance: 50,
          dueDateUtc: dueSoonIso,
          status: "Active",
          version: 1,
          updatedAtUtc: "2026-01-04T00:00:00Z",
          isSharedLedger: false,
          isPrivate: true,
          isLedgerOwner: true,
        },
      ]);
    }
    if (url.includes("/api/v1/personal/stores-to-pay")) {
      return json(route, [{ id: "store-1" }, { id: "store-2" }]);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

test.describe("Color treatments · Quick Actions · Needs Attention", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test("UI Standards Color Treatments showcase + Home Vibrant Solid", async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=color-treatments", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-color-treatments")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("studio-ct-row-vibrant-solid")).toBeVisible();
    await expect(page.getByTestId("studio-ct-attention-critical")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "studio-color-treatments-light-1280.png"),
      fullPage: false,
    });

    // Flat vs subtle elevation comparison (studio control)
    const elevFlat = page.getByTestId("studio-ct-elev-flat");
    const elevSubtle = page.getByTestId("studio-ct-elev-subtle");
    if (await elevFlat.isVisible().catch(() => false)) {
      await elevFlat.click();
      await page.screenshot({
        path: path.join(shotDir, "studio-elev-flat-1280.png"),
        fullPage: false,
      });
    }
    if (await elevSubtle.isVisible().catch(() => false)) {
      await elevSubtle.click();
      await page.screenshot({
        path: path.join(shotDir, "studio-elev-subtle-1280.png"),
        fullPage: false,
      });
    }

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.screenshot({
      path: path.join(shotDir, "studio-color-treatments-dark-1280.png"),
      fullPage: false,
    });
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.dataset.theme = "light";
      document.documentElement.setAttribute("data-exs-theme", "light");
    });

    await mockPersonalSession(page);
    await installHomeMocks(page);
    await signInAsPersonal(page);

    const viewports: Array<{ name: string; width: number; height: number }> = [
      { name: "320", width: 320, height: 844 },
      { name: "375", width: 375, height: 844 },
      { name: "390", width: 390, height: 844 },
      { name: "430", width: 430, height: 932 },
      { name: "landscape-844x390", width: 844, height: 390 },
      { name: "tablet-768", width: 768, height: 1024 },
      { name: "desktop-1280", width: 1280, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
      await expect(page.getByTestId("personal-home-v3-qa-lent")).toBeVisible();
      await expect(page.getByTestId("personal-home-v3-attention-overdue")).toBeVisible({
        timeout: 20000,
      });

      const metrics = await page.evaluate(() => {
        const icon = document.querySelector(
          '[data-testid="personal-home-v3-qa-lent"] .home-v3-qa__icon',
        ) as HTMLElement | null;
        const attention = document.querySelector(
          '[data-testid="personal-home-v3-attention"]',
        ) as HTMLElement | null;
        const overdue = document.querySelector(
          '[data-testid="personal-home-v3-attention-overdue"]',
        ) as HTMLElement | null;
        const csIcon = icon ? getComputedStyle(icon) : null;
        const csAtt = attention ? getComputedStyle(attention) : null;
        const csOverdue = overdue ? getComputedStyle(overdue) : null;
        const edge = overdue ? getComputedStyle(overdue, "::before") : null;
        return {
          iconBg: csIcon?.backgroundColor ?? null,
          iconColor: csIcon?.color ?? null,
          iconShadow: csIcon?.boxShadow ?? null,
          attentionBg: csAtt?.backgroundColor ?? null,
          overdueBg: csOverdue?.backgroundColor ?? null,
          edgeWidth: edge?.width ?? null,
          hasAccentClass: overdue?.classList.contains("exits-accent-edge") ?? false,
          pageOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });

      // Vibrant teal #0d9488 ≈ rgb(13, 148, 136)
      expect(metrics.iconBg).toMatch(/13,\s*148,\s*136/);
      expect(metrics.iconShadow && metrics.iconShadow !== "none").toBeTruthy();
      expect(metrics.attentionBg).not.toMatch(/225,\s*29,\s*72|244,\s*63,\s*94/);
      expect(metrics.hasAccentClass).toBe(true);
      expect(metrics.edgeWidth).toBe("3px");
      expect(metrics.pageOverflow).toBe(false);

      await page.screenshot({
        path: path.join(shotDir, `home-full-${vp.name}.png`),
        fullPage: false,
      });

      if (vp.name === "390") {
        await page.locator('[data-testid="personal-home-v3-attention"]').scrollIntoViewIfNeeded();
        await page.screenshot({
          path: path.join(shotDir, "home-attention-light-390.png"),
          fullPage: false,
        });
      }
    }

    // Dark-mode Needs Attention + full home
    await page.setViewportSize({ width: 390, height: 844 });
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-home-v3-attention-overdue")).toBeVisible();
    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.locator('[data-testid="personal-home-v3-attention"]').scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "home-attention-dark-390.png"),
      fullPage: false,
    });
    await page.screenshot({
      path: path.join(shotDir, "home-full-dark-390.png"),
      fullPage: false,
    });

    // Soft shape preference (non-destructive studio-like local override)
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.dataset.theme = "light";
      document.documentElement.setAttribute("data-exs-theme", "light");
      document.documentElement.setAttribute("data-exs-shape-button", "soft");
    });
    await page.screenshot({
      path: path.join(shotDir, "home-qa-shape-soft-390.png"),
      fullPage: false,
    });
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-exs-shape-button", "pill");
    });
    await page.screenshot({
      path: path.join(shotDir, "home-qa-shape-pill-390.png"),
      fullPage: false,
    });
  });
});

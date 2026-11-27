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
  "_agent-screenshots/signature-financial-store",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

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
        activeRelationshipCount: 2,
        totalLentBalance: 7_000_000,
        totalBorrowedBalance: 420,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 768_000,
        sharedWithMeBorrowedBalance: 50,
        sharedWithMeActiveCount: 1,
      });
    }
    if (url.includes("/api/v1/personal/linked-merchants")) {
      return json(route, { items: [], totalCount: 0, page: 1, pageSize: 50 });
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

test.describe("Signature Financial · Store card", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test("Studio fixtures + Home three-way switch", async ({ page }) => {
    test.setTimeout(120_000);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=signature-financial", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-signature-financial")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("studio-sig-fin-store-populated")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "studio-signature-financial-light-1280.png"),
      fullPage: false,
    });

    await page.getByTestId("studio-sig-fin-store-populated").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-store-populated-1280.png"),
      fullPage: false,
    });
    await page.getByTestId("studio-sig-fin-store-none").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-store-no-credit-1280.png"),
      fullPage: false,
    });
    await page.getByTestId("studio-sig-fin-store-exceeded").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-store-exceeded-1280.png"),
      fullPage: false,
    });

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.getByTestId("studio-sig-fin-interactive").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-signature-financial-dark-1280.png"),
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
      await expect(page.getByTestId("personal-home-v3")).toBeVisible();

      // Eye removed from Financial Overview heading
      await expect(page.getByTestId("personal-home-v3-privacy")).toHaveCount(0);
      await expect(page.getByRole("radio", { name: "Store" })).toBeVisible();

      const metrics = await page.evaluate(() => {
        const root = document.querySelector('[data-testid="personal-home-v3"]');
        const storeCard = document.querySelector('[data-testid="personal-home-v3-store"]');
        const lent = document.querySelector('[data-testid="personal-home-v3-lent"]');
        const owe = document.querySelector('[data-testid="personal-home-v3-owe"]');
        const dots = root?.querySelectorAll(".exits-sig-fin__dot-btn").length ?? 0;
        const csStore = storeCard ? getComputedStyle(storeCard) : null;
        return {
          dots,
          storeBg: csStore?.backgroundImage ?? null,
          lentH: lent?.getBoundingClientRect().height ?? 0,
          oweH: owe?.getBoundingClientRect().height ?? 0,
          storeH: storeCard?.getBoundingClientRect().height ?? 0,
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        };
      });

      expect(metrics.dots).toBe(3);
      expect(metrics.storeBg ?? "").toMatch(/linear-gradient/i);
      expect(metrics.storeBg ?? "").toMatch(/36,\s*59,\s*128|243b80|rgb\(36/i);
      expect(Math.abs(metrics.lentH - metrics.storeH)).toBeLessThan(4);
      expect(Math.abs(metrics.oweH - metrics.storeH)).toBeLessThan(4);
      expect(metrics.overflow).toBe(false);

      await page.getByRole("radio", { name: "Store" }).click();
      await expect(page.getByTestId("personal-home-v3")).toHaveAttribute("data-side", "store");
      await expect(page.getByTestId("personal-home-v3-dot-store")).toHaveAttribute(
        "aria-current",
        "true",
      );
      await page.waitForTimeout(450);
      await expect(page.getByTestId("personal-home-v3-store")).toContainText("Total Store to Pay");

      await page.screenshot({
        path: path.join(shotDir, `home-store-${vp.name}.png`),
        fullPage: false,
      });

      if (vp.name === "390") {
        await page.getByRole("radio", { name: "Lent" }).click();
        await expect(page.getByTestId("personal-home-v3")).toHaveAttribute("data-side", "lent");
        await page.waitForTimeout(450);
        await page.screenshot({
          path: path.join(shotDir, "home-lent-390.png"),
          fullPage: false,
        });
        await page.getByRole("radio", { name: "Owe" }).click();
        await expect(page.getByTestId("personal-home-v3")).toHaveAttribute("data-side", "owe");
        await page.waitForTimeout(450);
        await page.screenshot({
          path: path.join(shotDir, "home-owe-390.png"),
          fullPage: false,
        });
      }
    }
  });
});

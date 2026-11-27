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
  "_agent-screenshots/premium-topbar-account",
);

async function installMinimalMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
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
        }),
      });
    }
    if (url.includes("/api/v1/personal/")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      });
    }
    return route.fallback();
  });
}

test.describe("Premium Top Bar Option B account menu", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test("Home greeting left · avatar right · dropdown open/close", async ({ page }) => {
    test.setTimeout(90_000);
    await mockPersonalSession(page);
    await installMinimalMocks(page);
    await signInAsPersonal(page);

    const viewports = [
      { name: "320", width: 320, height: 844 },
      { name: "390", width: 390, height: 844 },
      { name: "430", width: 430, height: 932 },
      { name: "desktop-1280", width: 1280, height: 900 },
    ] as const;

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible({ timeout: 20000 });
      await expect(page.getByTestId("personal-home-greeting-bar")).toHaveAttribute(
        "data-layout",
        "option-b",
      );

      const topBar = page.getByTestId("personal-top-bar");
      const topBox = await topBar.boundingBox();
      expect(topBox?.height).toBeGreaterThanOrEqual(55);
      expect(topBox?.height).toBeLessThanOrEqual(64);

      const greeting = page.getByTestId("personal-home-v3-greeting");
      const name = page.getByTestId("personal-home-v3-display-name");
      const trigger = page.getByTestId("account-menu-trigger");
      await expect(greeting).toBeVisible();
      await expect(name).toBeVisible();
      await expect(trigger).toHaveAttribute("data-variant", "home");
      await expect(page.getByTestId("personal-home-v3-theme-toggler")).toBeVisible();

      const gBox = await greeting.boundingBox();
      const tBox = await trigger.boundingBox();
      if (gBox && tBox) {
        expect(gBox.x).toBeLessThan(tBox.x);
      }

      const avatar = trigger.locator(".exits-account-menu-trigger__avatar");
      const aBox = await avatar.boundingBox();
      expect(aBox?.width).toBeGreaterThanOrEqual(35);
      expect(aBox?.width).toBeLessThanOrEqual(37);

      await page.screenshot({
        path: path.join(shotDir, `topbar-closed-${vp.name}.png`),
        fullPage: false,
      });

      await trigger.click();
      await expect(page.getByTestId("account-menu-content")).toBeVisible();
      await expect(page.getByTestId("account-my-profile")).toBeVisible();
      await expect(page.getByTestId("account-settings")).toBeVisible();
      await expect(page.getByTestId("account-my-qr")).toBeVisible();
      await expect(page.getByTestId("account-sign-out")).toBeVisible();
      await expect(trigger).toHaveAttribute("data-state", "open");

      const menu = page.getByTestId("account-menu-content");
      const mBox = await menu.boundingBox();
      expect(mBox?.width).toBeLessThanOrEqual(Math.min(250, vp.width - 20));
      if (mBox) {
        expect(mBox.x).toBeGreaterThanOrEqual(0);
        expect(mBox.x + mBox.width).toBeLessThanOrEqual(vp.width + 1);
      }

      await page.screenshot({
        path: path.join(shotDir, `topbar-open-${vp.name}.png`),
        fullPage: false,
      });

      await page.keyboard.press("Escape");
      await expect(page.getByTestId("account-menu-content")).toHaveCount(0);
      await expect(trigger).toHaveAttribute("data-state", "closed");
    }

    // Dark open
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.getByTestId("account-menu-trigger").click();
    await expect(page.getByTestId("account-menu-content")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "topbar-open-dark-390.png"),
      fullPage: false,
    });
    await page.keyboard.press("Escape");

    // Studio Option B showcase
    await page.goto("/ui-standards/shadcn?section=navigation", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("home-v3-studio-topbar-home")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("home-v3-studio-topbar-home").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "studio-topbar-option-b-1280.png"),
      fullPage: false,
    });
  });
});

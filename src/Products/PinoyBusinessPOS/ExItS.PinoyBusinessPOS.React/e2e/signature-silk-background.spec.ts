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
  "_agent-screenshots/signature-silk",
);

const ACCENTS = ["teal", "blue", "violet", "orange", "rose"] as const;

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installHomeV3Mocks(page: Page) {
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
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function openHome(page: Page, width = 390, height = 844) {
  await page.setViewportSize({ width, height });
  await clientNavigate(page, "/personal/home");
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("exits-signature-background")).toBeVisible();
}

async function setAccent(page: Page, accent: (typeof ACCENTS)[number]) {
  await page.evaluate((primary) => {
    document.documentElement.setAttribute("data-exits-design-system", "shadcn");
    document.documentElement.setAttribute("data-exs-primary", primary);
  }, accent);
}

test.describe("Signature Silk Ribbon + theme sync", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
  });

  test("Home mounts silk canvas; Top Bar stays transparent; atmosphere hidden", async ({
    page,
  }) => {
    await openHome(page);

    const crystal = page.getByTestId("personal-crystal-screen");
    await expect(crystal).toHaveAttribute("data-signature-silk", "true");

    const silk = page.getByTestId("exits-signature-background");
    await expect(silk).toBeVisible();

    const atmosphere = page.getByTestId("personal-shell-atmosphere");
    await expect(atmosphere).toBeHidden();

    const topBar = page.getByTestId("personal-top-bar");
    const topBg = await topBar.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(topBg === "rgba(0, 0, 0, 0)" || topBg === "transparent").toBeTruthy();

    const themeAttrs = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      exsTheme: document.documentElement.getAttribute("data-exs-theme"),
      dark: document.documentElement.classList.contains("dark"),
      ds: document.documentElement.getAttribute("data-exits-design-system"),
      personalDs: document.documentElement.getAttribute("data-personal-ds"),
    }));
    expect(themeAttrs.ds).toBe("shadcn");
    expect(themeAttrs.personalDs).toBe("true");
    expect(themeAttrs.exsTheme === "light" || themeAttrs.exsTheme === "dark").toBeTruthy();
    expect(themeAttrs.dark).toBe(themeAttrs.exsTheme === "dark");

    await page.screenshot({
      path: path.join(shotDir, "home-silk-light-390.png"),
      fullPage: false,
    });
  });

  test("Theme toggle keeps resolved .dark aligned with data-exs-theme", async ({ page }) => {
    await openHome(page);

    const toggler = page.getByTestId("personal-home-v3-theme-toggler");
    await expect(toggler).toBeVisible();

    const before = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    await toggler.click();
    // Animate UI ThemeToggler wipe can take ~600–900ms — wait until settled.
    await page.waitForFunction(
      (wasDark) => document.documentElement.classList.contains("dark") !== wasDark,
      before,
      { timeout: 5000 },
    );
    await page.waitForTimeout(700);

    const after = await page.evaluate(() => ({
      dark: document.documentElement.classList.contains("dark"),
      exsTheme: document.documentElement.getAttribute("data-exs-theme"),
      theme: document.documentElement.dataset.theme,
    }));
    expect(after.dark).toBe(!before);
    expect(after.exsTheme).toBe(after.dark ? "dark" : "light");
    expect(after.theme === "light" || after.theme === "dark" || after.theme === "system").toBeTruthy();

    await page.screenshot({
      path: path.join(shotDir, `home-silk-after-toggle-${after.exsTheme}-390.png`),
      fullPage: false,
    });
  });

  test("Silk adapts to Teal Blue Violet Orange Rose without reload", async ({ page }) => {
    await openHome(page);
    for (const accent of ACCENTS) {
      await setAccent(page, accent);
      const primary = await page
        .getByTestId("exits-signature-background")
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--signature-primary").trim());
      expect(primary.length).toBeGreaterThan(0);
      await page.screenshot({
        path: path.join(shotDir, `home-silk-accent-${accent}-390.png`),
        fullPage: false,
      });
    }
  });

  test("Studio Signature Silk section mounts production component", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=signature-background", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-signature-background")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("studio-exits-signature-background-light")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "studio-signature-silk.png"),
      fullPage: false,
    });
  });
});

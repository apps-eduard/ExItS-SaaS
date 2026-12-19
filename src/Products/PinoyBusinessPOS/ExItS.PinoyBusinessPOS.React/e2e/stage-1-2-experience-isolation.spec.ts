/**
 * Stage 1.2 — Personal / Business visual isolation on populated screens.
 * Temporary token overrides are applied in-page and removed before assertions end.
 */
import { expect, test, type Page } from "@playwright/test";
import {
  chooseOwnerManageBusiness,
  chooseOwnerOperations,
  mockBoundOwnerSession,
  mockPersonalSession,
  signInAndBindOwner,
  signInAsPersonal,
} from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
] as const;

async function installPersonalHomeMocks(page: Page) {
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
          contactCount: 12,
          activeRelationshipCount: 5,
          totalLentBalance: 128450.75,
          totalBorrowedBalance: 98765.5,
          pendingConfirmationCount: 1,
          sharedWithMeLentBalance: 15420.25,
          sharedWithMeBorrowedBalance: 8320,
          sharedWithMeActiveCount: 3,
        }),
      });
    }
    if (url.includes("/api/v1/personal/")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    }
    return route.fallback();
  });
}

async function signInPersonalHome(page: Page) {
  await mockPersonalSession(page);
  await installPersonalHomeMocks(page);
  await signInAsPersonal(page);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("personal-home-page")).toBeVisible({ timeout: 15000 });
}

async function experienceHost(page: Page, experience: "personal" | "business") {
  return page.locator(`[data-exits-experience="${experience}"]`).first();
}

async function readSurface(page: Page, experience: "personal" | "business") {
  const host = await experienceHost(page, experience);
  await expect(host).toBeVisible();
  return host.evaluate((el) => {
    const style = getComputedStyle(el);
    const button = el.querySelector("button");
    const input = el.querySelector("input");
    return {
      experience: el.getAttribute("data-exits-experience"),
      color: style.color,
      fontFamily: style.fontFamily,
      background: style.backgroundColor,
      borderColor: style.borderTopColor,
      buttonBg: button ? getComputedStyle(button).backgroundColor : null,
      inputRadius: input ? getComputedStyle(input).borderRadius : null,
    };
  });
}

async function withOverride(
  page: Page,
  css: string,
  run: () => Promise<void>,
) {
  const handle = await page.addStyleTag({ content: css });
  try {
    await run();
  } finally {
    await handle.evaluate((node) => node.parentNode?.removeChild(node));
  }
}

test.describe("Stage 1.2 experience isolation", () => {
  for (const viewport of VIEWPORTS) {
    test(`Personal stays stable under a Business override (${viewport.name})`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await signInPersonalHome(page);
      await expect(page.locator('[data-exits-experience="personal"]').first()).toBeVisible();

      const before = await readSurface(page, "personal");
      await withOverride(
        page,
        `[data-exits-experience="business"] { --exits-primary: #ff00aa; --exits-surface: #111111; --exits-text: #ffffff; }`,
        async () => {
          const after = await readSurface(page, "personal");
          expect(after).toEqual(before);
        },
      );
    });
  }

  test("Business Admin and POS share business ownership; Personal override does not leak", async ({
    page,
  }) => {
    await mockBoundOwnerSession(page);
    await signInAndBindOwner(page);
    await expect(page.getByRole("heading", { name: "Choose workspace" })).toBeVisible({ timeout: 15000 });
    await chooseOwnerManageBusiness(page);
    await expect(page.getByTestId("org-essentials-page")).toBeVisible();
    await expect(page.locator('[data-exits-experience="business"]').first()).toBeVisible();

    const adminBefore = await readSurface(page, "business");
    await withOverride(
      page,
      `[data-exits-experience="personal"] { --exits-primary: #00aaff; --exits-surface: #f5f5f5; --exits-font-sans: "Stage12 Leak", sans-serif; }`,
      async () => {
        const adminAfter = await readSurface(page, "business");
        expect(adminAfter.color).toBe(adminBefore.color);
        expect(adminAfter.fontFamily).toBe(adminBefore.fontFamily);
        expect(adminAfter.background).toBe(adminBefore.background);
      },
    );

    await page.getByTestId("account-menu-trigger").click();
    await page.getByRole("menuitem", { name: "Switch experience" }).click();
    await expect(page.getByRole("heading", { name: "Choose workspace" })).toBeVisible();
    await chooseOwnerOperations(page);
    await expect(page.getByTestId("manager-home")).toBeVisible();
    await expect(page.locator('[data-exits-experience="business"]').first()).toHaveAttribute(
      "data-exits-experience",
      "business",
    );
  });

  test("light and dark Personal surfaces keep the personal experience marker", async ({ page }) => {
    await signInPersonalHome(page);

    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((next) => {
        document.documentElement.setAttribute("data-theme", next);
      }, theme);
      await expect(page.locator('[data-exits-experience="personal"]').first()).toBeVisible();
      await expect(page.locator('[data-exits-experience="business"]')).toHaveCount(0);
    }
  });
});

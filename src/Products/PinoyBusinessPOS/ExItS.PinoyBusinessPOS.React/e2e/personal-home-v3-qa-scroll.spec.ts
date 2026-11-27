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
  "_agent-screenshots/personal-home-v3",
);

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

test.describe("Personal Home V3 Quick Actions single-row scroll", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
  });

  test("390px: one row, no wrap, horizontal overflow, five actions", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await clientNavigate(page, "/personal/home");
    const qa = page.getByTestId("personal-home-v3-quick-actions");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20_000 });
    await expect(qa).toBeVisible();

    const metrics = await qa.evaluate((el) => {
      const style = getComputedStyle(el);
      const items = [...el.querySelectorAll(".home-v3-qa__item")] as HTMLElement[];
      const tops = new Set(items.map((item) => Math.round(item.getBoundingClientRect().top)));
      return {
        display: style.display,
        flexWrap: style.flexWrap,
        overflowX: style.overflowX,
        scrollSnapType: style.scrollSnapType,
        itemCount: items.length,
        uniqueTops: tops.size,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        canScroll: el.scrollWidth > el.clientWidth + 1,
        labels: items.map((item) => item.querySelector(".home-v3-qa__label")?.textContent?.trim()),
        order: items.map((item) => item.getAttribute("data-testid")),
      };
    });

    expect(metrics.display).toBe("flex");
    expect(metrics.flexWrap).toBe("nowrap");
    expect(metrics.overflowX).toBe("auto");
    expect(metrics.scrollSnapType).toContain("x");
    expect(metrics.itemCount).toBe(5);
    expect(metrics.uniqueTops).toBe(1);
    expect(metrics.canScroll).toBe(true);
    expect(metrics.order).toEqual([
      "personal-home-v3-qa-start",
      "personal-home-v3-qa-lent",
      "personal-home-v3-qa-owe",
      "personal-home-v3-qa-stores",
      "personal-home-v3-qa-people",
    ]);

    await expect(page.getByTestId("personal-home-v3-qa-people")).toContainText("People");
    await qa.locator(".home-v3-qa__item").nth(4).focus();
    await expect(qa.locator(".home-v3-qa__item").nth(4)).toBeFocused();

    await page.screenshot({
      path: path.join(shotDir, "home-v3-qa-390-light.png"),
      fullPage: false,
    });
  });

  for (const width of [320, 360, 430, 768, 1280] as const) {
    test(`${width}px: single row retained`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await clientNavigate(page, "/personal/home");
      const qa = page.getByTestId("personal-home-v3-quick-actions");
      await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20_000 });
      await expect(qa).toBeVisible();
      const uniqueTops = await qa.evaluate((el) => {
        const items = [...el.querySelectorAll(".home-v3-qa__item")];
        return new Set(items.map((item) => Math.round(item.getBoundingClientRect().top))).size;
      });
      expect(uniqueTops).toBe(1);
    });
  }
});

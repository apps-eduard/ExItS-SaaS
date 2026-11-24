import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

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
    if (url.includes("/api/v1/personal/")) return json(route, []);
    return route.fallback();
  });
}

test.describe("Personal Home V2 animated theme toggler", () => {
  test.beforeEach(async ({ page }) => {
    await mockPersonalSession(page);
    await installMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20_000 });
  });

  test("cycles themes and can reach dark data-exs-theme", async ({ page }) => {
    // Instant theme apply path (Animate UI skips wipe under reduced motion).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await clientNavigate(page, "/personal/home-v2");

    const root = page.getByTestId("personal-home-v2-page");
    await expect(root).toBeVisible({ timeout: 20_000 });

    const toggler = page.getByTestId("personal-home-v2-theme-toggler");
    await expect(toggler).toBeVisible();

    // Light → Dark → System → … (max 3 clicks to land on resolved dark)
    for (let i = 0; i < 3; i += 1) {
      const theme = await root.getAttribute("data-exs-theme");
      if (theme === "dark") break;
      await toggler.click();
      await page.waitForTimeout(100);
    }

    await expect(root).toHaveAttribute("data-exs-theme", "dark");
    await expect(toggler).toHaveAttribute("data-theme-resolved", "dark");
    await expect(page.locator("html")).toHaveClass(/dark/);

    const hero = page.getByTestId("personal-home-v2-hero");
    await expect(hero).toBeVisible();
    const kpiCard = page.locator(".personal-home-v2__hero-kpis .personal-home-kpi-card").first();
    await expect(kpiCard).toBeVisible();
    const kpiBg = await kpiCard.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Must not stay legacy light card (#fff) under data-exs-theme dark
    expect(kpiBg).not.toBe("rgb(255, 255, 255)");
    expect(kpiBg).not.toBe("rgba(0, 0, 0, 0)");
  });
});

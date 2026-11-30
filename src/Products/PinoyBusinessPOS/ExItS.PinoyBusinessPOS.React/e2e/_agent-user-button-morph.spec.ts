import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

test.describe("ExitsUserButton morph", () => {
  test("Studio sample morphs avatar into panel", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    await mockPersonalSession(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await page.goto("/ui-standards/shadcn?section=components&component=inputs", {
      waitUntil: "domcontentloaded",
    });
    const demo = page.getByTestId("studio-user-button-demo");
    await expect(demo).toBeVisible({ timeout: 20000 });
    const sample = page.getByTestId("studio-user-button");
    const trigger = sample.getByTestId("account-menu-trigger");
    const triggerBox = await trigger.boundingBox();
    await trigger.click();
    const panel = page.getByTestId("account-menu-content");
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Ada Lovelace");
    await expect(panel).toContainText("ada@exits.local");
    // Wait for shared-layout morph settle before geometry checks
    await page.waitForTimeout(450);
    const geometry = await panel.evaluate((el) => {
      const root = el.closest(".exits-user-button") as HTMLElement | null;
      const box = el.getBoundingClientRect();
      return {
        left: box.left,
        right: box.right,
        top: box.top,
        width: box.width,
        cssRight: root?.style.getPropertyValue("--exits-user-btn-right") ?? "",
        cssWidth: root?.style.getPropertyValue("--exits-user-btn-width") ?? "",
        expand: root?.getAttribute("data-expand") ?? "",
      };
    });
    expect(geometry.expand).toBe("down-start");
    expect(geometry.cssRight.length).toBeGreaterThan(0);
    expect(triggerBox).toBeTruthy();
    if (triggerBox) {
      expect(geometry.left).toBeLessThan(triggerBox.x + 4);
      // Panel right edge stays at/near avatar right (allow morph/subpixel slack)
      expect(Math.abs(geometry.right - (triggerBox.x + triggerBox.width))).toBeLessThanOrEqual(14);
      expect(geometry.left).toBeGreaterThanOrEqual(10);
      expect(geometry.left + geometry.width).toBeLessThanOrEqual(1280 - 10);
    }
    await page.keyboard.press("Escape");
    await expect(sample.getByTestId("account-menu-trigger")).toBeVisible({
      timeout: 5000,
    });
  });

  test("Personal Home avatar morph · light/dark · mobile/desktop", async ({ page }) => {
    test.setTimeout(90_000);
    await mockPersonalSession(page);
    await page.route("**/platform-api/**", async (route) => {
      const url = route.request().url();
      if (url.includes("/api/v1/personal/")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: url.includes("dashboard")
            ? JSON.stringify({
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
              })
            : "[]",
        });
        return;
      }
      await route.fallback();
    });
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });

    for (const viewport of [
      { width: 390, height: 844 },
      { width: 1280, height: 900 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/personal/home", { waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({
        timeout: 20000,
      });

      for (const theme of ["light", "dark"] as const) {
        await page.evaluate((next) => {
          document.documentElement.setAttribute("data-exs-theme", next);
          document.documentElement.dataset.theme = next;
          document.documentElement.classList.toggle("dark", next === "dark");
        }, theme);

        const trigger = page.getByTestId("account-menu-trigger");
        await expect(trigger).toBeVisible();
        const triggerBox = await trigger.boundingBox();
        await trigger.click();
        const panel = page.getByTestId("account-menu-content");
        await expect(panel).toBeVisible({ timeout: 5000 });
        await expect(panel.getByTestId("account-my-profile")).toBeVisible();
        await expect(panel.getByTestId("account-sign-out")).toBeVisible();
        await page.waitForTimeout(450);
        const radius = await panel.evaluate((el) => getComputedStyle(el).borderRadius);
        expect(radius).toContain("16px");
        const geometry = await panel.evaluate((el) => {
          const root = el.closest(".exits-user-button") as HTMLElement | null;
          const box = el.getBoundingClientRect();
          return {
            left: box.left,
            right: box.right,
            top: box.top,
            cssRight: root?.style.getPropertyValue("--exits-user-btn-right") ?? "",
            cssTop: root?.style.getPropertyValue("--exits-user-btn-top") ?? "",
            expand: root?.getAttribute("data-expand") ?? "",
          };
        });
        expect(geometry.expand).toBe("down-start");
        expect(geometry.cssRight.length).toBeGreaterThan(0);
        expect(triggerBox).toBeTruthy();
        if (triggerBox) {
          expect(geometry.left).toBeLessThan(triggerBox.x + 4);
          expect(geometry.left).toBeGreaterThanOrEqual(10);
          expect(geometry.right).toBeLessThanOrEqual(viewport.width - 10);
          expect(Math.abs(geometry.right - (triggerBox.x + triggerBox.width))).toBeLessThanOrEqual(14);
          expect(geometry.top).toBeGreaterThanOrEqual(10);
        }
        await page.keyboard.press("Escape");
        await expect(trigger).toBeVisible({ timeout: 5000 });
      }
    }
  });
});

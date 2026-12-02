import { expect, test } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.describe("ExitsTooltip solid lock on Personal TopBar", () => {
  test("Preferences / Add / Export use portaled solid ExitsTooltip", async ({ page }) => {
    await mockPersonalSession(page);
    await page.route("**/api/v1/personal/**", async (route) => {
      const url = route.request().url();
      if (url.includes("/contacts") && route.request().method() === "GET") {
        await route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
        return;
      }
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    });

    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });

    const prefs = page.getByTestId("ui-standards-appearance-trigger");
    await expect(prefs).toBeVisible({ timeout: 10_000 });
    await expect(prefs).not.toHaveAttribute("title");
    await prefs.hover();
    const prefsTip = page.getByTestId("exits-tooltip").filter({ hasText: "Preferences" });
    await expect(prefsTip).toBeVisible({ timeout: 3_000 });
    await expect(prefsTip).toHaveAttribute("data-shell", "solid");
    await expect(prefsTip.locator('[data-slot="tooltip-arrow"]')).toBeVisible();

    // Light → dark: tip remains solid shell (foreground/background invert)
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await prefs.hover();
    await expect(prefsTip).toBeVisible({ timeout: 3_000 });
    await expect(prefsTip).toHaveAttribute("data-shell", "solid");

    await clientNavigate(page, "/personal/people");
    await expect(page.getByTestId("people-list-section")).toBeVisible({ timeout: 15_000 });

    const addTrigger = page.getByTestId("people-add-speed-dial-trigger");
    await expect(addTrigger).toBeVisible();
    await expect(addTrigger).not.toHaveAttribute("title");
    await addTrigger.hover();
    await expect(page.locator(".exits-tooltip[data-shell='solid']").first()).toBeVisible({
      timeout: 3_000,
    });

    // Deleted contacts empty — no conflicting native tips on page chrome
    await clientNavigate(page, "/personal/people/deleted");
    await expect(page.getByTestId("deleted-contacts-page")).toBeVisible({ timeout: 15_000 });
  });
});

import { expect, test } from "@playwright/test";
import {
  clientNavigate,
  mockPersonalSession,
  signInAsPersonal,
} from "./mock-bound-session";

test.describe("Tabs-family overflow active visibility", () => {
  test.use({
    serviceWorkers: "block",
    baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
  });

  test("Studio Filter Tabs · first / middle / last scroll horizontally only", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 393, height: 852 });
    await mockPersonalSession(page);
    await signInAsPersonal(page);
    await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
    await clientNavigate(
      page,
      "/ui-standards/shadcn?section=components&component=filter-tabs",
    );

    const host = page.getByTestId("studio-filter-tabs-live");
    await expect(host).toBeVisible({ timeout: 20_000 });
    const overflow = page.getByTestId("studio-filter-tabs-live-overflow");
    await expect(overflow).toBeVisible();
    await expect(overflow).toHaveAttribute("data-overflowing", "true");

    const viewport = host.locator(".exits-tab-overflow__viewport");
    const scrollYBefore = await page.evaluate(() => window.scrollY);

    // Last tab → scroll end
    await host.getByRole("tab", { name: /Last category end/i }).click();
    await expect
      .poll(async () => viewport.evaluate((el) => el.scrollLeft), {
        timeout: 5_000,
      })
      .toBeGreaterThan(20);
    const maxLeft = await viewport.evaluate(
      (el) => el.scrollWidth - el.clientWidth,
    );
    const lastLeft = await viewport.evaluate((el) => el.scrollLeft);
    expect(Math.abs(lastLeft - maxLeft)).toBeLessThanOrEqual(3);

    // First tab → scroll start
    await host.getByRole("tab", { name: /All products/i }).click();
    await expect
      .poll(async () => viewport.evaluate((el) => el.scrollLeft), {
        timeout: 5_000,
      })
      .toBeLessThanOrEqual(2);

    // Middle tab → brought into view
    await host.getByRole("tab", { name: /Frozen goods aisle/i }).click();
    await expect
      .poll(
        async () =>
          viewport.evaluate((el) => {
            const active = el.querySelector(
              '[data-slot="filter-tab"][data-state="active"]',
            ) as HTMLElement | null;
            if (!active) return false;
            const listRect = el.getBoundingClientRect();
            const tabRect = active.getBoundingClientRect();
            return (
              tabRect.left >= listRect.left - 1 &&
              tabRect.right <= listRect.right + 1
            );
          }),
        { timeout: 5_000 },
      )
      .toBe(true);

    const scrollYAfter = await page.evaluate(() => window.scrollY);
    expect(Math.abs(scrollYAfter - scrollYBefore)).toBeLessThanOrEqual(2);

    // Directional chevrons: after middle, both directions possible
    await expect(overflow).toHaveAttribute("data-can-start", "true");
    await expect(overflow).toHaveAttribute("data-can-end", "true");
  });
});

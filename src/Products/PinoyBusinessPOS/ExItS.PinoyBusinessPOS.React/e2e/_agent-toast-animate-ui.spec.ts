import { expect, test } from "@playwright/test";
import { mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

async function openStudioToastSection(page: import("@playwright/test").Page) {
  await mockPersonalSession(page);
  await signInAsPersonal(page);
  await page.waitForURL(/\/personal(\/|$)/, { timeout: 15_000 });
  await page.goto("/ui-standards/shadcn?section=components&component=controls", {
    waitUntil: "domcontentloaded",
  });
  const section = page.getByTestId("studio-toast-section");
  await expect(section).toBeVisible({ timeout: 20_000 });
  return section;
}

test.describe("Animate UI Toast foundation", () => {
  test("Studio · success/error/undo/stack · progress · desktop placement", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1280, height: 900 });
    const section = await openStudioToastSection(page);

    await section.getByTestId("studio-toast-success").click();
    const success = page.locator('[data-testid="exits-toast"][data-tone="success"]').first();
    await expect(success).toBeVisible({ timeout: 5000 });
    await expect(success.locator("[data-animate-ui-toast-progress-bar]")).toBeVisible();
    const desktopBox = await success.boundingBox();
    expect(desktopBox).toBeTruthy();
    if (desktopBox) {
      expect(desktopBox.x + desktopBox.width).toBeGreaterThan(1280 - 480);
    }
    await page.getByTestId("exits-toast-close").first().click();
    await expect(page.locator('[data-testid="exits-toast"]')).toHaveCount(0, {
      timeout: 8000,
    });

    await section.getByTestId("studio-toast-error").click();
    await expect(
      page.locator('[data-testid="exits-toast"][data-tone="error"]').first(),
    ).toBeVisible();
    await page.getByTestId("exits-toast-close").first().click();
    await expect(page.locator('[data-testid="exits-toast"]')).toHaveCount(0, {
      timeout: 8000,
    });

    await section.getByTestId("studio-toast-undo").click();
    const undoToast = page.locator('[data-testid="exits-toast"]').filter({
      hasText: "Task completed",
    });
    await expect(undoToast).toBeVisible();
    await undoToast.getByTestId("exits-toast-action").click();
    await expect(page.getByText("Undone")).toBeVisible({ timeout: 5000 });

    await section.getByTestId("studio-toast-stack").click();
    await expect
      .poll(async () => page.locator('[data-testid="exits-toast"]').count(), {
        timeout: 5000,
      })
      .toBeGreaterThanOrEqual(2);
  });

  test("Mobile bottom-center · dock lift · light/dark", async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    const section = await openStudioToastSection(page);

    await page.evaluate(() => {
      document.documentElement.setAttribute("data-exits-has-mobile-dock", "true");
    });

    const viewportMetrics = await page.evaluate(() => {
      const vp = document.querySelector(
        '[data-testid="exits-toast-region"]',
      ) as HTMLElement | null;
      if (!vp) return null;
      const cs = getComputedStyle(vp);
      return {
        bottom: cs.bottom,
        dockAttr: document.documentElement.getAttribute("data-exits-has-mobile-dock"),
        dockLift: cs.getPropertyValue("--exits-toast-dock-lift").trim(),
        rootLift: getComputedStyle(document.documentElement)
          .getPropertyValue("--exits-toast-dock-lift")
          .trim(),
        className: vp.className,
      };
    });
    expect(viewportMetrics?.dockAttr).toBe("true");
    expect(viewportMetrics?.className).toContain("exits-toast-viewport--corner");

    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((next) => {
        document.documentElement.setAttribute("data-exs-theme", next);
        document.documentElement.dataset.theme = next;
      }, theme);

      await section.getByTestId("studio-toast-info").click();
      const toast = page.locator('[data-testid="exits-toast"]').first();
      await expect(toast).toBeVisible();
      // Wait for Animate UI rise settle (~525ms) before measuring placement
      await expect
        .poll(
          async () => {
            const ty = await toast.evaluate((el) => {
              const t = getComputedStyle(el).transform;
              if (!t || t === "none") return 0;
              const parts = t.match(/matrix\(([^)]+)\)/)?.[1]?.split(",") ?? [];
              return Math.abs(parseFloat(parts[5] ?? "0"));
            });
            return ty;
          },
          { timeout: 3000 },
        )
        .toBeLessThan(4);

      const box = await toast.boundingBox();
      expect(box).toBeTruthy();
      if (box) {
        const mid = box.x + box.width / 2;
        expect(mid).toBeGreaterThan(390 * 0.2);
        expect(mid).toBeLessThan(390 * 0.8);
        expect(box.y + box.height).toBeLessThan(844 - 60);
        expect(viewportMetrics?.bottom).toBe("78px");
      }
      await page.getByTestId("exits-toast-close").first().click();
      await expect(page.locator('[data-testid="exits-toast"]')).toHaveCount(0, {
        timeout: 8000,
      });
    }
  });
});

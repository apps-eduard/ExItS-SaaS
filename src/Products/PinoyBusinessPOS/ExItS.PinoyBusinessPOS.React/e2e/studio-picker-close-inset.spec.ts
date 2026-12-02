import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "picker-close-inset",
);

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
  });
  await page.goto("/ui-standards/shadcn?section=components", {
    waitUntil: "networkidle",
  });
  await expect(page.getByTestId("studio-pickers-section")).toBeVisible({
    timeout: 15_000,
  });
  const menuDialog = page.locator('[data-slot="sheet-content"][data-side="left"]');
  if (await menuDialog.isVisible().catch(() => false)) {
    await page.keyboard.press("Escape");
    await expect(menuDialog).toBeHidden({ timeout: 5_000 });
  }
}

async function closeInsetFromSurface(
  page: Page,
  closeTestId: string,
  surfaceSelector: string,
) {
  return page.evaluate(
    ({ closeId, surfaceSel }) => {
      const close = document.querySelector(`[data-testid="${closeId}"]`);
      const surface = document.querySelector(surfaceSel);
      if (!close || !surface) return null;
      const c = close.getBoundingClientRect();
      const s = surface.getBoundingClientRect();
      return {
        top: Math.round(c.top - s.top),
        end: Math.round(s.right - c.right),
        width: Math.round(c.width),
        height: Math.round(c.height),
      };
    },
    { closeId: closeTestId, surfaceSel: surfaceSelector },
  );
}

test.describe("Picker Close — desktop 12px inset · mobile unchanged", () => {
  test.use({ baseURL: BASE });

  test("1024 desktop: Date / Time / Range / DateTime Close ≈12px inset", async ({
    page,
  }) => {
    await openComponents(page, 1024);

    const cases: { trigger: string; close: string; surface: string; shot: string }[] = [
      {
        trigger: "studio-date-picker-trigger",
        close: "studio-date-picker-close",
        surface: ".exits-date-field__panel--date",
        shot: "1024-date-close.png",
      },
      {
        trigger: "studio-time-picker-trigger",
        close: "studio-time-picker-close",
        surface: ".exits-time-field__panel--compact",
        shot: "1024-time-close.png",
      },
      {
        trigger: "studio-date-range-picker-trigger",
        close: "studio-date-range-picker-close",
        surface: ".exits-date-field__panel--range",
        shot: "1024-range-close.png",
      },
      {
        trigger: "studio-datetime-picker-trigger",
        close: "studio-datetime-picker-close",
        surface: ".exits-datetime__panel",
        shot: "1024-datetime-close.png",
      },
    ];

    for (const item of cases) {
      await page.getByTestId(item.trigger).scrollIntoViewIfNeeded();
      await expect(page.getByTestId(item.close)).toHaveCount(0);
      await page.getByTestId(item.trigger).click({ force: true });
      await expect(page.getByTestId(item.close)).toBeVisible({ timeout: 10_000 });
      await page.waitForTimeout(300);

      const inset = await closeInsetFromSurface(page, item.close, item.surface);
      expect(inset, item.close).toBeTruthy();
      expect(inset!.width).toBeGreaterThanOrEqual(30);
      expect(inset!.width).toBeLessThanOrEqual(34);
      expect(inset!.height).toBeGreaterThanOrEqual(30);
      expect(inset!.height).toBeLessThanOrEqual(34);
      // 12px ±2 for subpixel / border
      expect(inset!.top).toBeGreaterThanOrEqual(10);
      expect(inset!.top).toBeLessThanOrEqual(14);
      expect(inset!.end).toBeGreaterThanOrEqual(10);
      expect(inset!.end).toBeLessThanOrEqual(14);

      await page.screenshot({ path: path.join(shotDir, item.shot) });
      await page.keyboard.press("Escape");
      await expect(page.getByTestId(item.close)).toHaveCount(0);
    }
  });

  test("390 mobile: sheet Close stays on handle row (top≈8 · end≈12)", async ({
    page,
  }) => {
    await openComponents(page, 390);

    const cases: { trigger: string; close: string; sheet: string; shot: string }[] = [
      {
        trigger: "studio-date-picker-trigger",
        close: "studio-date-picker-close",
        sheet: '[data-slot="sheet-content"][data-appearance="floating"]',
        shot: "390-date-close.png",
      },
      {
        trigger: "studio-time-picker-trigger",
        close: "studio-time-picker-close",
        sheet: ".exits-time-field__sheet--floating, [data-slot=\"sheet-content\"][data-appearance=\"floating\"]",
        shot: "390-time-close.png",
      },
      {
        trigger: "studio-datetime-picker-trigger",
        close: "studio-datetime-picker-close",
        sheet: '[data-slot="sheet-content"][data-appearance="floating"]',
        shot: "390-datetime-close.png",
      },
    ];

    for (const item of cases) {
      await page.getByTestId(item.trigger).scrollIntoViewIfNeeded();
      await page.getByTestId(item.trigger).click({ force: true });
      await expect(page.getByTestId(item.close)).toBeVisible({ timeout: 10_000 });
      await page.waitForTimeout(300);

      const inset = await closeInsetFromSurface(page, item.close, item.sheet);
      expect(inset, item.close).toBeTruthy();
      // Locked mobile handle-row: top 8px, end 12px (±3)
      expect(inset!.top).toBeGreaterThanOrEqual(5);
      expect(inset!.top).toBeLessThanOrEqual(12);
      expect(inset!.end).toBeGreaterThanOrEqual(9);
      expect(inset!.end).toBeLessThanOrEqual(16);

      await page.screenshot({ path: path.join(shotDir, item.shot) });
      await page.keyboard.press("Escape");
      await expect(page.getByTestId(item.close)).toHaveCount(0);
    }

    // Range keeps caption-aligned header Close on mobile (not handle-row surface)
    await page.getByTestId("studio-date-range-picker-trigger").scrollIntoViewIfNeeded();
    await page.getByTestId("studio-date-range-picker-trigger").click({ force: true });
    await expect(page.getByTestId("studio-date-range-picker-close")).toBeVisible();
    await expect(
      page.locator(".exits-date-range__close[data-testid='studio-date-range-picker-close']"),
    ).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "390-range-close.png") });
    await page.keyboard.press("Escape");
  });
});

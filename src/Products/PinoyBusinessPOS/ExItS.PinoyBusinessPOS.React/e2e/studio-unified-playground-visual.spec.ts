import { expect, test } from "@playwright/test";
import path from "node:path";

const SHOT_DIR = path.join("e2e", "screenshots", "studio-unified");

test.describe("Design Studio unified playground visuals", () => {
  for (const [name, component, width, height] of [
    ["button-desktop", "buttons", 1440, 900],
    ["button-mobile", "buttons", 390, 844],
    ["input-desktop", "inputs", 1440, 900],
    ["input-mobile", "inputs", 390, 844],
    ["card-desktop", "cards", 1440, 900],
    ["card-mobile", "cards", 390, 844],
  ] as const) {
    test(`screenshot ${name}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(
        `/ui-standards/shadcn?section=components&component=${component}`,
        { waitUntil: "networkidle" },
      );
      const pageId =
        component === "buttons"
          ? "studio-button-page"
          : component === "inputs"
            ? "studio-input-page"
            : "studio-card-page";
      const root = page.getByTestId(pageId);
      await expect(root).toBeVisible({ timeout: 20_000 });
      await root.scrollIntoViewIfNeeded();

      // Compact preview — not a huge empty grey rectangle
      const preview = page.getByTestId(`${pageId}-preview`);
      await expect(preview).toBeVisible();
      const box = await preview.boundingBox();
      expect(box).toBeTruthy();
      expect(box!.height).toBeLessThan(420);
      expect(box!.height).toBeGreaterThan(48);

      await page.screenshot({
        path: path.join(SHOT_DIR, `${name}.png`),
        fullPage: false,
      });
    });
  }
});

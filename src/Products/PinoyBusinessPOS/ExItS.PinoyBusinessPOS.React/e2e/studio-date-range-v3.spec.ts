import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-date-range-v3",
);

const WIDTHS = [320, 360, 375, 390, 430, 600, 768, 1024, 1280, 1440] as const;

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
  });
  await page.goto("/ui-standards/shadcn?section=components", {
    waitUntil: "networkidle",
  });
  if (width < 1024) {
    // Mobile dock may already be on Components; ensure section content
    const section = page.getByTestId("studio-pickers-section");
    if (!(await section.isVisible().catch(() => false))) {
      await page.getByRole("button", { name: "Open studio menu" }).click();
      await page
        .getByRole("navigation", { name: "Studio drawer navigation" })
        .getByRole("button", { name: "Components", exact: true })
        .click();
    }
  } else {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Components", exact: true })
      .click();
  }
  await expect(page.getByTestId("studio-pickers-section")).toBeVisible({
    timeout: 15_000,
  });
  await page.getByTestId("studio-date-range-picker").scrollIntoViewIfNeeded();
}

async function openRange(page: Page) {
  await page.getByTestId("studio-date-range-picker-trigger").click();
  await expect(page.getByTestId("studio-date-range-picker-presets")).toBeVisible();
}

async function assertNoHOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

test.describe("Date Range Picker V3 — 3x2 presets + footer preview", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: 3-column presets + footer`, async ({ page }) => {
      await openComponents(page, width);
      await openRange(page);
      const presets = page.getByTestId("studio-date-range-picker-presets");
      await expect(presets).toBeVisible();

      const cols = await presets.evaluate((el) =>
        getComputedStyle(el).gridTemplateColumns.split(" ").length,
      );
      expect(cols).toBe(3);

      const buttons = presets.getByRole("button");
      await expect(buttons).toHaveCount(6);

      const boxes = await Promise.all(
        (await buttons.all()).map((b) => b.boundingBox()),
      );
      const heights = boxes.map((b) => b!.height);
      const maxH = Math.max(...heights);
      const minH = Math.min(...heights);
      expect(maxH - minH).toBeLessThan(4);

      await expect(page.getByTestId("studio-date-range-picker-preview")).toBeVisible();
      await expect(page.getByTestId("studio-date-range-picker-apply")).toBeVisible();
      await expect(page.getByTestId("studio-date-range-picker-cancel")).toBeVisible();
      await assertNoHOverflow(page);

      if (width === 320 || width === 390 || width === 768 || width === 1280) {
        await page.screenshot({
          path: path.join(shotDir, `presets-footer-${width}.png`),
        });
      }
      await page.keyboard.press("Escape");
    });
  }

  test("390: This month fills preview; Clear empties draft; Apply commits", async ({
    page,
  }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-date-range-picker-trigger");
    const before = await trigger.innerText();

    await openRange(page);
    await expect(page.getByTestId("studio-date-range-picker-preview")).toHaveText(
      "No range selected",
    );

    await page.getByTestId("studio-date-range-picker-preset-this-month").click();
    await expect(
      page.getByTestId("studio-date-range-picker-preset-this-month"),
    ).toHaveAttribute("aria-pressed", "true");
    const preview = page.getByTestId("studio-date-range-picker-preview");
    await expect(preview).not.toHaveText("No range selected");
    await expect(preview).toContainText("–");

    await page.getByTestId("studio-date-range-picker-preset-clear").click();
    await expect(preview).toHaveText("No range selected");
    await expect(trigger).toHaveText(before); // Clear is draft-only

    await page.getByTestId("studio-date-range-picker-preset-this-month").click();
    await page.getByTestId("studio-date-range-picker-apply").click();
    await expect(page.getByTestId("studio-date-range-picker-presets")).toHaveCount(0);
    expect(await trigger.innerText()).not.toBe(before);
  });

  test("390: Cancel restores committed; incomplete disables Apply", async ({
    page,
  }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-date-range-picker-trigger");

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-this-week").click();
    await page.getByTestId("studio-date-range-picker-apply").click();
    const committed = await trigger.innerText();

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-last-3-months").click();
    await expect(page.getByTestId("studio-date-range-picker-preview")).not.toHaveText(
      /No range/,
    );
    await page.getByTestId("studio-date-range-picker-cancel").click();
    expect(await trigger.innerText()).toBe(committed);

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-custom").click();
    await expect(
      page.getByTestId("studio-date-range-picker-preset-custom"),
    ).toHaveAttribute("aria-pressed", "true");

    // Click one in-month day → incomplete draft (gridcells, not role=button)
    const day = page
      .getByTestId("studio-date-range-picker-calendar-day-grid")
      .locator(".exits-calendar__day:not(.exits-calendar__day--outside)")
      .nth(4);
    await day.click();
    await expect(page.getByTestId("studio-date-range-picker-preview")).toContainText(
      "…",
    );
    await expect(page.getByTestId("studio-date-range-picker-apply")).toBeDisabled();

    await page.screenshot({ path: path.join(shotDir, "390-custom-partial.png") });
    await page.getByTestId("studio-date-range-picker-cancel").click();
  });

  test("390 dark + Prev. month a11y label", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");

    await openRange(page);
    const prevPreset = page.getByTestId(
      "studio-date-range-picker-preset-previous-month",
    );
    await expect(prevPreset).toHaveAttribute("aria-label", "Previous month");
    await prevPreset.click();
    await expect(page.getByTestId("studio-date-range-picker-preview")).not.toHaveText(
      "No range selected",
    );
    await page.screenshot({ path: path.join(shotDir, "390-dark.png") });
    await page.keyboard.press("Escape");
  });

  test("320 stacked footer; 1280 desktop popover", async ({ page }) => {
    await openComponents(page, 320);
    await openRange(page);
    const footer = page.getByTestId("studio-date-range-picker-footer");
    const preview = page.getByTestId("studio-date-range-picker-preview");
    const apply = page.getByTestId("studio-date-range-picker-apply");
    const fBox = await footer.boundingBox();
    const pBox = await preview.boundingBox();
    const aBox = await apply.boundingBox();
    expect(fBox && pBox && aBox).toBeTruthy();
    // Preview above actions on 320
    expect(pBox!.y).toBeLessThan(aBox!.y);
    await page.screenshot({ path: path.join(shotDir, "320-stacked-footer.png") });
    await page.keyboard.press("Escape");

    await openComponents(page, 1280);
    await openRange(page);
    await expect(page.locator(".exits-date-field__sheet")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "1280-desktop.png") });
    await page.keyboard.press("Escape");
  });
});

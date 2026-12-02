import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-date-range-v3",
);

const WIDTHS = [320, 390, 768, 1024, 1280] as const;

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
  await page.getByTestId("studio-date-range-picker").scrollIntoViewIfNeeded();
}

async function openRange(page: Page) {
  // Ensure prior sheet/popover is fully dismissed before reopening
  await expect(page.getByTestId("studio-date-range-picker-presets")).toHaveCount(0);
  await page.getByTestId("studio-date-range-picker-trigger").click({ force: true });
  await expect(page.getByTestId("studio-date-range-picker-presets")).toBeVisible({
    timeout: 10_000,
  });
  await page.waitForTimeout(350);
}

async function assertNoHOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

test.describe("Date Range Picker — premium floating + header", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: 3-col presets + Clear/Apply + Close`, async ({ page }) => {
      await openComponents(page, width);
      await openRange(page);

      const presets = page.getByTestId("studio-date-range-picker-presets");
      await expect(presets).toBeVisible();
      const cols = await presets.evaluate((el) =>
        getComputedStyle(el).gridTemplateColumns.split(" ").length,
      );
      expect(cols).toBe(3);
      await expect(presets.getByRole("button")).toHaveCount(6);

      await expect(
        page.getByTestId("studio-date-range-picker-selected-header"),
      ).toBeVisible();
      await expect(
        page.getByTestId("studio-date-range-picker-selected-primary"),
      ).toHaveText("Select a date range");
      await expect(page.getByTestId("studio-date-range-picker-close")).toBeVisible();
      await expect(page.getByTestId("studio-date-range-picker-clear")).toBeVisible();
      await expect(page.getByTestId("studio-date-range-picker-apply")).toBeVisible();
      await expect(page.getByTestId("studio-date-range-picker-apply")).toHaveText(
        "Apply range",
      );

      if (width <= 767) {
        await expect(
          page.locator('[data-slot="sheet-content"][data-appearance="floating"]').first(),
        ).toBeVisible();
      } else {
        await expect(page.locator(".exits-date-range__popover")).toBeVisible();
      }

      await assertNoHOverflow(page);
      await page.screenshot({
        path: path.join(shotDir, `geometry-${width}.png`),
      });
      await page.keyboard.press("Escape");
    });
  }

  test("390: This month · Clear draft · Apply commits", async ({ page }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-date-range-picker-trigger");
    const before = await trigger.innerText();

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-this-month").click();
    await expect(
      page.getByTestId("studio-date-range-picker-preset-this-month"),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByTestId("studio-date-range-picker-selected-primary"),
    ).not.toHaveText("Select a date range");

    await page.getByTestId("studio-date-range-picker-clear").click();
    await expect(
      page.getByTestId("studio-date-range-picker-selected-primary"),
    ).toHaveText("Select a date range");
    expect(await trigger.innerText()).toBe(before);

    await page.getByTestId("studio-date-range-picker-preset-this-month").click();
    await page.getByTestId("studio-date-range-picker-apply").click();
    await expect(page.getByTestId("studio-date-range-picker-presets")).toHaveCount(0);
    expect(await trigger.innerText()).not.toBe(before);
  });

  test("390: Close discards draft; partial disables Apply", async ({ page }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-date-range-picker-trigger");

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-this-week").click();
    await page.getByTestId("studio-date-range-picker-apply").click();
    const committed = await trigger.innerText();

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-last-6-months").click();
    await expect(
      page.getByTestId("studio-date-range-picker-selected-primary"),
    ).not.toHaveText("Select a date range");
    await page.getByTestId("studio-date-range-picker-close").click();
    expect(await trigger.innerText()).toBe(committed);

    await openRange(page);
    await page.getByTestId("studio-date-range-picker-preset-custom").click();
    await expect(
      page.getByTestId("studio-date-range-picker-preset-custom"),
    ).toHaveAttribute("aria-pressed", "true");

    const day = page
      .getByTestId("studio-date-range-picker-calendar-day-grid")
      .locator(".exits-calendar__day:not(.exits-calendar__day--outside)")
      .nth(4);
    await day.click();
    await expect(
      page.getByTestId("studio-date-range-picker-selected-primary"),
    ).toContainText("…");
    await expect(
      page.getByTestId("studio-date-range-picker-selected-secondary"),
    ).toHaveText("Choose an end date");
    await expect(page.getByTestId("studio-date-range-picker-apply")).toBeDisabled();

    await page.screenshot({ path: path.join(shotDir, "390-partial.png") });
    await page.getByTestId("studio-date-range-picker-close").click();
  });

  test("390: Last month preset + year grid", async ({ page }) => {
    await openComponents(page, 390);
    await openRange(page);
    const lastMonth = page.getByTestId(
      "studio-date-range-picker-preset-previous-month",
    );
    await expect(lastMonth).toHaveAttribute("aria-label", "Last month");
    await expect(lastMonth).toHaveText("Last month");
    await lastMonth.click();
    await expect(
      page.getByTestId("studio-date-range-picker-selected-secondary"),
    ).toContainText("days");

    await page.getByTestId("studio-date-range-picker-calendar-year-label").click();
    await expect(
      page.getByTestId("studio-date-range-picker-calendar-year-grid"),
    ).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "390-year.png") });
    await page.keyboard.press("Escape");
  });
});

import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-date-picker-v2",
);

const WIDTHS = [320, 360, 375, 390, 430, 600, 768, 1024, 1280, 1440] as const;

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : width >= 768 ? 900 : 844,
  });
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Components", exact: true })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Components", exact: true })
      .click();
  }
  await expect(page.getByTestId("studio-pickers-section")).toBeVisible({
    timeout: 15_000,
  });
  await page.getByTestId("studio-pickers-section").scrollIntoViewIfNeeded();
}

async function openDueDate(page: Page) {
  await page.getByTestId("studio-date-picker-trigger").click();
  await expect(page.getByTestId("studio-date-picker-calendar")).toBeVisible();
}

test.describe("Date Picker V2 — geometry + navigation", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: sheet/popover geometry + no overflow`, async ({ page }) => {
      await openComponents(page, width);
      await openDueDate(page);

      const calendar = page.getByTestId("studio-date-picker-calendar");
      const box = await calendar.boundingBox();
      expect(box).toBeTruthy();
      expect(box!.width).toBeLessThanOrEqual(width + 1);
      expect(box!.x).toBeGreaterThanOrEqual(-1);

      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return {
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
        };
      });
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);

      const footer = page.getByTestId("studio-date-picker-today");
      await expect(footer).toBeVisible();
      const footerBox = await footer.boundingBox();
      expect(footerBox).toBeTruthy();
      expect(footerBox!.y + footerBox!.height).toBeLessThanOrEqual(
        (await page.viewportSize())!.height + 2,
      );

      if (width <= 767) {
        const sheet = page.locator(".exits-date-field__sheet").first();
        await expect(sheet).toBeVisible();
        const sheetBox = await sheet.boundingBox();
        expect(sheetBox).toBeTruthy();
        expect(sheetBox!.width).toBeGreaterThan(width * 0.9);
      }

      await page.screenshot({
        path: path.join(shotDir, `geometry-${width}-light.png`),
        fullPage: false,
      });
      await page.keyboard.press("Escape");
    });
  }

  test("390 mobile: day → month → year → far past → day", async ({ page }) => {
    await openComponents(page, 390);
    await openDueDate(page);

    await page.screenshot({
      path: path.join(shotDir, "mobile-day-390.png"),
    });

    await page.getByTestId("studio-date-picker-calendar-month-label").click();
    await expect(
      page.getByTestId("studio-date-picker-calendar-month-grid"),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "mobile-month-390.png"),
    });

    await page.getByTestId("studio-date-picker-calendar-nav-title").click();
    // back to day via title; reopen year from day
    await page.getByTestId("studio-date-picker-calendar-year-label").click();
    await expect(
      page.getByTestId("studio-date-picker-calendar-year-grid"),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "mobile-year-390.png"),
    });

    // Rapid decade hops backward
    for (let i = 0; i < 4; i += 1) {
      await page.getByTestId("studio-date-picker-calendar-prev").click();
    }
    await expect(page.getByRole("option", { name: "1972" })).toBeVisible();
    await page.getByRole("option", { name: "1972" }).click();
    await expect(
      page.getByTestId("studio-date-picker-calendar-month-grid"),
    ).toBeVisible();
    await page.getByRole("option", { name: "Mar" }).click();
    await expect(
      page.getByTestId("studio-date-picker-calendar-day-grid"),
    ).toBeVisible();
    await expect(page.getByTestId("studio-date-picker-calendar")).toHaveAttribute(
      "data-view",
      "day",
    );

    await page.keyboard.press("Escape");
  });

  test("390 mobile: date range sheet + Apply/Cancel", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("studio-date-range-picker-trigger").click();
    await expect(
      page.getByTestId("studio-date-range-picker-calendar"),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "This month" })).toBeVisible();
    await expect(page.getByTestId("studio-date-range-picker-apply")).toBeVisible();
    await expect(page.getByTestId("studio-date-range-picker-cancel")).toBeVisible();

    await page.getByTestId("studio-date-range-picker-calendar-year-label").click();
    await expect(
      page.getByTestId("studio-date-range-picker-calendar-year-grid"),
    ).toBeVisible();

    await page.screenshot({
      path: path.join(shotDir, "mobile-range-390.png"),
    });

    await page.getByTestId("studio-date-range-picker-cancel").click();
    await expect(
      page.getByTestId("studio-date-range-picker-calendar"),
    ).toHaveCount(0);
  });

  test("768 tablet: popover preferred", async ({ page }) => {
    await openComponents(page, 768);
    await openDueDate(page);
    await expect(page.locator(".exits-date-field__sheet")).toHaveCount(0);
    await expect(page.getByTestId("studio-date-picker-calendar")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "tablet-popover-768.png"),
    });
    await page.keyboard.press("Escape");
  });

  test("1280 desktop: day/month/year + dark", async ({ page }) => {
    await openComponents(page, 1280);
    await openDueDate(page);
    await page.screenshot({
      path: path.join(shotDir, "desktop-day-1280.png"),
    });

    await page.getByTestId("studio-date-picker-calendar-month-label").click();
    await expect(
      page.getByTestId("studio-date-picker-calendar-month-grid"),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "desktop-month-1280.png"),
    });

    await page.getByTestId("studio-date-picker-calendar-nav-title").click();
    await page.getByTestId("studio-date-picker-calendar-year-label").click();
    await expect(
      page.getByTestId("studio-date-picker-calendar-year-grid"),
    ).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "desktop-year-1280.png"),
    });
    await page.keyboard.press("Escape");

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await openDueDate(page);
    await page.screenshot({
      path: path.join(shotDir, "desktop-day-1280-dark.png"),
    });
    await page.keyboard.press("Escape");
  });

  test("390 dark: day view screenshot", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await openDueDate(page);
    await page.screenshot({
      path: path.join(shotDir, "mobile-day-390-dark.png"),
    });
    await page.keyboard.press("Escape");
  });

  test("single select closes; month/year do not commit", async ({ page }) => {
    await openComponents(page, 1280);
    const trigger = page.getByTestId("studio-date-picker-trigger");
    const before = await trigger.innerText();
    await openDueDate(page);
    await page.getByTestId("studio-date-picker-calendar-month-label").click();
    await page.getByRole("option", { name: "Jan" }).click();
    await expect(page.getByTestId("studio-date-picker-calendar")).toBeVisible();
    expect(await trigger.innerText()).toBe(before);

    const dayCell = page
      .getByTestId("studio-date-picker-calendar-day-grid")
      .getByRole("gridcell", { name: "15", exact: true })
      .first();
    await dayCell.click();
    await expect(page.getByTestId("studio-date-picker-calendar")).toHaveCount(0);
    expect(await trigger.innerText()).not.toBe(before);
  });
});

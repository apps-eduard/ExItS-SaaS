import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-time-wheel-v5",
);

const WIDTHS = [320, 360, 390, 430, 600, 768, 1024, 1280, 1440] as const;

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
  });
  await page.goto("/ui-standards/shadcn?section=components", {
    waitUntil: "networkidle",
  });
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Components", exact: true })
      .click();
  } else {
    const section = page.getByTestId("studio-pickers-section");
    if (!(await section.isVisible().catch(() => false))) {
      await page.getByRole("button", { name: "Open studio menu" }).click();
      await page
        .getByRole("navigation", { name: "Studio drawer navigation" })
        .getByRole("button", { name: "Components", exact: true })
        .click();
    }
  }
  await expect(page.getByTestId("studio-pickers-section")).toBeVisible({
    timeout: 15_000,
  });
  await page.getByTestId("studio-time-picker").scrollIntoViewIfNeeded();
}

async function assertNoHOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

async function openTime(page: Page) {
  await page.getByTestId("studio-time-picker-trigger").click();
  await expect(page.getByTestId("studio-time-picker-wheel")).toBeVisible();
}

test.describe("Time Picker compact — continuous rail + responsive dims", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: continuous rail + selected header + equal footer`, async ({
      page,
    }) => {
      await openComponents(page, width);
      await openTime(page);
      const wheel = page.getByTestId("studio-time-picker-wheel");
      await expect(wheel).toHaveAttribute("data-version", "v7");
      await expect(wheel).toHaveAttribute("data-hour12", "true");
      await expect(wheel).toHaveAttribute("data-minute-step", "1");
      await expect(wheel).toHaveAttribute("data-rows", "5");

      const expectedHeight = width <= 767 ? "44" : "32";
      await expect(wheel).toHaveAttribute("data-item-height", expectedHeight);
      await expect(wheel).toHaveAttribute(
        "data-density",
        width <= 767 ? "mobile" : "desktop",
      );

      await expect(page.getByTestId("studio-time-picker-wheel-rail")).toHaveCount(0);
      await expect(wheel.locator(".exits-time-wheel__selection")).toHaveCount(1);
      await expect(wheel.locator(".exits-time-wheel__colon")).toHaveCount(1);
      await expect(wheel.locator(".exits-time-wheel__rule")).toHaveCount(0);

      const hour = page.getByTestId("studio-time-picker-wheel-hour");
      const minute = page.getByTestId("studio-time-picker-wheel-minute");
      const meridiem = page.getByTestId("studio-time-picker-wheel-meridiem");
      await expect(hour).toBeVisible();
      await expect(minute).toBeVisible();
      await expect(meridiem.getByRole("option")).toHaveCount(2);

      const preview = page.getByTestId("studio-time-picker-preview");
      await expect(preview).toBeVisible();
      await expect(preview.getByText("Selected time", { exact: true })).toBeVisible();
      await expect(page.getByTestId("studio-time-picker-preview-value")).toBeVisible();

      await expect(page.getByTestId("studio-time-picker-footer-clear")).toBeVisible();
      await expect(page.getByTestId("studio-time-picker-now")).toBeVisible();
      await expect(page.getByTestId("studio-time-picker-set")).toBeVisible();

      if (width <= 767) {
        await expect(
          page.locator('[data-slot="sheet-content"][data-appearance="floating"]'),
        ).toBeVisible();
        await expect(page.locator(".exits-time-field__handle-bar")).toBeVisible();
        await expect(page.getByText("Pick a time", { exact: true })).toHaveCount(0);
      } else {
        const panel = page.locator(".exits-time-field__panel--compact").first();
        const box = await panel.boundingBox();
        expect(box).toBeTruthy();
        expect(box!.width).toBeLessThanOrEqual(301);
      }

      await assertNoHOverflow(page);
      await page.keyboard.press("Escape");
    });
  }

  test("320 12H screenshot", async ({ page }) => {
    await openComponents(page, 320);
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "320-12h.png") });
    await page.keyboard.press("Escape");
  });

  test("390 12H Light/Dark + 24H screenshots", async ({ page }) => {
    await openComponents(page, 390);
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "390-12h-light.png") });

    await page
      .getByTestId("studio-time-picker-wheel-meridiem")
      .getByRole("option", { name: "PM" })
      .click();
    await expect(page.getByTestId("studio-time-picker-preview-value")).toContainText("PM");
    await page.getByTestId("studio-time-picker-set").click();

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "390-12h-dark.png") });
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openTime(page);
    await expect(page.getByTestId("studio-time-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "false",
    );
    await expect(page.getByTestId("studio-time-picker-wheel-meridiem")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "390-24h.png") });
    await page.keyboard.press("Escape");
  });

  test("390 DateTime time view", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("studio-datetime-picker").scrollIntoViewIfNeeded();
    await page.getByTestId("studio-datetime-picker-trigger").click();
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
      "data-version",
      "v7",
    );
    await expect(
      page.getByTestId("studio-datetime-picker-selected-header"),
    ).toBeVisible();
    await expect(
      page.getByText("Selected date & time", { exact: true }).first(),
    ).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "390-datetime-time.png") });
    await page.keyboard.press("Escape");
  });

  test("768 + 1280 popovers", async ({ page }) => {
    await openComponents(page, 768);
    await openTime(page);
    await expect(page.locator(".exits-date-field__sheet")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "768-popover.png") });
    await page.keyboard.press("Escape");

    await openComponents(page, 1280);
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "1280-12h-popover.png") });
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "1280-24h-popover.png") });
    await page.keyboard.press("Escape");
  });

  test("header above footer; dismiss discards; Set commits", async ({ page }) => {
    await openComponents(page, 390);
    await openTime(page);
    const preview = page.getByTestId("studio-time-picker-preview");
    const footer = page.getByTestId("studio-time-picker-footer");
    const pBox = await preview.boundingBox();
    const fBox = await footer.boundingBox();
    expect(pBox && fBox).toBeTruthy();
    expect(pBox!.y + pBox!.height).toBeLessThanOrEqual(fBox!.y + 8);
    await expect(page.getByTestId("studio-time-picker-now")).toBeVisible();

    await page
      .getByTestId("studio-time-picker-wheel-meridiem")
      .getByRole("option", { name: "PM" })
      .click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("studio-time-picker-trigger")).toContainText("AM");

    await openTime(page);
    await page
      .getByTestId("studio-time-picker-wheel-meridiem")
      .getByRole("option", { name: "PM" })
      .click();
    await page.getByTestId("studio-time-picker-set").click();
    await expect(page.getByTestId("studio-time-picker-trigger")).toContainText("PM");
  });
});

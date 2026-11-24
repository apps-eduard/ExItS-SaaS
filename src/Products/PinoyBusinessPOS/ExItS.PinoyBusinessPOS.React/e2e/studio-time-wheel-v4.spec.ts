import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-time-wheel-v4",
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

test.describe("Time Wheel V4 — proportional 12H/24H layout", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: 12H wheel fills panel`, async ({ page }) => {
      await openComponents(page, width);
      await openTime(page);
      const wheel = page.getByTestId("studio-time-picker-wheel");
      await expect(wheel).toHaveAttribute("data-hour12", "true");
      await expect(wheel).toHaveAttribute("data-minute-step", "1");

      const hour = page.getByTestId("studio-time-picker-wheel-hour");
      const minute = page.getByTestId("studio-time-picker-wheel-minute");
      const meridiem = page.getByTestId("studio-time-picker-wheel-meridiem");
      const drums = page.getByTestId("studio-time-picker-wheel-drums");

      const hBox = await hour.boundingBox();
      const mBox = await minute.boundingBox();
      const amBox = await meridiem.boundingBox();
      const dBox = await drums.boundingBox();
      const wBox = await wheel.boundingBox();
      expect(hBox && mBox && amBox && dBox && wBox).toBeTruthy();

      // Hour ≈ Minute; meridiem narrower
      expect(Math.abs(hBox!.width - mBox!.width)).toBeLessThan(18);
      expect(amBox!.width).toBeLessThan(hBox!.width);
      expect(amBox!.width / wBox!.width).toBeGreaterThan(0.12);
      expect(amBox!.width / wBox!.width).toBeLessThan(0.36);

      if (width <= 767) {
        expect(wBox!.width).toBeGreaterThan(width * 0.55);
      }

      // Per-column capsules aligned (V5 — no connected rail)
      const hCap = await hour.locator(".exits-time-wheel__capsule").boundingBox();
      const mCap = await minute.locator(".exits-time-wheel__capsule").boundingBox();
      expect(hCap && mCap).toBeTruthy();
      expect(Math.abs(hCap!.y + hCap!.height / 2 - (mCap!.y + mCap!.height / 2))).toBeLessThan(6);

      await expect(meridiem.getByRole("option")).toHaveCount(2);
      await assertNoHOverflow(page);
      await page.keyboard.press("Escape");
    });
  }

  test("390 12H Light/Dark + proportion screenshots", async ({ page }) => {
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
  });

  test("390 24H Light/Dark — equal hour/minute columns", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openTime(page);
    const wheel = page.getByTestId("studio-time-picker-wheel");
    await expect(wheel).toHaveAttribute("data-hour12", "false");
    await expect(page.getByTestId("studio-time-picker-wheel-meridiem")).toHaveCount(0);

    const hour = await page.getByTestId("studio-time-picker-wheel-hour").boundingBox();
    const minute = await page
      .getByTestId("studio-time-picker-wheel-minute")
      .boundingBox();
    const drums = await page.getByTestId("studio-time-picker-wheel-drums").boundingBox();
    expect(hour && minute && drums).toBeTruthy();
    expect(Math.abs(hour!.width - minute!.width)).toBeLessThan(14);
    // Each column ~ half of drums (minus colon)
    expect(hour!.width / drums!.width).toBeGreaterThan(0.38);
    expect(hour!.width / drums!.width).toBeLessThan(0.52);

    await page.screenshot({ path: path.join(shotDir, "390-24h-light.png") });
    await page.keyboard.press("Escape");

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "390-24h-dark.png") });
    await page.keyboard.press("Escape");
  });

  test("320 compact 12H + 24H", async ({ page }) => {
    await openComponents(page, 320);
    await openTime(page);
    await expect(page.getByTestId("studio-time-picker-wheel")).toHaveAttribute(
      "data-rows",
      "5",
    );
    await page.screenshot({ path: path.join(shotDir, "320-12h.png") });
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "320-24h.png") });
    await page.keyboard.press("Escape");
  });

  test("768 + 1280 popovers 12H/24H", async ({ page }) => {
    await openComponents(page, 768);
    await openTime(page);
    await expect(page.locator(".exits-date-field__sheet")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "768-time-picker.png") });
    await page.keyboard.press("Escape");

    await openComponents(page, 1280);
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "1280-12h-popover.png") });
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openTime(page);
    await expect(page.getByTestId("studio-time-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "false",
    );
    await page.screenshot({ path: path.join(shotDir, "1280-24h-popover.png") });
    await page.keyboard.press("Escape");
  });

  test("DateTime 12H + 24H time step screenshots", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("studio-datetime-picker").scrollIntoViewIfNeeded();
    await page.getByTestId("studio-datetime-picker-trigger").click();
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "true",
    );
    await page.screenshot({ path: path.join(shotDir, "390-datetime-12h-time.png") });
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await page.getByTestId("studio-datetime-picker-trigger").click();
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "false",
    );
    await page.screenshot({ path: path.join(shotDir, "390-datetime-24h-time.png") });
    await page.keyboard.press("Escape");
  });

  test("large live preview sits between wheel and footer", async ({ page }) => {
    await openComponents(page, 390);
    await openTime(page);
    const preview = page.getByTestId("studio-time-picker-preview");
    const footer = page.locator(".exits-time-field__footer");
    const wheel = page.getByTestId("studio-time-picker-wheel");
    const pBox = await preview.boundingBox();
    const fBox = await footer.boundingBox();
    const wBox = await wheel.boundingBox();
    expect(pBox && fBox && wBox).toBeTruthy();
    expect(pBox!.y).toBeGreaterThan(wBox!.y + wBox!.height - 8);
    expect(pBox!.y + pBox!.height).toBeLessThanOrEqual(fBox!.y + 8);
  });
});

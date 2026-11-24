import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-time-wheel-v3",
);

const WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440] as const;
const ITEM_H = 44;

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

async function assertNoHOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

test.describe("Time Wheel V3 + DateTime Picker", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: time trigger + wheel geometry`, async ({ page }) => {
      await openComponents(page, width);
      await page.getByTestId("studio-time-picker").scrollIntoViewIfNeeded();
      await page.getByTestId("studio-time-picker-trigger").click();
      const wheel = page.getByTestId("studio-time-picker-wheel");
      await expect(wheel).toBeVisible();
      await expect(wheel).toHaveAttribute("data-minute-step", "1");
      await expect(page.getByTestId("studio-time-picker-wheel-hour")).toBeVisible();
      await expect(page.getByTestId("studio-time-picker-wheel-minute")).toBeVisible();
      await expect(page.getByTestId("studio-time-picker-preview")).toBeVisible();
      await expect(page.getByTestId("studio-time-picker-set")).toHaveText("Set time");

      if (width <= 767) {
        await expect(page.locator(".exits-date-field__sheet").first()).toBeVisible();
        const wheel = page.getByTestId("studio-time-picker-wheel");
        const panel = page.locator(".exits-time-field__panel").first();
        const wBox = await wheel.boundingBox();
        const pBox = await panel.boundingBox();
        expect(wBox && pBox).toBeTruthy();
        // Wheel should fill most of the panel (not a narrow floating track)
        expect(wBox!.width).toBeGreaterThan(pBox!.width * 0.72);
      } else {
        const panel = page.locator(".exits-time-field__panel").first();
        const box = await panel.boundingBox();
        expect(box).toBeTruthy();
        expect(box!.width).toBeGreaterThanOrEqual(300);
        expect(box!.width).toBeLessThanOrEqual(400);
      }

      await expect(page.getByRole("button", { name: "Pick", exact: true })).toHaveCount(0);
      await assertNoHOverflow(page);
      await page.screenshot({
        path: path.join(shotDir, `geometry-${width}-light.png`),
      });
      await page.keyboard.press("Escape");
    });
  }

  test("390: capsules + AM/PM alignment + minute precision", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("studio-time-picker-trigger").click();
    const wheel = page.getByTestId("studio-time-picker-wheel");
    await expect(wheel).toBeVisible();
    await expect(wheel).toHaveAttribute("data-minute-step", "1");
    await expect(wheel).toHaveAttribute("data-version", "v5");

    const meridiem = page.getByTestId("studio-time-picker-wheel-meridiem");
    await expect(meridiem.getByRole("option")).toHaveCount(2);

    const hourCapsule = page
      .getByTestId("studio-time-picker-wheel-hour")
      .locator(".exits-time-wheel__capsule");
    const minuteCapsule = page
      .getByTestId("studio-time-picker-wheel-minute")
      .locator(".exits-time-wheel__capsule");
    const hBox = await hourCapsule.boundingBox();
    const mBox = await minuteCapsule.boundingBox();
    expect(hBox && mBox).toBeTruthy();
    expect(Math.abs(hBox!.y + hBox!.height / 2 - (mBox!.y + mBox!.height / 2))).toBeLessThan(3);

    await meridiem.getByRole("option", { name: "AM" }).click();
    const am = meridiem.getByRole("option", { name: "AM" });
    const pm = meridiem.getByRole("option", { name: "PM" });
    await expect(am).toHaveAttribute("aria-selected", "true");
    await expect(pm).toHaveAttribute("aria-selected", "false");
    const amBox = await am.boundingBox();
    const pmBox = await pm.boundingBox();
    expect(amBox && pmBox).toBeTruthy();
    expect(amBox!.y + amBox!.height).toBeLessThanOrEqual(pmBox!.y + 1);
    await page.screenshot({ path: path.join(shotDir, "mobile-am-390.png") });

    await pm.click();
    await expect(pm).toHaveAttribute("aria-selected", "true");
    await page.screenshot({ path: path.join(shotDir, "mobile-pm-390.png") });

    const minuteScroller = page
      .getByTestId("studio-time-picker-wheel-minute")
      .locator(".exits-time-wheel__scroller");
    await minuteScroller.evaluate((el, itemH) => {
      el.scrollTo({ top: 27 * itemH, behavior: "instant" });
    }, ITEM_H);
    await page.waitForTimeout(160);
    await expect(page.getByTestId("studio-time-picker-preview-value")).toContainText(":27");

    await page.screenshot({ path: path.join(shotDir, "mobile-time-wheel-390.png") });
    await page.getByTestId("studio-time-picker-set").click();
  });

  test("320: compact wheel rows", async ({ page }) => {
    await openComponents(page, 320);
    await page.getByTestId("studio-time-picker-trigger").click();
    const wheel = page.getByTestId("studio-time-picker-wheel");
    await expect(wheel).toHaveAttribute("data-rows", "5");
    await expect(page.getByTestId("studio-time-picker-set")).toBeVisible();
    const footer = await page.getByTestId("studio-time-picker-set").boundingBox();
    expect(footer).toBeTruthy();
    expect(footer!.y + footer!.height).toBeLessThanOrEqual(844 + 2);
    await page.screenshot({ path: path.join(shotDir, "mobile-compact-wheel-320.png") });
    await page.keyboard.press("Escape");
  });

  test("390: DateTime date → time → set / cancel restore", async ({ page }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-datetime-picker-trigger");
    await trigger.scrollIntoViewIfNeeded();
    const before = await trigger.innerText();

    await trigger.click();
    await expect(page.getByTestId("studio-datetime-picker-tab-date")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-next-time")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-set")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "mobile-datetime-date-390.png") });

    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
      "data-minute-step",
      "1",
    );
    await expect(page.getByTestId("studio-datetime-picker-set")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-next-time")).toHaveCount(0);
    await expect(page.getByTestId("studio-datetime-picker-back-date")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "mobile-datetime-time-390.png") });

    await page
      .getByTestId("studio-datetime-picker-wheel-minute")
      .locator(".exits-time-wheel__scroller")
      .focus();
    await page.keyboard.press("ArrowDown");
    await page.getByTestId("studio-datetime-picker-cancel").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveCount(0);
    expect(await trigger.innerText()).toBe(before);

    await trigger.click();
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await page
      .getByTestId("studio-datetime-picker-wheel-meridiem")
      .getByRole("option", { name: "PM" })
      .click();
    await page.getByTestId("studio-datetime-picker-set").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveCount(0);
    expect(await trigger.innerText()).toMatch(/PM/i);
  });

  test("768 tablet + 1280 desktop datetime / wheel", async ({ page }) => {
    await openComponents(page, 768);
    await page.getByTestId("studio-time-picker-trigger").click();
    await expect(page.locator(".exits-date-field__sheet")).toHaveCount(0);
    await expect(page.getByTestId("studio-time-picker-wheel")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "desktop-time-picker-768.png") });
    await page.keyboard.press("Escape");

    await openComponents(page, 1280);
    await page.getByTestId("studio-time-picker-trigger").click();
    await expect(page.getByTestId("studio-time-picker-wheel")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "desktop-time-picker-1280.png") });
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-datetime-picker-trigger").click();
    await expect(page.getByTestId("studio-datetime-picker-date-pane")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-time-pane")).toBeVisible();
    await expect(page.getByTestId("studio-datetime-picker-tab-date")).toHaveCount(0);
    await expect(page.getByTestId("studio-datetime-picker-set")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "desktop-datetime-1280.png") });
    await page.keyboard.press("Escape");
  });

  test("24H mode + dark wheel + step overrides", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await page.getByTestId("studio-time-picker-trigger").click();
    await expect(page.getByTestId("studio-time-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "false",
    );
    await expect(page.getByTestId("studio-time-picker-wheel-meridiem")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "mobile-time-24h-390.png") });
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-time-picker-step-5-trigger").click();
    await expect(page.getByTestId("studio-time-picker-step-5-wheel")).toHaveAttribute(
      "data-minute-step",
      "5",
    );
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-time-picker-step-trigger").click();
    await expect(page.getByTestId("studio-time-picker-step-wheel")).toHaveAttribute(
      "data-minute-step",
      "15",
    );
    await page.keyboard.press("Escape");

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.getByTestId("studio-time-picker-trigger").click();
    await page.screenshot({ path: path.join(shotDir, "mobile-time-wheel-390-dark.png") });
    await page.keyboard.press("Escape");
  });

  test("no Pick button remains on time fields", async ({ page }) => {
    await openComponents(page, 1280);
    await expect(page.getByTestId("studio-time-picker-trigger")).toBeVisible();
    await expect(page.getByRole("button", { name: "Pick", exact: true })).toHaveCount(0);
  });
});

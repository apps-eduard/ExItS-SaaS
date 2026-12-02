import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-time-wheel-v51",
);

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

async function openTime(page: Page) {
  await page.getByTestId("studio-time-picker-trigger").click();
  await expect(page.getByTestId("studio-time-picker-wheel")).toBeVisible();
}

test.describe("Time Picker V5.1 — flush sheet + Now", () => {
  test.use({ baseURL: BASE });

  test("320 mobile 12H sheet — no nested card + Now centered", async ({ page }) => {
    await openComponents(page, 320);
    await openTime(page);
    await expect(page.locator(".exits-time-field__sheet--floating")).toBeVisible();
    await expect(page.locator('[data-slot="sheet-content"][data-appearance="floating"]')).toBeVisible();
    await expect(page.locator(".exits-time-field__panel--flush")).toBeVisible();
    await expect(page.getByTestId("studio-time-picker-now")).toBeVisible();
    await expect(page.getByTestId("studio-time-picker-footer-clear")).toBeVisible();
    await expect(page.getByTestId("studio-time-picker-set")).toBeVisible();
    await expect(page.getByTestId("studio-time-picker-preview")).toBeVisible();
    await expect(page.getByTestId("studio-time-picker-preview-value")).toHaveText("Select a time");
    await expect(page.locator(".exits-time-wheel__selection").first()).toBeVisible();
    await expect(page.locator(".exits-time-wheel__colon").first()).toBeVisible();

    const panelBg = await page
      .locator(".exits-time-field__panel--sheet")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    // Transparent flush panel (alpha 0 or fully transparent keyword)
    expect(
      panelBg === "rgba(0, 0, 0, 0)" ||
        panelBg === "transparent" ||
        panelBg.includes("0)") ||
        panelBg === "rgba(0, 0, 0, 0)",
    ).toBeTruthy();

    await page.screenshot({ path: path.join(shotDir, "320-12h-sheet.png") });
    await page.keyboard.press("Escape");
  });

  test("390 12H / 24H / dark sheets", async ({ page }) => {
    await openComponents(page, 390);
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "390-12h-sheet.png") });

    const footer = page.getByTestId("studio-time-picker-footer");
    const clear = page.getByTestId("studio-time-picker-footer-clear");
    const now = page.getByTestId("studio-time-picker-now");
    const set = page.getByTestId("studio-time-picker-set");
    const fBox = await footer.boundingBox();
    const cBox = await clear.boundingBox();
    const nBox = await now.boundingBox();
    const sBox = await set.boundingBox();
    expect(fBox && cBox && nBox && sBox).toBeTruthy();
    expect(cBox!.x).toBeLessThan(nBox!.x);
    expect(nBox!.x).toBeLessThan(sBox!.x);
    // Equal-width 3-col footer — Now sits in the middle third
    const third = fBox!.width / 3;
    const nowMid = nBox!.x + nBox!.width / 2;
    const midThirdCenter = fBox!.x + third + third / 2;
    expect(Math.abs(midThirdCenter - nowMid)).toBeLessThan(third * 0.55);

    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "390-24h-sheet.png") });
    await page.keyboard.press("Escape");

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await openTime(page);
    await page.screenshot({ path: path.join(shotDir, "390-12h-dark.png") });
    await page.keyboard.press("Escape");
  });

  test("trigger X clears committed time without opening", async ({ page }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-time-picker-trigger");
    await expect(trigger).not.toContainText("h:mm");
    await page.getByTestId("studio-time-picker-clear").click();
    await expect(trigger).toContainText(/h:mm/i);
    await expect(page.getByTestId("studio-time-picker-wheel")).toHaveCount(0);
    await expect(page.getByTestId("studio-datetime-picker-clear")).toBeVisible();
    await page.getByTestId("studio-datetime-picker-clear").click();
    await expect(page.getByTestId("studio-datetime-picker-trigger")).toContainText(
      /select date/i,
    );
  });

  test("Now updates draft only; dismiss discards; Set commits", async ({ page }) => {
    await openComponents(page, 390);
    const before = await page.getByTestId("studio-time-picker-trigger").innerText();
    await openTime(page);
    await page.getByTestId("studio-time-picker-now").click();
    const preview = page.getByTestId("studio-time-picker-preview-value");
    await expect(preview).not.toHaveText("");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("studio-time-picker-wheel")).toHaveCount(0);
    await expect(page.getByTestId("studio-time-picker-trigger")).toContainText(
      before.trim().split("\n").pop()!.trim().slice(0, 1),
    );

    await openTime(page);
    await page.getByTestId("studio-time-picker-now").click();
    const draftText = await preview.innerText();
    await page.getByTestId("studio-time-picker-set").click();
    await expect(page.getByTestId("studio-time-picker-trigger")).toContainText(
      draftText.replace(/\s+/g, " ").trim().slice(0, 1),
    );
  });

  test("768 + 1280 popover retain border; Now present", async ({ page }) => {
    await openComponents(page, 768);
    await openTime(page);
    await expect(page.locator(".exits-date-field__sheet")).toHaveCount(0);
    await expect(page.getByTestId("studio-time-picker-now")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "768-popover.png") });
    await page.keyboard.press("Escape");

    await openComponents(page, 1280);
    await openTime(page);
    await expect(page.getByTestId("studio-time-picker-now")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "1280-popover.png") });
    await page.keyboard.press("Escape");
  });

  test("DateTime Now updates draft date+time", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("studio-datetime-picker").scrollIntoViewIfNeeded();
    await page.getByTestId("studio-datetime-picker-trigger").click();
    await page.getByTestId("studio-datetime-picker-now").click();
    await expect(
      page.getByTestId("studio-datetime-picker-selected-header"),
    ).toHaveAttribute("data-empty", "false");
    await expect(page.getByTestId("studio-datetime-picker-tab-date")).toHaveAttribute(
      "data-state",
      "active",
    );
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "390-datetime-now.png") });
    await page.keyboard.press("Escape");
  });
});

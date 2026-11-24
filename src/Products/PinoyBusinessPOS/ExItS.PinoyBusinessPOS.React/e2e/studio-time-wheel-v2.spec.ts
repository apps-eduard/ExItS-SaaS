/**
 * Compatibility suite — Time Wheel V3 geometry (rail highlight, 1-minute default).
 * Prefer studio-time-wheel-v3.spec.ts for new coverage.
 */
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-time-wheel-v2",
);

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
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
}

test.describe("Time Wheel V2 compat (V3 chrome)", () => {
  test.use({ baseURL: BASE });

  test("390: scroll snap + AM/PM two options + capsules", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("studio-time-picker-trigger").click();
    const wheel = page.getByTestId("studio-time-picker-wheel");
    await expect(wheel).toBeVisible();
    await expect(wheel).toHaveAttribute("data-minute-step", "1");

    const meridiem = page.getByTestId("studio-time-picker-wheel-meridiem");
    await expect(meridiem.getByRole("option")).toHaveCount(2);

    const capsule = page
      .getByTestId("studio-time-picker-wheel-hour")
      .locator(".exits-time-wheel__capsule");
    const col = page.getByTestId("studio-time-picker-wheel-hour");
    const box = await capsule.boundingBox();
    const colBox = await col.boundingBox();
    expect(box && colBox).toBeTruthy();
    const centerY = colBox!.y + colBox!.height / 2;
    const highlightCenter = box!.y + box!.height / 2;
    expect(Math.abs(centerY - highlightCenter)).toBeLessThan(4);

    await meridiem.getByRole("option", { name: "PM" }).click();
    await expect(meridiem.getByRole("option", { name: "PM" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.screenshot({ path: path.join(shotDir, "mobile-time-wheel-390.png") });
    await page.getByTestId("studio-time-picker-set").click();
  });

  test("no Pick button remains on time fields", async ({ page }) => {
    await openComponents(page, 1280);
    await expect(page.getByTestId("studio-time-picker-trigger")).toBeVisible();
    await expect(page.getByRole("button", { name: "Pick", exact: true })).toHaveCount(0);
  });
});

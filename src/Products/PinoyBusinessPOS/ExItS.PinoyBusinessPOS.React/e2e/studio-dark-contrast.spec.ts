import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-dark-contrast",
);

async function setStudioDark(page: Page) {
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  await page.getByTestId("ui-standards-appearance-trigger").click();
  await page.getByRole("radio", { name: "Dark" }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-exs-theme", "dark");
}

async function openTables(page: Page, width: number) {
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Tables" })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Tables" })
      .click();
  }
  await expect(page.getByTestId("studio-main-enterprise-table")).toBeVisible({
    timeout: 10_000,
  });
}

test.describe("Design Studio dark contrast", () => {
  test.use({ baseURL: BASE });

  test("dark navbar outline controls are not light washes", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await setStudioDark(page);

    const outline = page.getByTestId("ui-standards-appearance-trigger");
    await expect(outline).toBeVisible();
    const bg = await outline.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Must not be legacy light --exits-bg (#f4f5f7 → rgb(244,245,247))
    expect(bg).not.toBe("rgb(244, 245, 247)");
    expect(bg).not.toBe("rgb(255, 255, 255)");

    await page.screenshot({
      path: path.join(shotDir, "dark-navbar-1280.png"),
      fullPage: false,
    });
  });

  test("dark table hover and selected stay dark-tinted", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await setStudioDark(page);
    await openTables(page, 1280);

    const table = page.getByTestId("studio-main-enterprise-table");
    await expect(table).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "dark-table-normal-1280.png") });

    const row = table.locator("tbody tr").nth(1);
    const cell = row.locator("td").nth(1);
    await row.hover();
    // Enterprise table paints hover/selected on td (not tr)
    const hoverBg = await cell.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(hoverBg).not.toBe("rgb(244, 245, 247)");
    expect(hoverBg).not.toBe("rgba(0, 0, 0, 0)");
    await page.screenshot({ path: path.join(shotDir, "dark-table-hover-1280.png") });

    await row.getByRole("checkbox").check();
    await expect(row).toHaveAttribute("data-selected", "true");
    const selectedBg = await cell.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(selectedBg).not.toBe(hoverBg);
    expect(selectedBg).not.toBe("rgb(244, 245, 247)");
    await page.screenshot({ path: path.join(shotDir, "dark-table-selected-1280.png") });

    await page.screenshot({ path: path.join(shotDir, "dark-table-pagination-1280.png") });
  });

  test("light mode navbar remains light after dark preview", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await setStudioDark(page);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Light" }).click({ force: true });
    await page.keyboard.press("Escape");
    await expect(page.locator(".exits-design-studio")).toHaveAttribute("data-exs-theme", "light");

    const outline = page.getByTestId("ui-standards-appearance-trigger");
    const bg = await outline.evaluate((el) => getComputedStyle(el).backgroundColor);
    // Light control surface should stay bright (not dark slate)
    const rgb = bg.match(/\d+/g)?.map(Number) ?? [0, 0, 0];
    const luminance = (0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!) / 255;
    expect(luminance).toBeGreaterThan(0.55);

    await page.screenshot({ path: path.join(shotDir, "light-navbar-regression-1280.png") });
  });

  test("dark mobile 390 navbar and table", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await setStudioDark(page);
    await page.screenshot({ path: path.join(shotDir, "dark-navbar-390.png") });
    await openTables(page, 390);
    await page.screenshot({ path: path.join(shotDir, "dark-table-390.png") });
  });
});

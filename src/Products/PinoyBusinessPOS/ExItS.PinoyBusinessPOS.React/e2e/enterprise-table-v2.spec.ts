import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "enterprise-table-v2",
);

async function openEnterprise(page: Page, width: number) {
  await page.setViewportSize({ width, height: width >= 1024 ? 800 : 844 });
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Enterprise Table" })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Enterprise Table" })
      .click();
  }
  await expect(page.getByRole("heading", { name: "Enterprise Table" })).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Enterprise Table V2", () => {
  test.use({ baseURL: BASE });

  test("shared footer first/last and column controls", async ({ page }) => {
    await openEnterprise(page, 1280);
    await expect(page.getByTestId("ent-client-table-footer")).toBeVisible();
    await expect(page.getByRole("button", { name: "First page" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Last page" })).toBeVisible();
    await page.getByRole("button", { name: "Columns" }).click();
    await expect(page.getByText("Visibility", { exact: true })).toBeVisible();
    await expect(page.getByText("Order", { exact: true })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: /Reset column layout/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: path.join(shotDir, "desktop-light.png") });
  });

  test("typography tab shows Inter money samples", async ({ page }) => {
    await openEnterprise(page, 1280);
    await page.getByRole("tab", { name: "Typography" }).click();
    await expect(page.getByTestId("ent-typography-demo")).toBeVisible();
    await expect(page.getByText("Page title")).toBeVisible();
    await expect(page.locator('[data-slot="money-display"]').first()).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "typography-light.png") });
  });

  test("dark + mobile screenshots", async ({ page }) => {
    await openEnterprise(page, 1280);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: path.join(shotDir, "desktop-dark.png") });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(shotDir, "mobile-dark.png") });
  });

  test("virtual DOM row bound still holds", async ({ page }) => {
    await openEnterprise(page, 1280);
    await page.getByRole("tab", { name: "Virtual 10k" }).click();
    const body = page.getByTestId("ent-virtual-table-body");
    await expect(body).toBeVisible({ timeout: 15_000 });
    const domRows = Number(await body.getAttribute("data-dom-rows"));
    expect(domRows).toBeGreaterThan(5);
    expect(domRows).toBeLessThan(80);
  });
});

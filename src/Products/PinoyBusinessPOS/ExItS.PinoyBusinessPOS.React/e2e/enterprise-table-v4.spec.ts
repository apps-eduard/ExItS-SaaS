import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "enterprise-table-v4",
);

async function openTables(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Tables", exact: true })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Tables", exact: true })
      .click();
  }
  await expect(page.getByTestId("studio-main-enterprise-table")).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Enterprise Table V4 — width + output", () => {
  test.use({ baseURL: BASE });

  test("desktop table fills container; print/export present", async ({ page }) => {
    await openTables(page, 1280);
    const table = page.getByTestId("studio-main-enterprise-table");
    const scroll = page.getByTestId("studio-main-enterprise-table-scroll");
    const grid = scroll.locator("table.exits-ent-table__grid");

    const scrollBox = await scroll.boundingBox();
    const gridBox = await grid.boundingBox();
    expect(scrollBox && gridBox).toBeTruthy();
    // Grid should span nearly the full scrollport (fills unused right gap)
    expect((gridBox?.width ?? 0) / (scrollBox?.width ?? 1)).toBeGreaterThan(0.92);

    await expect(page.getByTestId("studio-main-enterprise-table-output-print")).toBeVisible();
    await expect(page.getByTestId("studio-main-enterprise-table-output-export")).toBeVisible();
    await expect(page.getByTestId("studio-main-enterprise-table-footer")).toBeVisible();

    await page.screenshot({ path: path.join(shotDir, "desktop-toolbar-light.png") });
    await expect(table).toBeVisible();
  });

  test("export menu scopes and formats", async ({ page }) => {
    await openTables(page, 1280);
    await page.getByTestId("studio-main-enterprise-table-output-export").click();
    await expect(page.getByRole("menuitem", { name: /CSV/i })).toBeVisible();
    await expect(page.getByText("Excel (.xlsx)")).toBeVisible();
    await expect(page.getByText("PDF (.pdf)")).toBeVisible();
    await page.getByRole("menuitem", { name: /CSV/i }).hover();
    await expect(page.getByRole("menuitem", { name: "Current page" }).first()).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Selected rows" }).first()).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "All filtered results" }).first()).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "export-menu-light.png") });
  });

  test("print menu scopes + dark screenshot", async ({ page }) => {
    await openTables(page, 1280);
    await page.getByTestId("studio-main-enterprise-table-output-print").click();
    await expect(page.getByRole("menuitem", { name: "Current page" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: path.join(shotDir, "desktop-toolbar-dark.png") });
  });

  test("footer V3 still present after V4", async ({ page }) => {
    await openTables(page, 1280);
    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    await expect(footer.getByText(/Showing 1–10 of 120/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Page 1", exact: true }).first()).toBeVisible();
  });
});

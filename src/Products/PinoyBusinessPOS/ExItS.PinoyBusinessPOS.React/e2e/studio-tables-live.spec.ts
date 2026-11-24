import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-tables-live",
);

async function openTables(page: Page, width: number) {
  await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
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
  await expect(page.getByRole("heading", { name: "Tables", exact: true })).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Design Studio main Tables = EnterpriseDataTable", () => {
  test.use({ baseURL: BASE });

  test("desktop Footer V3 + primary active page", async ({ page }) => {
    await openTables(page, 1280);
    const table = page.getByTestId("studio-main-enterprise-table");
    await expect(table).toBeVisible();
    await expect(page.getByTestId("studio-responsive-table")).toHaveAttribute(
      "data-shared-table",
      "enterprise-data-table",
    );

    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByText(/Showing 1–10 of 120/)).toBeVisible();
    await expect(footer.getByText("Rows per page")).toBeVisible();
    await expect(page.getByRole("button", { name: "First page" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Last page" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Page 1", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await page.getByRole("button", { name: "Page 2", exact: true }).click();
    await expect(page.getByRole("button", { name: "Page 2", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(footer.getByText(/Showing 11–20 of 120/)).toBeVisible();

    await page.screenshot({ path: path.join(shotDir, "desktop-footer-v3-light.png") });
  });

  test("column controls + selection + search still work", async ({ page }) => {
    await openTables(page, 1280);
    await page.getByRole("button", { name: "Columns" }).click();
    await expect(page.getByText("Visibility", { exact: true })).toBeVisible();
    await page.keyboard.press("Escape");

    const table = page.getByTestId("studio-main-enterprise-table");
    await table.locator("tbody tr").first().getByRole("checkbox").check();
    await expect(page.getByTestId("studio-main-enterprise-table-footer").getByText(/1 selected/)).toBeVisible();

    await page.getByLabel("Search table").fill("DEV-");
    await expect(page.getByTestId("studio-main-enterprise-table-footer")).toBeVisible();
  });

  test("mobile footer compact + dark", async ({ page }) => {
    await openTables(page, 1280);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: path.join(shotDir, "desktop-footer-v3-dark.png") });

    await page.setViewportSize({ width: 390, height: 844 });
    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    await expect(footer).toBeVisible();
    await expect(footer.locator(".exits-ent-table__page-nav-compact")).toBeVisible();
    await expect(footer.getByRole("button", { name: "Previous page" })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Next page" })).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "mobile-footer-v3-dark.png") });
  });
});

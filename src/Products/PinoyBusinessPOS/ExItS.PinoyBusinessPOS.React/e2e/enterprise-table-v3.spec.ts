import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "enterprise-table-v3",
);

async function openEnterprise(page: Page, width: number) {
  await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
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

test.describe("Enterprise Table Footer V3", () => {
  test.use({ baseURL: BASE });

  test("desktop numbered pagination + primary active page", async ({ page }) => {
    await openEnterprise(page, 1280);
    await page.getByRole("tab", { name: "Footer V3" }).click();
    const footer = page.getByTestId("ent-footer-v3-table-footer");
    await expect(footer).toBeVisible();
    await expect(footer.getByText(/Showing 1–10 of 250/)).toBeVisible();
    await expect(footer.getByText("Rows per page")).toBeVisible();
    await expect(page.getByRole("button", { name: "First page" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Last page" })).toBeVisible();
    const page1 = page.getByRole("button", { name: "Page 1", exact: true });
    await expect(page1).toHaveAttribute("aria-current", "page");
    await page.getByRole("button", { name: "Page 2", exact: true }).click();
    await expect(page.getByRole("button", { name: "Page 2", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(footer.getByText(/Showing 11–20 of 250/)).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "desktop-footer-light.png"),
      fullPage: false,
    });
  });

  test("unknown total hides last and numbered pages", async ({ page }) => {
    await openEnterprise(page, 1280);
    await page.getByRole("tab", { name: "Footer V3" }).click();
    const footer = page.getByTestId("ent-unknown-total-table-footer");
    await expect(footer).toBeVisible({ timeout: 15_000 });
    await expect(footer).toHaveAttribute("data-total-known", "false");
    await expect(footer.getByRole("button", { name: "Last page" })).toHaveCount(0);
    await expect(footer.getByRole("button", { name: "First page" })).toHaveCount(0);
    await expect(footer.getByRole("button", { name: "Next page" })).toBeVisible();
    await expect(footer.getByText(/Showing \d+–\d+$/)).toBeVisible();
  });

  test("mobile compact footer + dark screenshot", async ({ page }) => {
    await openEnterprise(page, 1280);
    await page.getByRole("tab", { name: "Footer V3" }).click();
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: path.join(shotDir, "desktop-footer-dark.png") });

    await page.setViewportSize({ width: 390, height: 844 });
    const footer = page.getByTestId("ent-footer-v3-table-footer");
    await expect(footer).toBeVisible();
    await expect(footer.locator(".exits-ent-table__page-nav-compact")).toBeVisible();
    await expect(footer.getByRole("button", { name: "Previous page" })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Next page" })).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "mobile-footer-dark.png") });
  });

  test("client footer still shares First/Last after V3", async ({ page }) => {
    await openEnterprise(page, 1280);
    await expect(page.getByTestId("ent-client-table-footer")).toBeVisible();
    await expect(page.getByRole("button", { name: "Page 1", exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "First page" }).first()).toBeVisible();
  });
});

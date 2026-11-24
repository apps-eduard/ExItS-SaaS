import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "enterprise-footer-responsive",
);

async function openMainTables(page: Page, width: number) {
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
  await expect(page.getByTestId("studio-main-enterprise-table")).toBeVisible({
    timeout: 15_000,
  });
}

async function constrainTable(page: Page, widthPx: number) {
  const table = page.getByTestId("studio-main-enterprise-table");
  await table.evaluate((el, w) => {
    el.style.width = `${w}px`;
    el.style.maxWidth = `${w}px`;
  }, widthPx);
}

test.describe("Enterprise Table Footer responsive", () => {
  test.use({ baseURL: BASE });

  test("wide mode: numbered pagination stays on one line (Last does not drop)", async ({
    page,
  }) => {
    await openMainTables(page, 1280);
    const table = page.getByTestId("studio-main-enterprise-table");
    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    const wide = footer.locator(".exits-ent-table__page-nav-wide");
    const compact = footer.locator(".exits-ent-table__page-nav-compact");

    await expect(wide).toBeVisible();
    await expect(compact).toBeHidden();

    const page1 = wide.getByRole("button", { name: "Page 1", exact: true });
    const last = wide.getByRole("button", { name: "Last page" });
    await expect(page1).toBeVisible();
    await expect(last).toBeVisible();

    const p1 = await page1.boundingBox();
    const lastBox = await last.boundingBox();
    expect(p1).toBeTruthy();
    expect(lastBox).toBeTruthy();
    // Same vertical band — regression for last-page wrapping to a second line
    expect(Math.abs((lastBox?.y ?? 0) - (p1?.y ?? 0))).toBeLessThan(3);

    const wrap = await wide.evaluate((el) => getComputedStyle(el).flexWrap);
    expect(wrap).toBe("nowrap");

    await page.screenshot({ path: path.join(shotDir, "wide-desktop-light.png") });
    await expect(table).toBeVisible();
  });

  test("medium container: compact nav, no numbered pages", async ({ page }) => {
    await openMainTables(page, 1280);
    await constrainTable(page, 680);

    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    const wide = footer.locator(".exits-ent-table__page-nav-wide");
    const compact = footer.locator(".exits-ent-table__page-nav-compact");

    await expect(compact).toBeVisible();
    await expect(wide).toBeHidden();
    await expect(wide.getByRole("button", { name: "Page 1", exact: true })).toHaveCount(0);
    await expect(compact.getByRole("button", { name: "Previous page" })).toBeVisible();
    await expect(compact.getByRole("button", { name: "Next page" })).toBeVisible();
    await expect(compact.getByText(/\d+\s*\/\s*\d+/)).toBeVisible();

    await page.screenshot({ path: path.join(shotDir, "medium-680-light.png") });
  });

  test("narrow container + mobile viewport: two-row compact footer", async ({ page }) => {
    await openMainTables(page, 390);
    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    await expect(footer.locator(".exits-ent-table__page-nav-compact")).toBeVisible();
    await expect(footer.locator(".exits-ent-table__page-nav-wide")).toBeHidden();
    await expect(footer.getByText(/Showing/)).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "narrow-390-light.png") });
  });

  test("dark wide + constrained screenshots", async ({ page }) => {
    await openMainTables(page, 1280);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");

    await page.screenshot({ path: path.join(shotDir, "wide-desktop-dark.png") });
    await constrainTable(page, 680);
    await page.screenshot({ path: path.join(shotDir, "medium-680-dark.png") });
  });
});

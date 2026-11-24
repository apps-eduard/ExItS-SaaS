import { expect, test, type Page } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";

async function openEnterpriseTable(page: Page, width: number) {
  await page.setViewportSize({ width, height: width >= 1024 ? 800 : 844 });
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  const navButton =
    width >= 1024
      ? page.getByRole("navigation", { name: "Studio sections" }).getByRole("button", {
          name: "Enterprise Table",
        })
      : page
          .getByRole("navigation", { name: "Studio drawer navigation" })
          .getByRole("button", { name: "Enterprise Table" });

  if (width < 1024) {
    await page.getByRole("button", { name: "Open studio menu" }).click();
  }
  await expect(navButton).toBeVisible({ timeout: 15_000 });
  await navButton.click();
  await expect(page.getByRole("heading", { name: "Enterprise Table" })).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Enterprise Table Design Studio", () => {
  test.use({ baseURL: BASE });

  test("desktop: client table sorts, selects, and manages columns", async ({ page }) => {
    await openEnterpriseTable(page, 1280);
    await expect(page.getByTestId("studio-enterprise-table-section")).toBeVisible();
    await expect(page.getByTestId("ent-client-table")).toBeVisible();

    const body = page.getByTestId("ent-client-table-body");
    await expect(body).toBeVisible();
    const initialDomRows = await body.getAttribute("data-dom-rows");
    expect(Number(initialDomRows)).toBeGreaterThan(0);
    expect(Number(initialDomRows)).toBeLessThanOrEqual(10);

    await page.getByRole("button", { name: /Name/i }).click();
    await page.getByRole("checkbox", { name: /Select row/i }).first().check();
    await expect(page.getByText(/selected/i)).toBeVisible();

    await page.getByRole("button", { name: "Columns" }).click();
    await expect(page.getByRole("menuitemcheckbox", { name: "SKU" })).toBeVisible();
    await page.keyboard.press("Escape");
  });

  test("desktop: virtual 10k keeps DOM row count bounded", async ({ page }) => {
    await openEnterpriseTable(page, 1280);
    await page.getByRole("tab", { name: "Virtual 10k" }).click();
    await expect(page.getByTestId("ent-virtual-table")).toBeVisible({ timeout: 15_000 });
    const body = page.getByTestId("ent-virtual-table-body");
    await expect(body).toBeVisible();
    const domRows = Number(await body.getAttribute("data-dom-rows"));
    expect(domRows).toBeGreaterThan(5);
    expect(domRows).toBeLessThan(80);

    const scroll = page.getByTestId("ent-virtual-table-scroll");
    await scroll.evaluate((el) => {
      el.scrollTop = 1200;
    });
    await page.waitForTimeout(200);
    const after = Number(await body.getAttribute("data-dom-rows"));
    expect(after).toBeLessThan(80);
  });

  test("desktop: 100k server sim pages without loading all rows", async ({ page }) => {
    await openEnterpriseTable(page, 1280);
    await page.getByRole("tab", { name: "100k server sim" }).click();
    await expect(page.getByTestId("ent-large-server-table")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText(/of 100000/)).toBeVisible({ timeout: 10_000 });
    const body = page.getByTestId("ent-large-server-table-body");
    const domRows = Number(await body.getAttribute("data-dom-rows"));
    expect(domRows).toBeLessThanOrEqual(60);
  });

  test("mobile: client uses list presentation", async ({ page }) => {
    await openEnterpriseTable(page, 390);
    await expect(page.getByTestId("ent-client-mobile")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("ent-client-table-body")).toHaveCount(0);
  });

  test("light/dark: enterprise section remains readable", async ({ page }) => {
    await openEnterpriseTable(page, 1280);
    for (const theme of ["light", "dark"] as const) {
      await page.evaluate((value) => {
        document.documentElement.setAttribute("data-theme", value);
      }, theme);
      await expect(page.getByTestId("ent-client-table")).toBeVisible();
    }
  });

  test("keyboard: search field is focusable", async ({ page }) => {
    await openEnterpriseTable(page, 1280);
    const search = page.getByRole("textbox", { name: "Search table" });
    await search.focus();
    await expect(search).toBeFocused();
    await search.fill("DEV Item 2");
    await expect(page.getByText(/of /)).toBeVisible();
  });
});

import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-pickers",
);

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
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

test.describe("Design Studio pickers + timeline + popover", () => {
  test.use({ baseURL: BASE });

  test("1280: date / range / time / popover / breadcrumb / timeline", async ({
    page,
  }) => {
    await openComponents(page, 1280);
    await page.getByTestId("studio-pickers-section").scrollIntoViewIfNeeded();

    await page.getByTestId("studio-date-picker-trigger").click();
    await expect(page.getByTestId("studio-date-picker-calendar")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-date-range-picker-trigger").click();
    await expect(page.getByRole("button", { name: "This month" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-time-picker-trigger").click();
    await expect(page.getByTestId("studio-time-picker-wheel")).toBeVisible();
    await expect(
      page.getByTestId("studio-time-picker-wheel-hour").getByRole("listbox", { name: "Hour" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-popover-trigger").click();
    await expect(page.getByTestId("studio-popover-content")).toBeVisible();
    await page.keyboard.press("Escape");

    await expect(page.getByTestId("studio-breadcrumb-short")).toBeVisible();
    await expect(page.getByTestId("studio-breadcrumb-deep-overflow")).toBeVisible();
    await expect(page.getByTestId("studio-timeline")).toBeVisible();

    await page.screenshot({
      path: path.join(shotDir, "pickers-light-1280.png"),
      fullPage: false,
    });
  });

  test("390 + dark: mobile sheet path + screenshots", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");

    await page.getByTestId("studio-pickers-section").scrollIntoViewIfNeeded();
    await page.getByTestId("studio-date-picker-trigger").click();
    await expect(page.getByTestId("studio-date-picker-selected-header")).toBeVisible();
    await expect(page.getByTestId("studio-date-picker-footer")).toBeVisible();
    await expect(page.locator(".exits-date-field__handle").first()).toBeVisible();
    await page.keyboard.press("Escape");

    await page.screenshot({
      path: path.join(shotDir, "pickers-dark-390.png"),
    });
  });

  test("768: components section still mounts shared pickers", async ({ page }) => {
    await openComponents(page, 768);
    await expect(page.getByTestId("studio-timeline")).toBeVisible();
  });
});

test.describe("Compact pagination window on Tables", () => {
  test.use({ baseURL: BASE });

  test("numbered window stays compact on page 1", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Tables", exact: true })
      .click();
    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    await expect(footer.getByRole("button", { name: "Page 1", exact: true })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Page 2", exact: true })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Page 3", exact: true })).toBeVisible();
    // 120 rows / 10 = 12 pages → last is Page 12; middle pages omitted
    await expect(footer.getByRole("button", { name: "Page 12", exact: true })).toBeVisible();
    await expect(footer.getByRole("button", { name: "Page 6", exact: true })).toHaveCount(0);
  });
});

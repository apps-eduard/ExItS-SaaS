import { expect, test } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";

test.describe("Design Studio ExItS 2030 new primitives", () => {
  test.use({ baseURL: BASE });

  test("controls mount radio, progress, accordion, segmented", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn?section=components&component=controls", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-radio-group")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("studio-progress")).toBeVisible();
    await expect(page.getByTestId("studio-accordion")).toBeVisible();
    await page.getByRole("button", { name: "Lending policy" }).click();
    await expect(page.getByText("Shared Accordion")).toBeVisible();
  });

  test("inputs mount search and textarea", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn?section=components&component=inputs", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-search-textarea")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("searchbox", { name: "Search" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Notes" })).toBeVisible();
    await expect(page.getByTestId("exits-multi-select")).toHaveCount(0);
    await expect(page.getByTestId("exits-combobox")).toHaveCount(0);
  });

  test("selects mount select, searchable select, multi-select, combobox", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn?section=components&component=selects", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-select-page")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("studio-select-live")).toBeVisible();
    await expect(page.getByTestId("studio-select-related")).toBeVisible();
    await expect(page.getByTestId("exits-select-field")).toBeVisible();
    await expect(page.getByTestId("exits-multi-select")).toBeVisible();
    await expect(page.getByTestId("exits-combobox")).toBeVisible();

    await page.getByTestId("exits-multi-select").click();
    await expect(page.getByTestId("exits-multi-select-search")).toBeVisible();
    await expect(page.getByTestId("exits-multi-select-search-input")).toHaveAttribute(
      "data-focus-motion",
      "none",
    );
  });

  test("overlays mount alert + confirm dialog", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn?section=components&component=overlays", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-alert-dialog-trigger")).toBeVisible({
      timeout: 20_000,
    });
    await page.getByTestId("studio-alert-dialog-trigger").click();
    await expect(page.getByTestId("studio-alert-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByTestId("studio-confirm-dialog-trigger-danger").click();
    await expect(page.getByTestId("studio-confirm-dialog-live")).toBeVisible();
  });

  test("cards mount KPI samples", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/shadcn?section=components&component=cards", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-kpi-cards")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("exits-kpi-card").first()).toBeVisible();
  });
});

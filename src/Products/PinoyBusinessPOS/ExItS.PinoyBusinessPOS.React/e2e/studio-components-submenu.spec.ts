import { expect, test } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";

test.describe("Design Studio Components submenu", () => {
  test.use({ baseURL: BASE });

  test("unified sidenav — no motion duplicates; Button filter works", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=components");

    await expect(page.getByTestId("studio-components-section")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByTestId("studio-nav-components-submenu")).toBeVisible();

    await expect(page.getByTestId("studio-nav-component-buttons")).toBeVisible();
    await expect(page.getByTestId("studio-nav-component-inputs")).toBeVisible();
    await expect(page.getByTestId("studio-nav-component-selects")).toBeVisible();
    await expect(page.getByTestId("studio-nav-component-cards")).toBeVisible();
    await expect(
      page.getByTestId("studio-nav-component-button-animations"),
    ).toHaveCount(0);
    await expect(
      page.getByTestId("studio-nav-component-input-focus-animations"),
    ).toHaveCount(0);
    await expect(
      page.getByTestId("studio-nav-component-card-animations"),
    ).toHaveCount(0);

    await page.getByTestId("studio-nav-component-buttons").click();
    await expect(page).toHaveURL(/component=buttons/);
    await expect(page.getByTestId("studio-component-buttons")).toBeVisible();
    await expect(page.getByTestId("studio-button-page")).toBeVisible();
    await expect(page.getByTestId("studio-component-inputs")).toHaveCount(0);

    await page.getByTestId("studio-nav-component-inputs").click();
    await expect(page).toHaveURL(/component=inputs/);
    await expect(page.getByTestId("studio-input-page")).toBeVisible();
    await expect(page.getByTestId("studio-component-selects")).toHaveCount(0);

    await page.getByTestId("studio-nav-component-selects").click();
    await expect(page).toHaveURL(/component=selects/);
    await expect(page.getByTestId("studio-select-page")).toBeVisible();
    await expect(page.getByTestId("studio-component-inputs")).toHaveCount(0);

    await page.getByTestId("studio-nav-components").click();
    await expect(page).not.toHaveURL(/component=/);
    await expect(page.getByTestId("studio-component-buttons")).toBeVisible();
    await expect(page.getByTestId("studio-component-inputs")).toBeVisible();
    await expect(page.getByTestId("studio-component-selects")).toBeVisible();
  });

  test("legacy animation URLs redirect to unified pages", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });

    await page.goto(
      "/ui-standards/shadcn?section=components&component=button-animations",
    );
    await expect(page).toHaveURL(/component=buttons/);
    await expect(page).toHaveURL(/panel=motion/);
    await expect(page.getByTestId("studio-button-page")).toBeVisible({
      timeout: 20_000,
    });

    await page.goto(
      "/ui-standards/shadcn?section=components&component=input-focus-animations",
    );
    await expect(page).toHaveURL(/component=inputs/);
    await expect(page).toHaveURL(/panel=motion/);
    await expect(page.getByTestId("studio-input-page")).toBeVisible({
      timeout: 20_000,
    });

    await page.goto(
      "/ui-standards/shadcn?section=components&component=card-animations",
    );
    await expect(page).toHaveURL(/component=cards/);
    await expect(page).toHaveURL(/panel=motion/);
    await expect(page.getByTestId("studio-card-page")).toBeVisible({
      timeout: 20_000,
    });
  });
});

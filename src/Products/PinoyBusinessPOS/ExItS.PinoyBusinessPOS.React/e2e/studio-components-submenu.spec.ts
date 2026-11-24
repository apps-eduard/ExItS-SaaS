import { expect, test } from "@playwright/test";

test.describe("Design Studio Components submenu", () => {
  test("sidenav Button filter shows only the Buttons card", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=components");

    await expect(page.getByTestId("studio-components-section")).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByTestId("studio-nav-components-submenu")).toBeVisible();

    await page.getByTestId("studio-nav-component-buttons").click();
    await expect(page).toHaveURL(/component=buttons/);

    await expect(page.getByTestId("studio-component-buttons")).toBeVisible();
    await expect(page.getByTestId("studio-component-button-animations")).toHaveCount(0);
    await expect(page.getByTestId("studio-component-inputs")).toHaveCount(0);

    await page.getByTestId("studio-nav-component-button-animations").click();
    await expect(page).toHaveURL(/component=button-animations/);
    await expect(page.getByTestId("studio-component-button-animations")).toBeVisible();
    await expect(page.getByTestId("studio-component-buttons")).toHaveCount(0);

    await page.getByTestId("studio-nav-components").click();
    await expect(page).not.toHaveURL(/component=/);
    await expect(page.getByTestId("studio-component-buttons")).toBeVisible();
    await expect(page.getByTestId("studio-component-inputs")).toBeVisible();
  });
});

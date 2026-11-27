import { expect, test } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";

test.describe("Design Studio token inheritance", () => {
  test.use({ baseURL: BASE });

  test("Button Auto shape follows Appearance; Custom stays local", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=components&component=buttons", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-button-page")).toBeVisible({
      timeout: 20_000,
    });

    const live = page.getByTestId("studio-button-animations-live");
    await expect(live).toHaveAttribute("data-exs-shape", "auto");
    await expect(page.getByTestId("studio-button-shape-inherit-resolved")).toBeVisible();

    await page
      .getByTestId("studio-button-shape-inherit")
      .getByRole("button", { name: "Custom" })
      .click();
    await expect(live).toHaveAttribute("data-exs-shape", "pill");
    const customRadius = await live.evaluate((el) => getComputedStyle(el).borderRadius);
    expect(customRadius === "9999px" || Number.parseFloat(customRadius) >= 999).toBeTruthy();

    await page
      .getByTestId("studio-button-shape-inherit")
      .getByRole("button", { name: "Auto" })
      .click();
    await expect(live).toHaveAttribute("data-exs-shape", "auto");
  });

  test("FAB speed dial mounts and expands", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/shadcn?section=components&component=fab", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("studio-fab-page")).toBeVisible({
      timeout: 20_000,
    });
    const live = page.getByTestId("studio-fab-live");
    await live.getByTestId("studio-fab-live-fab").click();
    await expect(live.getByRole("menuitem", { name: "Add person" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(live.getByRole("menuitem", { name: "Add person" })).toHaveCount(0);
  });
});

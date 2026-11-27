import { expect, test } from "@playwright/test";

test.describe("Design Studio Card (unified)", () => {
  test("preserves reduced-motion and flips when off", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(
      "/ui-standards/shadcn?section=components&component=cards&panel=motion",
    );

    const section = page.getByTestId("studio-card-page");
    await expect(section).toBeVisible({ timeout: 20_000 });
    await section.scrollIntoViewIfNeeded();

    for (const preset of [
      "none",
      "lift",
      "press",
      "reveal",
      "flip",
      "expand",
    ] as const) {
      await expect(page.getByTestId(`studio-card-motion-${preset}`)).toBeVisible();
    }

    await expect(page.getByTestId("studio-card-animations-usage")).toContainText(
      "Card",
    );

    const reduced = page.getByTestId("studio-card-animations-reduced");
    if ((await reduced.textContent())?.includes("Off")) {
      await reduced.click();
    }
    await expect(reduced).toContainText("On");

    await page.getByTestId("studio-card-animations-preset").click();
    await page.getByRole("option", { name: "flip", exact: true }).click();
    await expect(reduced).toContainText("On");
    await expect(page.getByTestId("studio-card-animations-live")).toHaveAttribute(
      "data-motion",
      "flip",
    );

    await reduced.click();
    await expect(reduced).toContainText("Off");
    const live = page.getByTestId("studio-card-animations-live");
    await live.click();
    await expect(live).toHaveAttribute("data-flipped", "true");
  });
});

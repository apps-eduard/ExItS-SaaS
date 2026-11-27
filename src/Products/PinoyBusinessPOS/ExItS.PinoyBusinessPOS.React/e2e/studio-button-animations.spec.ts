import { expect, test } from "@playwright/test";

test.describe("Design Studio Button (unified)", () => {
  test("gallery + playground + reduced-motion preserved", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(
      "/ui-standards/shadcn?section=components&component=buttons&panel=motion",
    );

    const section = page.getByTestId("studio-button-page");
    await expect(section).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("studio-button-page-gallery")).toBeVisible();
    await expect(page.getByTestId("studio-button-page-playground")).toBeVisible();

    for (const preset of ["none", "press", "ripple", "flip", "shimmer"] as const) {
      await expect(page.getByTestId(`studio-button-motion-${preset}`)).toBeVisible();
    }

    await expect(page.getByTestId("studio-button-animations-usage")).toContainText(
      "Button",
    );

    const reduced = page.getByTestId("studio-button-animations-reduced");
    if ((await reduced.textContent())?.includes("Off")) {
      await reduced.click();
    }
    await expect(reduced).toContainText("On");

    await page.getByTestId("studio-button-animations-preset").click();
    await page.getByRole("option", { name: "flip", exact: true }).click();
    await expect(reduced).toContainText("On");
    await expect(page.getByTestId("studio-button-animations-live")).toHaveAttribute(
      "data-motion",
      "flip",
    );
    await expect(page.getByTestId("studio-button-animations-usage")).toContainText(
      'motion="flip"',
    );

    await reduced.click();
    await expect(reduced).toContainText("Off");
    const live = page.getByTestId("studio-button-animations-live");
    await live.click();
    await expect(live).toHaveAttribute("data-flipping", "true");
  });
});

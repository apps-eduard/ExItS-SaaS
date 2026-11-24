import { expect, test } from "@playwright/test";

test.describe("Design Studio Button Animations", () => {
  test("renders shared Button presets and flip preview without toast", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/ui-standards/shadcn?section=components");

    const section = page.getByTestId("studio-button-animations");
    await expect(section).toBeVisible({ timeout: 20_000 });
    await section.scrollIntoViewIfNeeded();

    for (const preset of ["none", "press", "ripple", "flip", "shimmer"] as const) {
      const btn = page.getByTestId(`studio-button-motion-${preset}`);
      await expect(btn).toBeVisible();
      await expect(btn).toHaveAttribute("data-motion", preset);
    }

    await expect(page.getByTestId("studio-button-animations-usage")).toContainText(
      "Button",
    );

    // Selecting flip clears Studio reduced-motion so the preview can animate
    await page.getByTestId("studio-button-motion-flip").click();
    await expect(page.getByTestId("studio-button-animations-reduced")).toContainText(
      "Off",
    );

    const live = page.getByTestId("studio-button-animations-live");
    await expect(live).toHaveAttribute("data-motion", "flip");
    await live.click();
    await expect(live).toHaveAttribute("data-flipping", "true");

    // Reduced motion blocks flip
    await page.getByTestId("studio-button-animations-reduced").click();
    await expect(page.getByTestId("studio-button-animations-reduced")).toContainText(
      "On",
    );
    await live.click();
    await expect(live).not.toHaveAttribute("data-flipping", "true");
  });
});

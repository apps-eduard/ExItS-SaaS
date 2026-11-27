import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
] as const;

test.describe("Design Studio Input (unified)", () => {
  for (const viewport of VIEWPORTS) {
    test(`focus playground at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(
        "/ui-standards/shadcn?section=components&component=inputs&panel=motion",
      );

      const section = page.getByTestId("studio-input-page");
      await expect(section).toBeVisible({ timeout: 20_000 });
      await section.scrollIntoViewIfNeeded();

      for (const preset of [
        "none",
        "reveal",
        "glow",
        "running",
        "underline",
      ] as const) {
        await expect(
          page.getByTestId(`studio-input-focus-${preset}`),
        ).toBeVisible();
      }

      await expect(
        page.getByTestId("studio-input-focus-animations-usage"),
      ).toContainText("Input");

      const reduced = page.getByTestId("studio-input-focus-animations-reduced");
      if ((await reduced.textContent())?.includes("Off")) {
        await reduced.click();
      }
      await expect(reduced).toContainText("On");

      await page.getByTestId("studio-input-focus-animations-preset").click();
      await page.getByRole("option", { name: "running", exact: true }).click();
      await expect(reduced).toContainText("On");

      const live = page.getByTestId("studio-input-focus-animations-live");
      await live.focus();
      await expect(live).toBeFocused();

      await reduced.click();
      await expect(reduced).toContainText("Off");
      await live.focus();
      await expect(live).toBeFocused();
      const shell = live.locator("xpath=..");
      await expect(shell).toHaveAttribute("data-slot", "input-shell");
      await expect(shell).toHaveAttribute("data-running", "true");

      await page.getByTestId("studio-input-focus-animations-invalid").check();
      await expect(live).toHaveAttribute("aria-invalid", "true");
    });
  }

  test("legacy input-focus URL resolves to Input", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(
      "/ui-standards/shadcn?section=components&component=input-focus-animations",
    );
    await expect(page).toHaveURL(/component=inputs/);
    await expect(page.getByTestId("studio-input-page")).toBeVisible({
      timeout: 20_000,
    });
  });
});

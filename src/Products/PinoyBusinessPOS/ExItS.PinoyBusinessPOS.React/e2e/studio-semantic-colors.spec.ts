import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-semantic-colors",
);

async function openFoundations(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
  });
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Foundations", exact: true })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Foundations", exact: true })
      .click();
  }
  await expect(page.getByTestId("studio-semantic-colors")).toBeVisible({
    timeout: 15_000,
  });
  await page.getByTestId("studio-semantic-colors").scrollIntoViewIfNeeded();
}

test.describe("Semantic Colors Design Studio", () => {
  test.use({ baseURL: BASE });

  for (const width of [320, 390, 430, 768, 1280, 1440] as const) {
    test(`${width}px: five families + no overflow`, async ({ page }) => {
      await openFoundations(page, width);
      for (const tone of ["success", "warning", "danger", "info", "neutral"]) {
        await expect(page.getByTestId(`studio-semantic-tone-${tone}`)).toBeVisible();
      }
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
      await page.screenshot({
        path: path.join(shotDir, `semantic-${width}-light.png`),
        fullPage: false,
      });
    });
  }

  test("390 + 1280 dark screenshots + toast trigger", async ({ page }) => {
    await openFoundations(page, 390);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.getByTestId("studio-semantic-colors").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "semantic-390-dark.png"),
    });

    await page.getByTestId("studio-semantic-toast-success").click();
    await expect(page.getByText("Success toast").first()).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 900 });
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Foundations", exact: true })
      .click();
    await page.getByTestId("studio-semantic-colors").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "semantic-1280-dark.png"),
    });
  });

  test("primary palette change does not remove semantic families", async ({ page }) => {
    await openFoundations(page, 1280);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Violet" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("studio-semantic-tone-success")).toBeVisible();
    await expect(page.getByTestId("studio-semantic-tone-danger")).toBeVisible();
  });
});

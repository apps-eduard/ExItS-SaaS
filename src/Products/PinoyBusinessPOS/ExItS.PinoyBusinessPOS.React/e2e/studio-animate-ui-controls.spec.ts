import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-animate-ui-controls",
);

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
  await page.goto("/ui-standards/shadcn?section=components", { waitUntil: "networkidle" });
  if (width < 1024) {
    const menu = page.getByRole("button", { name: "Open studio menu" });
    if (await menu.isVisible().catch(() => false)) {
      await menu.click();
      await page
        .getByRole("navigation", { name: "Studio drawer navigation" })
        .getByRole("button", { name: "Components" })
        .click();
    }
  }
  await expect(page.getByRole("heading", { name: "Components" })).toBeVisible({
    timeout: 15_000,
  });
}

test.describe("Design Studio Animate UI shared controls", () => {
  test.use({ baseURL: BASE });

  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test("checkbox switch tooltip collapsible @ 390 light", async ({ page }) => {
    await openComponents(page, 390);

    const checkbox = page.getByRole("checkbox").first();
    await expect(checkbox).toBeVisible();
    const was = await checkbox.isChecked();
    await checkbox.click();
    await expect(checkbox).toBeChecked({ checked: !was });

    const notify = page.getByRole("switch", { name: /Notify on payment/i }).or(
      page.locator('[data-slot="switch"]').first(),
    );
    await expect(notify.first()).toBeVisible();
    await notify.first().click();

    await page.getByTestId("studio-collapsible").getByRole("button").click();
    await expect(page.getByText("Animate UI Collapsible content")).toBeVisible();

    await page.screenshot({
      path: path.join(shotDir, "390-light-controls.png"),
      fullPage: false,
    });
  });

  test("components dark desktop @ 1280", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=overview", { waitUntil: "networkidle" });
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Components" })
      .click();
    await expect(page.getByRole("heading", { name: "Components" })).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "1280-dark-components.png"),
      fullPage: false,
    });
  });
});

import { expect, test, type Page } from "@playwright/test";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";

const VIEWPORTS = [
  { width: 320, height: 720 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
] as const;

async function openComponents(page: Page, width: number) {
  await page.goto("/ui-standards/shadcn?section=overview", { waitUntil: "networkidle" });
  await expect(page.getByText("Interactive foundation")).toBeVisible({ timeout: 15_000 });

  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Components" })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Components" })
      .click();
  }
  await expect(page.getByRole("heading", { name: "Components" })).toBeVisible();
}

test.describe("Design Studio Radix overlays + foundation", () => {
  test.use({ baseURL: BASE });

  for (const vp of VIEWPORTS) {
    test(`dialog escape + focus restore @ ${vp.width}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await openComponents(page, vp.width);

      const trigger = page.getByRole("button", { name: "Dialog", exact: true });
      await trigger.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog.getByText("Studio dialog")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }

  test("sheet bottom + tabs keyboard focus-visible @ 390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openComponents(page, 390);

    await page.getByRole("button", { name: "Bottom sheet" }).click();
    const sheet = page.getByRole("dialog");
    await expect(sheet.getByText("Bottom sheet")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();

    const tablist = page.getByRole("tablist").first();
    await expect(tablist).toBeVisible();
    const firstTab = tablist.getByRole("tab").first();
    await firstTab.focus();
    await page.keyboard.press("ArrowRight");
    const focused = tablist.locator('[data-state="active"], [data-state=active]').first();
    await expect(focused).toBeVisible();
  });

  test("reduced motion preview does not break dialog dismiss @ 1280", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/ui-standards/shadcn?section=overview", { waitUntil: "networkidle" });
    await page.getByTestId("ui-standards-appearance-trigger").click();
    const reduced = page.getByRole("switch", { name: "Reduce motion preview" });
    await expect(reduced).toBeVisible();
    if (!(await reduced.isChecked())) await reduced.click();
    await expect(reduced).toBeChecked();
    await page.keyboard.press("Escape");

    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Components" })
      .click();
    const trigger = page.getByRole("button", { name: "Dialog", exact: true });
    await trigger.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-datetime-v1",
);

const WIDTHS = [320, 390, 768, 1024] as const;

async function openComponents(page: Page, width: number) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
  });
  await page.goto("/ui-standards/shadcn?section=components", {
    waitUntil: "networkidle",
  });
  await expect(page.getByTestId("studio-pickers-section")).toBeVisible({
    timeout: 15_000,
  });
  const menuDialog = page.locator('[data-slot="sheet-content"][data-side="left"]');
  if (await menuDialog.isVisible().catch(() => false)) {
    await page.keyboard.press("Escape");
    await expect(menuDialog).toBeHidden({ timeout: 5_000 });
  }
  await page.getByTestId("studio-datetime-picker").scrollIntoViewIfNeeded();
}

async function openDateTime(page: Page) {
  await expect(page.getByTestId("studio-datetime-picker-tabs")).toHaveCount(0);
  await page.getByTestId("studio-datetime-picker-trigger").click({ force: true });
  await expect(page.getByTestId("studio-datetime-picker-tabs")).toBeVisible({
    timeout: 10_000,
  });
  await page.waitForTimeout(350);
}

async function assertNoHOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

test.describe("DateTime Picker — premium floating + tabs", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: header + tabs + Clear/Now/Set + Close`, async ({ page }) => {
      await openComponents(page, width);
      await openDateTime(page);

      await expect(
        page.getByTestId("studio-datetime-picker-selected-header"),
      ).toBeVisible();
      await expect(
        page.getByTestId("studio-datetime-picker-selected-primary"),
      ).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-close")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-tabs")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-tab-date")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-tab-time")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-calendar")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-footer-clear")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-now")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-set")).toBeVisible();

      if (width <= 767) {
        await expect(
          page.locator('[data-slot="sheet-content"][data-appearance="floating"]').first(),
        ).toBeVisible();
        await expect(page.getByTestId("studio-datetime-picker-set")).toHaveText("Set");
      } else {
        await expect(page.locator(".exits-datetime__popover")).toBeVisible();
        await expect(page.getByTestId("studio-datetime-picker-set")).toHaveText(
          "Set date & time",
        );
      }

      await assertNoHOverflow(page);
      await page.screenshot({
        path: path.join(shotDir, `geometry-${width}-date.png`),
      });

      await page.getByTestId("studio-datetime-picker-tab-time").click();
      await expect(page.getByTestId("studio-datetime-picker-wheel")).toBeVisible();
      await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
        "data-version",
        "v7",
      );
      await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
        "data-hour12",
        "true",
      );
      await page.screenshot({
        path: path.join(shotDir, `geometry-${width}-time-12h.png`),
      });
      await page.keyboard.press("Escape");
    });
  }

  test("390: Now · tab preserve · Set commits · Close discards", async ({ page }) => {
    await openComponents(page, 390);
    const trigger = page.getByTestId("studio-datetime-picker-trigger");
    const before = await trigger.innerText();

    await openDateTime(page);
    await page.getByTestId("studio-datetime-picker-now").click();
    await expect(
      page.getByTestId("studio-datetime-picker-selected-header"),
    ).toHaveAttribute("data-empty", "false");
    await expect(page.getByTestId("studio-datetime-picker-set")).toBeEnabled();

    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toBeVisible();
    await page.getByTestId("studio-datetime-picker-tab-date").click();
    await expect(page.getByTestId("studio-datetime-picker-calendar")).toBeVisible();
    await expect(
      page.getByTestId("studio-datetime-picker-selected-header"),
    ).toHaveAttribute("data-empty", "false");

    await page.screenshot({ path: path.join(shotDir, "390-now-date.png") });

    await page.getByTestId("studio-datetime-picker-set").click();
    await expect(page.getByTestId("studio-datetime-picker-tabs")).toHaveCount(0);
    const committed = await trigger.innerText();
    expect(committed).not.toBe(before);
    await expect(trigger).not.toContainText("Select date & time");

    await openDateTime(page);
    await page.getByTestId("studio-datetime-picker-footer-clear").click();
    await expect(
      page.getByTestId("studio-datetime-picker-selected-primary"),
    ).toHaveText("Select date & time");
    await page.getByTestId("studio-datetime-picker-close").click();
    await expect(page.getByTestId("studio-datetime-picker-tabs")).toHaveCount(0);
    // Close discarded Clear — committed value remains
    await expect(trigger).toHaveText(committed);
  });

  test("320 empty header (minmax field)", async ({ page }) => {
    await openComponents(page, 320);
    await page.getByTestId("studio-datetime-picker-minmax").scrollIntoViewIfNeeded();
    await page.getByTestId("studio-datetime-picker-minmax-trigger").click({ force: true });
    await expect(
      page.getByTestId("studio-datetime-picker-minmax-selected-primary"),
    ).toHaveText("Select date & time");
    await expect(
      page.getByTestId("studio-datetime-picker-minmax-selected-secondary"),
    ).toHaveText("Choose a date and time");
    await page.screenshot({ path: path.join(shotDir, "320-empty-header.png") });
    await page.keyboard.press("Escape");
  });

  test("390 + 1024: 24H time tab", async ({ page }) => {
    await openComponents(page, 390);
    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openDateTime(page);
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "false",
    );
    await page.screenshot({ path: path.join(shotDir, "390-time-24h.png") });
    await page.keyboard.press("Escape");

    await openComponents(page, 1024);
    await page.getByRole("button", { name: "24H", exact: true }).first().click();
    await openDateTime(page);
    await page.getByTestId("studio-datetime-picker-tab-time").click();
    await expect(page.getByTestId("studio-datetime-picker-wheel")).toHaveAttribute(
      "data-hour12",
      "false",
    );
    await page.screenshot({ path: path.join(shotDir, "1024-time-24h.png") });
    await page.keyboard.press("Escape");
  });
});

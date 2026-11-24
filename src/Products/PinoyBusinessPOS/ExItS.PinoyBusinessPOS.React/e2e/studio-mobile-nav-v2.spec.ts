import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-mobile-nav-v2",
);

const WIDTHS = [320, 360, 375, 390, 430, 600, 768, 1024, 1280] as const;

async function openStudio(page: Page, width: number, section?: string) {
  await page.setViewportSize({
    width,
    height: width >= 1024 ? 900 : 844,
  });
  const href = section
    ? `/ui-standards/shadcn?section=${section}`
    : "/ui-standards/shadcn";
  await page.goto(href, { waitUntil: "networkidle" });
}

async function assertNoHOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 2);
}

test.describe("Premium Mobile Bottom Nav V2", () => {
  test.use({ baseURL: BASE });

  for (const width of WIDTHS) {
    test(`${width}px: dock visibility + geometry`, async ({ page }) => {
      await openStudio(page, width);
      const nav = page.getByTestId("studio-mobile-nav");
      if (width >= 1024) {
        await expect(nav).toBeHidden();
      } else {
        await expect(nav).toBeVisible();
        await expect(nav).toHaveAttribute("data-active-id", "overview");
        const box = await nav.boundingBox();
        expect(box).toBeTruthy();
        expect(box!.width).toBeGreaterThan(200);
        expect(box!.y + box!.height).toBeLessThanOrEqual(844 + 2);
        await assertNoHOverflow(page);
      }
    });
  }

  test("390: sliding pill moves Overview → Components", async ({ page }) => {
    await openStudio(page, 390);
    const nav = page.getByTestId("studio-mobile-nav");
    await expect(nav).toBeVisible();

    const overview = page.getByTestId("studio-mobile-nav-item-overview");
    const components = page.getByTestId("studio-mobile-nav-item-components");
    await expect(overview).toHaveAttribute("aria-current", "page");

    const pillBefore = page.getByTestId("studio-mobile-nav-pill");
    const before = await pillBefore.boundingBox();
    expect(before).toBeTruthy();

    await page.screenshot({ path: path.join(shotDir, "390-light-overview.png") });

    await components.click();
    await expect(page).toHaveURL(/section=components/);
    await expect(nav).toHaveAttribute("data-active-id", "components");
    await expect(components).toHaveAttribute("aria-current", "page");
    await expect(overview).not.toHaveAttribute("aria-current", "page");

    // Intermediate geometry while Motion layout settles
    await page.waitForTimeout(90);
    const mid = await page.getByTestId("studio-mobile-nav-pill").boundingBox();
    expect(mid).toBeTruthy();

    await page.waitForTimeout(160);
    const after = await page.getByTestId("studio-mobile-nav-pill").boundingBox();
    expect(after).toBeTruthy();
    expect(after!.x).toBeGreaterThan(before!.x + 20);

    const compBox = await components.boundingBox();
    expect(compBox).toBeTruthy();
    const pillCenter = after!.x + after!.width / 2;
    const itemCenter = compBox!.x + compBox!.width / 2;
    expect(Math.abs(pillCenter - itemCenter)).toBeLessThan(12);

    await page.screenshot({ path: path.join(shotDir, "390-light-components.png") });
  });

  test("390: Back/Forward + deep link", async ({ page }) => {
    await openStudio(page, 390, "foundations");
    const nav = page.getByTestId("studio-mobile-nav");
    await expect(nav).toHaveAttribute("data-active-id", "foundations");
    await expect(
      page.getByTestId("studio-mobile-nav-item-foundations"),
    ).toHaveAttribute("aria-current", "page");

    await page.getByTestId("studio-mobile-nav-item-components").click();
    await expect(page).toHaveURL(/section=components/);

    await page.goBack();
    await expect(page).toHaveURL(/section=foundations/);
    await expect(nav).toHaveAttribute("data-active-id", "foundations");

    await page.goForward();
    await expect(page).toHaveURL(/section=components/);
    await expect(nav).toHaveAttribute("data-active-id", "components");
  });

  test("390: More for secondary section + drawer", async ({ page }) => {
    await openStudio(page, 390, "tables");
    const nav = page.getByTestId("studio-mobile-nav");
    await expect(nav).toHaveAttribute("data-active-id", "more");
    await expect(page.getByTestId("studio-mobile-nav-item-more")).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.getByTestId("studio-mobile-nav-item-more").click();
    await expect(
      page.getByRole("navigation", { name: "Studio drawer navigation" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  });

  test("320 compact + 430 mobile + 768 tablet screenshots", async ({ page }) => {
    await openStudio(page, 320, "overview");
    await page.screenshot({ path: path.join(shotDir, "320-compact.png") });

    await openStudio(page, 430, "components");
    await page.screenshot({ path: path.join(shotDir, "430-mobile.png") });

    await openStudio(page, 768, "overview");
    await expect(page.getByTestId("studio-mobile-nav")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "768-tablet.png") });
  });

  test("390 dark + reduced motion", async ({ page }) => {
    await openStudio(page, 390);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("studio-mobile-nav")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "390-dark.png") });

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("switch", { name: "Reduce motion preview" }).click();
    await page.keyboard.press("Escape");

    await expect(page.getByTestId("studio-mobile-nav")).toHaveAttribute(
      "data-reduced-motion",
      "true",
    );
    const before = await page.getByTestId("studio-mobile-nav-pill").boundingBox();
    await page.getByTestId("studio-mobile-nav-item-components").click();
    await page.waitForTimeout(40);
    const after = await page.getByTestId("studio-mobile-nav-pill").boundingBox();
    expect(before && after).toBeTruthy();
    // Instant settle — already near destination (no long mid-slide)
    const comp = await page.getByTestId("studio-mobile-nav-item-components").boundingBox();
    expect(comp).toBeTruthy();
    expect(
      Math.abs(after!.x + after!.width / 2 - (comp!.x + comp!.width / 2)),
    ).toBeLessThan(14);
    await page.screenshot({ path: path.join(shotDir, "390-reduced-motion.png") });
  });

  test("390: primary palette recolors pill", async ({ page }) => {
    await openStudio(page, 390);
    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Violet" }).click();
    await page.keyboard.press("Escape");
    const color = await page
      .getByTestId("studio-mobile-nav-pill")
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(color).not.toBe("rgba(0, 0, 0, 0)");
    expect(color).not.toBe("transparent");
  });
});

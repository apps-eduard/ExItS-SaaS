import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "enterprise-footer-heights",
);

const DENSITY_PX = {
  compact: 32,
  comfortable: 36,
  spacious: 40,
} as const;

type Density = keyof typeof DENSITY_PX;

async function openTables(page: Page, width: number) {
  await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
  await page.goto("/ui-standards/shadcn", { waitUntil: "networkidle" });
  if (width >= 1024) {
    await page
      .getByRole("navigation", { name: "Studio sections" })
      .getByRole("button", { name: "Tables", exact: true })
      .click();
  } else {
    await page.getByRole("button", { name: "Open studio menu" }).click();
    await page
      .getByRole("navigation", { name: "Studio drawer navigation" })
      .getByRole("button", { name: "Tables", exact: true })
      .click();
  }
  await expect(page.getByTestId("studio-main-enterprise-table")).toBeVisible({
    timeout: 15_000,
  });
}

async function setDensity(page: Page, density: Density) {
  await page.getByTestId("ui-standards-appearance-trigger").click();
  await page.getByRole("radio", { name: new RegExp(`^${density}$`, "i") }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".exits-design-studio")).toHaveAttribute(
    "data-density",
    density,
  );
}

async function measureFooterControls(page: Page) {
  const footer = page.getByTestId("studio-main-enterprise-table-footer");
  return footer.evaluate((el) => {
    const select = el.querySelector<HTMLElement>('[data-slot="select-trigger"]');
    const buttons = Array.from(
      el.querySelectorAll<HTMLElement>('[data-slot="button"]'),
    ).filter((btn) => btn.offsetParent !== null);
    const selectH = select?.getBoundingClientRect().height ?? 0;
    const buttonHeights = buttons.map((btn) => btn.getBoundingClientRect().height);
    const centers = [select, ...buttons]
      .filter((node): node is HTMLElement => Boolean(node && node.offsetParent !== null))
      .map((node) => {
        const box = node.getBoundingClientRect();
        return box.top + box.height / 2;
      });
    const token = getComputedStyle(el).getPropertyValue("--exs-footer-control-height").trim();
    const footerBottom = el.getBoundingClientRect().bottom;
    const table = el.closest(".exits-ent-table");
    const tableBottom = table?.getBoundingClientRect().bottom ?? 0;
    const position = getComputedStyle(el).position;
    return {
      selectH,
      buttonHeights,
      centers,
      token,
      footerBottom,
      tableBottom,
      position,
    };
  });
}

test.describe("Enterprise Table footer control heights", () => {
  test.use({ baseURL: BASE });

  for (const density of Object.keys(DENSITY_PX) as Density[]) {
    test(`1280 ${density}: Select + pagination share ${DENSITY_PX[density]}px`, async ({
      page,
    }) => {
      await openTables(page, 1280);
      await setDensity(page, density);
      const expected = DENSITY_PX[density];
      const m = await measureFooterControls(page);

      expect(m.token).toBe(`${expected / 16}rem`);
      expect(Math.round(m.selectH)).toBe(expected);
      expect(m.buttonHeights.length).toBeGreaterThan(0);
      for (const h of m.buttonHeights) {
        expect(Math.round(h)).toBe(expected);
      }
      const mid = m.centers.reduce((a, b) => a + b, 0) / m.centers.length;
      for (const c of m.centers) {
        expect(Math.abs(c - mid)).toBeLessThan(2);
      }
      expect(m.position).not.toBe("fixed");
      expect(Math.abs(m.footerBottom - m.tableBottom)).toBeLessThan(2);
    });
  }

  test("768 comfortable: compact pagination aligned", async ({ page }) => {
    await openTables(page, 768);
    await setDensity(page, "comfortable");
    const m = await measureFooterControls(page);
    expect(Math.round(m.selectH)).toBe(36);
    for (const h of m.buttonHeights) {
      expect(Math.round(h)).toBe(36);
    }
  });

  test("390 compact: two-row footer heights match", async ({ page }) => {
    await openTables(page, 390);
    await setDensity(page, "compact");
    const m = await measureFooterControls(page);
    expect(Math.round(m.selectH)).toBe(32);
    for (const h of m.buttonHeights) {
      expect(Math.round(h)).toBe(32);
    }
  });

  test("screenshots light + dark comfortable footer", async ({ page }) => {
    await openTables(page, 1280);
    await setDensity(page, "comfortable");
    const footer = page.getByTestId("studio-main-enterprise-table-footer");
    await footer.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "footer-heights-light-1280.png"),
    });

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await footer.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(shotDir, "footer-heights-dark-1280.png"),
    });
  });
});

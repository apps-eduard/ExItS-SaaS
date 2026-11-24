import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const shotDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots",
  "studio-tables-mobile",
);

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

async function measure(page: Page) {
  return page.evaluate(() => {
    const q = (s: string) => document.querySelector(s);
    const box = (el: Element | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { w: r.width, h: r.height, x: r.x, bottom: r.bottom, top: r.top };
    };
    const content = q(".exits-design-studio__content");
    const section = q('[data-testid="studio-tables-section"]');
    const host = q('[data-testid="studio-main-table-card"]');
    const table = q('[data-testid="studio-main-enterprise-table"]');
    const toolbar = q('[data-testid="studio-main-enterprise-table-toolbar"]');
    const search = q(
      '[data-testid="studio-main-enterprise-table-toolbar"] [data-slot="input"]',
    );
    const headP = q(".exits-design-studio__section-head p");
    const mobile = q('[data-testid="studio-main-enterprise-mobile"]');
    const footer = q('[data-testid="studio-main-enterprise-table-footer"]');
    const dock = q(".exits-design-studio__dock");
    const actions = q('[data-testid="studio-main-enterprise-table-toolbar-actions"]');
    return {
      vw: window.innerWidth,
      scrollW: document.documentElement.scrollWidth,
      content: box(content),
      section: box(section),
      host: box(host),
      table: box(table),
      toolbar: box(toolbar),
      search: box(search),
      headP: box(headP),
      mobile: box(mobile),
      footer: box(footer),
      dock: box(dock),
      actionsVisible: Boolean(actions && (actions as HTMLElement).offsetParent !== null),
      inlinePrintVisible: Boolean(
        (
          q(
            '.exits-ent-table__toolbar-inline-actions [data-testid="studio-main-enterprise-table-output-print"]',
          ) as HTMLElement | null
        )?.offsetParent,
      ),
      compactAttr: toolbar?.getAttribute("data-compact"),
    };
  });
}

test.describe("Design Studio Tables mobile geometry", () => {
  test.use({ baseURL: BASE });

  for (const width of [320, 375, 390, 430] as const) {
    test(`${width}px: content/table fill width · no page overflow · usable search`, async ({
      page,
    }) => {
      await openTables(page, width);
      const m = await measure(page);

      expect(m.scrollW - m.vw).toBeLessThanOrEqual(1);
      expect(m.content!.w).toBeGreaterThan(width * 0.95);
      expect(m.section!.w / m.content!.w).toBeGreaterThan(0.92);
      expect(m.table!.w / m.content!.w).toBeGreaterThan(0.88);
      expect(m.headP!.w).toBeGreaterThan(width * 0.7);
      expect(m.search!.w).toBeGreaterThan(width * 0.55);
      expect(m.mobile).toBeTruthy();
      expect(m.mobile!.w / m.table!.w).toBeGreaterThan(0.9);
      expect(m.compactAttr).toBe("true");
      expect(m.actionsVisible).toBe(true);
      expect(m.inlinePrintVisible).toBe(false);
      expect(m.toolbar!.h).toBeLessThan(170);
    });
  }

  test("390 light + dark screenshots (toolbar + bottom)", async ({ page }) => {
    await openTables(page, 390);
    await page.screenshot({ path: path.join(shotDir, "tables-390-light-top.png") });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.screenshot({ path: path.join(shotDir, "tables-390-light-bottom.png") });

    const m = await measure(page);
    if (m.footer && m.dock) {
      // After scroll-to-end, footer should sit above the fixed dock
      expect(m.footer.bottom).toBeLessThanOrEqual(m.dock.top + 2);
    }

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(shotDir, "tables-390-dark-top.png") });
  });

  test("320/375/430 light screenshots", async ({ page }) => {
    for (const width of [320, 375, 430] as const) {
      await openTables(page, width);
      await page.screenshot({
        path: path.join(shotDir, `tables-${width}-light-top.png`),
      });
    }
  });

  test("768 + 1280 regression fill + screenshots", async ({ page }) => {
    await openTables(page, 768);
    let m = await measure(page);
    expect(m.table!.w / m.content!.w).toBeGreaterThan(0.9);
    expect(m.scrollW - m.vw).toBeLessThanOrEqual(1);
    await page.screenshot({ path: path.join(shotDir, "tables-768-light.png") });

    await openTables(page, 1280);
    m = await measure(page);
    expect(m.table!.w / m.content!.w).toBeGreaterThan(0.85);
    expect(m.actionsVisible).toBe(false);
    expect(m.inlinePrintVisible).toBe(true);
    await page.screenshot({ path: path.join(shotDir, "tables-1280-light.png") });

    await page.getByTestId("ui-standards-appearance-trigger").click();
    await page.getByRole("radio", { name: "Dark" }).click();
    await page.keyboard.press("Escape");
    await page.screenshot({ path: path.join(shotDir, "tables-1280-dark.png") });
  });

  test("390 Actions menu exposes Print/Export", async ({ page }) => {
    await openTables(page, 390);
    await page.getByTestId("studio-main-enterprise-table-toolbar-actions").click();
    const menu = page.locator(".exits-ent-table__actions-menu");
    await expect(
      menu.getByTestId("studio-main-enterprise-table-output-print"),
    ).toBeVisible();
    await expect(
      menu.getByTestId("studio-main-enterprise-table-output-export"),
    ).toBeVisible();
  });
});

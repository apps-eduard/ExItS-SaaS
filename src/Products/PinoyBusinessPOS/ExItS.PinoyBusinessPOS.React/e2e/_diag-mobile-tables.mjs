import { chromium } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const shot = path.join(dir, "_agent-screenshots", "mobile-diag-390.png");

const headed = process.env.PW_HEADED === "1" || process.env.PW_HEADED === "true";
const browser = await chromium.launch({ headless: !headed });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:2030/ui-standards/shadcn", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Open studio menu" }).click();
  await page
    .getByRole("navigation", { name: "Studio drawer navigation" })
    .getByRole("button", { name: "Tables", exact: true })
    .click();
  await page.getByTestId("studio-main-enterprise-table").waitFor({ timeout: 15_000 });

  const m = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const hr = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x) };
    };
    const headP = q(".exits-design-studio__section-head p");
    const table = q('[data-testid="studio-main-enterprise-table"]');
    const content = q(".exits-design-studio__content");
    const card = q('[data-testid="studio-main-table-card"]');
    const mobile = q('[data-testid="studio-main-enterprise-mobile"]');
    const toolbar = q('[data-testid="studio-main-enterprise-table-toolbar"]');
    const dock = q(".exits-design-studio__dock");
    const lastCard = q(
      '[data-testid="studio-main-enterprise-mobile"] .exits-ent-table__mobile-card:last-child',
    );
    return {
      vw: innerWidth,
      scrollW: document.documentElement.scrollWidth,
      headP: hr(headP),
      content: hr(content),
      card: hr(card),
      table: hr(table),
      mobile: hr(mobile),
      toolbar: hr(toolbar),
      dock: hr(dock),
      lastCard: hr(lastCard),
      ratio:
        table && content
          ? table.getBoundingClientRect().width / content.getBoundingClientRect().width
          : 0,
    };
  });
  console.log(JSON.stringify(m, null, 2));
  await page.screenshot({ path: shot, fullPage: false });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.screenshot({
    path: path.join(dir, "_agent-screenshots", "mobile-diag-390-bottom.png"),
    fullPage: false,
  });
} finally {
  await browser.close();
}

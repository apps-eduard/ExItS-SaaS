import { chromium } from "playwright";
import fs from "node:fs";

const outDir = "C:/Users/speed/Desktop/ExItS-Shadcn/tmp-backups/clean-list-ui";
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

await page.goto("http://127.0.0.1:2030/login", { waitUntil: "domcontentloaded" });
await page.getByLabel(/email or staff login/i).fill("paul@gmail.com");
await page.getByLabel(/^password$/i).fill("LivePreviewLocal1!");
await page.getByRole("button", { name: /^sign in$/i }).click();
await page.waitForURL(/\/personal/, { timeout: 45000 });

await page.goto("http://127.0.0.1:2030/personal/people", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);
const deletedTop = page.getByTestId("people-deleted-contacts-topbar");
if ((await deletedTop.count()) > 0) {
  await deletedTop.click();
} else {
  await page.goto("http://127.0.0.1:2030/personal/people/deleted", {
    waitUntil: "networkidle",
    timeout: 60000,
  });
}
await page.waitForTimeout(2000);
await page.getByTestId("deleted-contacts-page").waitFor({ state: "visible", timeout: 15000 }).catch(() => {});

await page.screenshot({ path: `${outDir}/deleted-corrected-390.png`, fullPage: true });

const metrics = await page.evaluate(() => {
  const title = document.querySelector(".exits-clean-list__title");
  const meta = document.querySelector(".exits-clean-list__meta");
  const avatar = document.querySelector(".exits-clean-list__avatar");
  const restore = document.querySelector('[data-testid^="deleted-contact-restore-"]');
  const summary = document.querySelector('[data-testid="deleted-contacts-summary-count"]');
  const rows = document.querySelector(".exits-clean-list__rows");
  const summaryEl = document.querySelector(".exits-clean-list__summary");
  const cs = (el) => (el ? getComputedStyle(el) : null);
  const titleCs = cs(title);
  const metaCs = cs(meta);
  const avatarCs = cs(avatar);
  const restoreCs = cs(restore);
  const rowsCs = cs(rows);
  let summaryToListGap = null;
  if (summaryEl && rows) {
    const s = summaryEl.getBoundingClientRect();
    const r = rows.getBoundingClientRect();
    summaryToListGap = Math.round(r.top - s.bottom);
  }
  return {
    summaryText: summary?.textContent?.trim() ?? null,
    titleFontSize: titleCs?.fontSize ?? null,
    titleFontWeight: titleCs?.fontWeight ?? null,
    metaFontSize: metaCs?.fontSize ?? null,
    metaColor: metaCs?.color ?? null,
    metaText: meta?.textContent?.trim() ?? null,
    avatarW: avatarCs?.width ?? null,
    avatarH: avatarCs?.height ?? null,
    restoreH: restoreCs?.height ?? null,
    restoreHasIcon: Boolean(restore?.querySelector("svg")),
    rowsBorderTop: rowsCs?.borderTopWidth ?? null,
    summaryToListGapPx: summaryToListGap,
    empty: Boolean(document.querySelector(".exits-empty-state, [data-testid='deleted-contacts-page']")),
  };
});

console.log(JSON.stringify(metrics, null, 2));
await browser.close();

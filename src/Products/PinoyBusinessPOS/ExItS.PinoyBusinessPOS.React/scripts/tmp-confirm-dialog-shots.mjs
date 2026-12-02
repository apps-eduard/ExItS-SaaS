import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("scripts/tmp-screenshots/confirm-dialog");
const WIDTHS = [320, 375, 393, 430, 1280];
const BASE = process.env.EXITS_2030_URL ?? "http://127.0.0.1:2030";

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ colorScheme: "light" });
const page = await context.newPage();

await page.goto(`${BASE}/ui-standards/shadcn?section=components&component=overlays`, {
  waitUntil: "domcontentloaded",
  timeout: 60_000,
});

for (const width of WIDTHS) {
  await page.setViewportSize({ width, height: width < 500 ? 700 : 800 });
  await page.getByTestId("studio-confirm-dialog-trigger-danger").click({ timeout: 20_000 });
  await page.getByTestId("studio-confirm-dialog-live").waitFor({ state: "visible" });
  const tag = width === 1280 ? "desktop-light" : `mobile-${width}-light`;
  await page.screenshot({
    path: path.join(OUT, `${tag}.png`),
    fullPage: false,
  });
  await page.keyboard.press("Escape");
  await page.getByTestId("studio-confirm-dialog-live").waitFor({ state: "hidden" });
}

await context.close();
const darkContext = await browser.newContext({ colorScheme: "dark" });
const darkPage = await darkContext.newPage();
await darkPage.goto(`${BASE}/ui-standards/shadcn?section=components&component=overlays`, {
  waitUntil: "domcontentloaded",
  timeout: 60_000,
});
await darkPage.setViewportSize({ width: 393, height: 700 });
await darkPage.getByTestId("studio-confirm-dialog-trigger-danger").click({ timeout: 20_000 });
await darkPage.getByTestId("studio-confirm-dialog-live").waitFor({ state: "visible" });
await darkPage.screenshot({ path: path.join(OUT, "mobile-393-dark.png") });

await browser.close();
console.log(`Screenshots: ${OUT}`);
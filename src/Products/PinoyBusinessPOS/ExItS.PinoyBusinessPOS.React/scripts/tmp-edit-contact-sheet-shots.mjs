/**
 * Edit contact Form Sheet screenshots — Contact Details → Options → Edit on :2030.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = process.env.EXITS_UI_BASE ?? "http://127.0.0.1:2030";
const shotDir = path.join(__dirname, "../.agent-screenshots/edit-contact-sheet");

const cases = [
  { name: "mobile-light", w: 390, h: 844, theme: "light" },
  { name: "mobile-dark", w: 390, h: 844, theme: "dark" },
  { name: "desktop-light", w: 1280, h: 800, theme: "light" },
];

async function main() {
  await mkdir(shotDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ baseURL: baseUrl, ignoreHTTPSErrors: true });
  const page = await context.newPage();

  await page.goto("/sign-in");
  const password = process.env.LOCAL_VALIDATION_SHARED_PASSWORD ?? "ChangeMe!LocalValidation1";
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL("**/personal/**", { timeout: 60000 });

  await page.goto("/personal/people");
  await page.waitForSelector("[data-testid=people-directory-row]", { timeout: 60000 });
  const firstRow = page.locator("[data-testid^=people-directory-row-]").first();
  await firstRow.click();
  await page.waitForSelector("[data-testid=person-detail-qa-options]", { timeout: 30000 });
  await page.getByTestId("person-detail-qa-options").click();
  const edit = page.getByTestId("person-detail-options-edit");
  if ((await edit.count()) === 0) {
    console.log("SKIP: no local contact with Edit option in directory");
    await browser.close();
    return;
  }
  await edit.click();
  await page.waitForSelector("[data-testid=utang-edit-contact-dialog]", { timeout: 15000 });

  for (const c of cases) {
    await page.setViewportSize({ width: c.w, height: c.h });
    await page.evaluate((theme) => {
      document.documentElement.dataset.theme = theme;
      document.documentElement.dataset.exsTheme = theme;
    }, c.theme);
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(shotDir, `edit-contact-${c.name}.png`),
      fullPage: false,
    });
  }

  await browser.close();
  console.log(`Screenshots: ${shotDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
import { chromium } from "playwright";
import fs from "node:fs";

const ids = JSON.parse(
  fs.readFileSync("C:/Users/speed/Desktop/ExItS-Shadcn/tmp-backups/soft-delete-ui-ids.json", "utf8"),
);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("console", (msg) => console.log("CONSOLE", msg.type(), msg.text()));
page.on("framenavigated", (frame) => {
  if (frame === page.mainFrame()) console.log("NAV", frame.url());
});

await page.goto("http://127.0.0.1:2030/login", { waitUntil: "domcontentloaded" });
await page.getByLabel(/email or staff login/i).fill("paul@gmail.com");
await page.getByLabel(/^password$/i).fill("LivePreviewLocal1!");
await page.getByRole("button", { name: /^sign in$/i }).click();
await page.waitForURL(/\/personal/, { timeout: 45000 });
console.log("AFTER_LOGIN", page.url());

await page.goto("http://127.0.0.1:2030/personal/people", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(2500);
console.log("PEOPLE_URL", page.url());
console.log(
  "PEOPLE_SNIP",
  (await page.locator("body").innerText()).slice(0, 400).replace(/\n/g, " | "),
);
await page.screenshot({
  path: "C:/Users/speed/Desktop/ExItS-Shadcn/tmp-backups/soft-delete-ui/people-list.png",
  fullPage: true,
});

const link = page.locator(`a[href*="${ids.eligibleId}"]`).first();
console.log("LINK_COUNT", await link.count());
if ((await link.count()) > 0) {
  await link.click();
  await page.waitForTimeout(2500);
  console.log("AFTER_CLICK", page.url());
  console.log("HAS_DETAIL", await page.getByTestId("person-detail-page").count());
  await page.screenshot({
    path: "C:/Users/speed/Desktop/ExItS-Shadcn/tmp-backups/soft-delete-ui/after-click.png",
    fullPage: true,
  });
}

// Direct again with wait
await page.goto(`http://127.0.0.1:2030/personal/people/${ids.eligibleId}`, {
  waitUntil: "domcontentloaded",
});
await page.waitForTimeout(3000);
console.log("DIRECT_URL", page.url());
console.log("DIRECT_DETAIL", await page.getByTestId("person-detail-page").count());
await browser.close();

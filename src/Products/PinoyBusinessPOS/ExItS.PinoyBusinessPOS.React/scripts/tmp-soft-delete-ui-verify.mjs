/**
 * Headless Chromium UI verification: soft-delete / restore / blocked delete on :2030 → :5288.
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.EXITS_2030_URL ?? "http://127.0.0.1:2030";
const EMAIL = process.env.EXITS_E2E_EMAIL ?? "paul@gmail.com";
const PASSWORD = process.env.EXITS_E2E_PASSWORD ?? "LivePreviewLocal1!";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const ids = JSON.parse(fs.readFileSync(path.join(root, "tmp-backups/soft-delete-ui-ids.json"), "utf8"));
const ELIGIBLE_ID = ids.eligibleId;
const BLOCKED_ID = ids.blockedId;
const outDir = path.join(root, "tmp-backups/soft-delete-ui");
fs.mkdirSync(outDir, { recursive: true });

const report = {
  login: false,
  deleteConfirm: false,
  deleteToast: false,
  deletedList: false,
  restoreConfirm: false,
  restoreToast: false,
  originalIdPreserved: false,
  restoredEligible: false,
  blockedWarning: false,
  financialIntact: false,
  cleanedUp: false,
  blockers: [],
};

async function toastHas(page, re) {
  const deadline = Date.now() + 12000;
  while (Date.now() < deadline) {
    const texts = await page
      .locator("[data-sonner-toast], li[data-sonner-toast], [role='status']")
      .allTextContents()
      .catch(() => []);
    if (texts.some((t) => re.test(t))) return true;
    if (await page.getByText(re).first().isVisible().catch(() => false)) return true;
    await page.waitForTimeout(200);
  }
  return false;
}

async function openContact(page, contactId, displayName) {
  // Prefer SPA navigation from People list (full reload can race auth cookies).
  await page.goto(`${BASE}/personal/people`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  if (displayName) {
    const row = page.getByText(displayName, { exact: false }).first();
    if ((await row.count()) > 0) {
      await row.click();
      await page.getByTestId("person-detail-page").waitFor({ state: "visible", timeout: 20000 });
      await page.waitForTimeout(500);
      return;
    }
  }
  await page.evaluate((id) => {
    window.history.pushState({}, "", `/personal/people/${id}`);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, contactId);
  // Fallback: React Router navigate via location assign without full document reload if possible
  await page.getByTestId("person-detail-page").waitFor({ state: "visible", timeout: 5000 }).catch(async () => {
    await page.goto(`${BASE}/personal/people/${contactId}`, { waitUntil: "networkidle", timeout: 60000 });
    await page.getByTestId("person-detail-page").waitFor({ state: "visible", timeout: 20000 });
  });
  await page.waitForTimeout(500);
}

async function openDeleteLocal(page) {
  await page.getByTestId("person-detail-qa-options").click();
  await page.waitForTimeout(500);
  await page.getByTestId("person-detail-options-delete-local").click();
  const confirm = page.getByTestId("person-detail-delete-local-confirm");
  await confirm.waitFor({ state: "visible", timeout: 10000 });
  return confirm;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(30000);

  try {
    await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForTimeout(800);
    await page.getByLabel(/email or staff login/i).fill(EMAIL);
    await page.getByLabel(/^password$/i).fill(PASSWORD);
    await page.getByRole("button", { name: /^sign in$/i }).click();
    await page.waitForURL(/\/personal/, { timeout: 45000 });
    report.login = true;
    console.log("LOGIN", page.url());

    await openContact(page, ELIGIBLE_ID, "SoftDelete UI Eligible");
    await page.screenshot({ path: path.join(outDir, "02-eligible.png"), fullPage: true });

    const confirm = await openDeleteLocal(page);
    report.deleteConfirm = true;
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(outDir, "03-delete-confirm.png"), fullPage: true });
    await confirm.getByRole("button", { name: /delete/i }).click();
    report.deleteToast = await toastHas(page, /contact deleted|deleted/i);
    console.log("DELETE_TOAST", report.deleteToast);
    await page.waitForTimeout(1500);

    await page.goto(`${BASE}/personal/people/deleted`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);
    report.deletedList = (await page.getByTestId(`deleted-contact-${ELIGIBLE_ID}`).count()) > 0;
    console.log("DELETED_LIST", report.deletedList);
    await page.screenshot({ path: path.join(outDir, "05-deleted.png"), fullPage: true });
    if (!report.deletedList) throw new Error("Eligible contact missing from Deleted contacts");

    await page.getByTestId(`deleted-contact-restore-${ELIGIBLE_ID}`).click();
    const restoreConfirm = page.getByTestId("deleted-contact-restore-confirm");
    await restoreConfirm.waitFor({ state: "visible" });
    report.restoreConfirm = true;
    await page.screenshot({ path: path.join(outDir, "06-restore-confirm.png"), fullPage: true });
    await restoreConfirm.getByRole("button", { name: /restore/i }).click();
    report.restoreToast = await toastHas(page, /restored|restore/i);
    console.log("RESTORE_TOAST", report.restoreToast);
    await page.waitForTimeout(1200);

    // After restore, contact should reappear on People — open by id via SPA list refresh
    await page.goto(`${BASE}/personal/people`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1500);
    await openContact(page, ELIGIBLE_ID, "SoftDelete UI Eligible");
    report.originalIdPreserved = page.url().includes(ELIGIBLE_ID);
    report.restoredEligible = (await page.getByText(/SoftDelete UI Eligible/i).count()) > 0;
    console.log("RESTORED", report.restoredEligible, report.originalIdPreserved);
    await page.screenshot({ path: path.join(outDir, "07-restored.png"), fullPage: true });

    // Blocked contact: open from people by navigating after finding name, else direct
    await page.goto(`${BASE}/personal/people`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1200);
    await page.goto(`${BASE}/personal/people/${BLOCKED_ID}`, { waitUntil: "networkidle", timeout: 60000 });
    await page.getByTestId("person-detail-page").waitFor({ state: "visible", timeout: 20000 });
    const blocked = await openDeleteLocal(page);
    await page.waitForTimeout(2000);
    const blockedText = await blocked.innerText();
    report.blockedWarning =
      /outstanding|balance|settle|open record|financial|view.*record/i.test(blockedText);
    console.log("BLOCKED", report.blockedWarning);
    await page.screenshot({ path: path.join(outDir, "08-blocked.png"), fullPage: true });
    await blocked
      .getByRole("button", { name: /close|cancel/i })
      .first()
      .click()
      .catch(() => page.keyboard.press("Escape"));
    await page.goto(`${BASE}/personal/people/${BLOCKED_ID}`, { waitUntil: "networkidle", timeout: 60000 });
    report.financialIntact =
      page.url().includes(BLOCKED_ID) &&
      (await page.getByTestId("person-detail-page").count()) > 0;

    await openContact(page, ELIGIBLE_ID, "SoftDelete UI Eligible");
    const cleanup = await openDeleteLocal(page);
    await page.waitForTimeout(1200);
    await cleanup.getByRole("button", { name: /delete/i }).click();
    await toastHas(page, /deleted/i);
    report.cleanedUp = true;
  } catch (err) {
    report.blockers.push(String(err?.message || err));
    await page.screenshot({ path: path.join(outDir, "error.png"), fullPage: true }).catch(() => {});
    console.error("ERR", err);
  } finally {
    await browser.close();
  }

  const out = Object.entries(report)
    .map(([k, v]) => (typeof v === "object" ? `${k}=${JSON.stringify(v)}` : `${k}=${v}`))
    .join("\n");
  fs.writeFileSync(path.join(outDir, "report.txt"), out, "utf8");
  console.log(out);
  const ok =
    report.login &&
    report.deleteConfirm &&
    report.deleteToast &&
    report.deletedList &&
    report.restoreConfirm &&
    report.restoreToast &&
    report.originalIdPreserved &&
    report.restoredEligible &&
    report.blockedWarning &&
    report.financialIntact;
  process.exit(ok ? 0 : 1);
}

await main();

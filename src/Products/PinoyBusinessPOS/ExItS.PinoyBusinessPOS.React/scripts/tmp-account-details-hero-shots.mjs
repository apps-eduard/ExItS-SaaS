/**
 * Account Details hero screenshots — lent + owe on :2030 with live API.
 */
import { chromium, request } from "playwright";
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "tmp-utang-row-fix", "account-details-hero");
mkdirSync(outDir, { recursive: true });
const base = process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030";
const password =
  process.env.LOCAL_VALIDATION_SHARED_PASSWORD?.trim() ??
  execSync(
    "docker exec exits-local-validation-platform-api printenv LocalValidation__SharedPassword",
    { encoding: "utf8" },
  ).trim();

const api = await request.newContext({ baseURL: "http://127.0.0.1:5288" });
const identities = await (await api.get("/api/v1/platform/local-validation/quick-login-identities")).json();
const personal = identities.find(
  (i) => i.userId?.toLowerCase() === "74276446-b566-404e-8c77-eb8804d50c09",
);
const login = await api.post("/api/v1/platform/auth/login", {
  data: { usernameOrEmail: personal.email, password },
});
if (!login.ok()) throw new Error(`login ${login.status()} ${await login.text()}`);
const af = await (await api.get("/api/v1/platform/antiforgery/token")).json();
const select = await api.post("/api/v1/platform/auth/account-profiles/select", {
  data: { accountProfileId: personal.accountProfileId },
  headers: { [af.headerName ?? "X-XSRF-TOKEN"]: af.token },
});
if (!select.ok()) throw new Error(`profile select ${select.status()} ${await select.text()}`);
const lentRes = await api.get("/api/v1/personal/utang/relationships/lent");
const borrowedRes = await api.get("/api/v1/personal/utang/relationships/borrowed");
if (!lentRes.ok() || !borrowedRes.ok()) {
  throw new Error(`list failed lent=${lentRes.status()} borrowed=${borrowedRes.status()}`);
}
const lent = await lentRes.json();
const borrowed = await borrowedRes.json();
const storage = await api.storageState();
const host = new URL(base).hostname;

const browser = await chromium.launch();
const context = await browser.newContext();
await context.addCookies(
  storage.cookies.map((c) => ({ ...c, domain: host, path: "/" })),
);
const page = await context.newPage();
await page.setViewportSize({ width: 390, height: 844 });

async function shot(relId, name) {
  await page.goto(`${base}/personal/utang/relationships/${relId}`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-testid="utang-detail-hero-meta"]', { timeout: 30_000 });
  await page.screenshot({ path: path.join(outDir, name), fullPage: true });
  const text = await page.locator('[data-testid="utang-detail-hero-meta"]').innerText();
  return text.trim();
}

const lentId = lent[0]?.id;
const oweId = borrowed[0]?.id;
const results = {};
if (lentId) results.lentHero = await shot(lentId, "hero-lent-390.png");
if (oweId) results.oweHero = await shot(oweId, "hero-owe-390.png");
console.log(JSON.stringify({ outDir, results, lentId, oweId }, null, 2));
await browser.close();
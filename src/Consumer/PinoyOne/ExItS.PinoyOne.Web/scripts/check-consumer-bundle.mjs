/**
 * Pinoy One production bundle guard. Run after `npm run build`.
 *
 * Hard gates: no Business / POS page chunks, no DEV-only Design Studio or UI Standards code,
 * no offline outbox / IndexedDB / POS device code, on-demand chunks kept out of the PWA
 * precache, and the B1 interim entry JavaScript budget.
 * B1 proposed budgets are measured and reported; they are not yet gates.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

export const FORBIDDEN_CHUNK_NAME =
  /^(?:Sell|Inventory|Shift|Register|Purchas|Catalog|Branch|Expense|Return|Supplier|Warehouse|Operations|Manager|Cashier|Admin|UiStandards|ShadcnUiStandards|DesignStudio|PersonalConcepts)[A-Za-z]*-[\w-]+\.(?:js|css)$/;

export const FORBIDDEN_BUNDLE_MARKERS = [
  { marker: "ui-standards/shadcn", reason: "DEV-only Design Studio route" },
  { marker: "DesignStudio", reason: "DEV-only Design Studio code" },
  { marker: "personal-concepts", reason: "DEV-only Personal concepts playground" },
  { marker: "operations-shell", reason: "Business operations shell" },
  { marker: "org-ehg", reason: "Org EHG glass styles" },
  { marker: "indexedDB", reason: "offline IndexedDB storage" },
  { marker: "pos-session-grant", reason: "POS session grant" },
  { marker: "installation-device-id", reason: "POS installation device binding" },
  { marker: "pos-devices/authorize", reason: "POS device authorization" },
  { marker: "cashier-shifts", reason: "cashier shift API" },
  { marker: "/role/cashier", reason: "Business role route" },
  { marker: "offline-pin", reason: "offline PIN unlock" },
];

export const ON_DEMAND_PRECACHE_PATTERN =
  /assets\/(?:(?:fil|ceb|hil|ilo)-PH|xlsx|jspdf[^/"]*|html2canvas[^/"]*|index\.es|purify\.es|jsQR)-[^/"]+\.js/;

/** B1 budgets (consumer-performance/performance-budgets.md). */
export const BUDGETS = {
  entryJsGzipInterimKb: 400,
  entryJsGzipKb: 250,
  initialAssetsKb: 1536,
  entryCssKb: 250,
  entryCssGzipKb: 50,
  precacheKb: 3072,
};

const kb = (bytes) => Math.round((bytes / 1024) * 100) / 100;

function listFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

export function measureConsumerBundle(distDir) {
  const html = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+\.(?:js|css))"/g)].map(
    (m) => m[1],
  );
  const entryScript =
    html.match(/<script[^>]+type="module"[^>]+src="\/?(assets\/[^"]+\.js)"/)?.[1] ?? null;
  const entryCss = refs.filter((r) => r.endsWith(".css"));
  const read = (rel) => fs.readFileSync(path.join(distDir, rel));
  const size = (rel) => fs.statSync(path.join(distDir, rel)).size;

  const initialBytes = refs.reduce((sum, r) => sum + size(r), Buffer.byteLength(html));
  const entryJsGzip = entryScript ? zlib.gzipSync(read(entryScript)).length : 0;
  const entryCssBytes = entryCss.reduce((sum, r) => sum + size(r), 0);
  const entryCssGzip = entryCss.reduce((sum, r) => sum + zlib.gzipSync(read(r)).length, 0);

  const swFile = path.join(distDir, "sw.js");
  const sw = fs.existsSync(swFile) ? fs.readFileSync(swFile, "utf8") : "";
  const precacheUrls = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1]);
  const precacheBytes = precacheUrls.reduce((sum, url) => {
    const file = path.join(distDir, url);
    return fs.existsSync(file) ? sum + fs.statSync(file).size : sum;
  }, 0);

  const total = listFiles(distDir).reduce((sum, f) => sum + fs.statSync(f).size, 0);

  return {
    entryScript,
    entryCss,
    totalKb: kb(total),
    initialAssetsKb: kb(initialBytes),
    entryJsKb: entryScript ? kb(size(entryScript)) : 0,
    entryJsGzipKb: kb(entryJsGzip),
    entryCssKb: kb(entryCssBytes),
    entryCssGzipKb: kb(entryCssGzip),
    precacheEntries: precacheUrls.length,
    precacheKb: kb(precacheBytes),
    precacheUrls,
    hasServiceWorker: Boolean(sw),
  };
}

export function checkConsumerBundle(distDir) {
  const violations = [];
  if (!fs.existsSync(path.join(distDir, "index.html"))) {
    return {
      violations: [`${distDir}: no production build (run npm run build first)`],
      metrics: null,
      budgets: [],
    };
  }
  const assetsDir = path.join(distDir, "assets");
  const assets = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];

  for (const name of assets) {
    if (FORBIDDEN_CHUNK_NAME.test(name)) {
      violations.push(`assets/${name}: Business or DEV-only chunk in the production bundle`);
    }
    if (!/\.(?:js|css)$/.test(name)) continue;
    const text = fs.readFileSync(path.join(assetsDir, name), "utf8");
    for (const { marker, reason } of FORBIDDEN_BUNDLE_MARKERS) {
      if (text.includes(marker)) violations.push(`assets/${name}: ${reason} ("${marker}")`);
    }
  }

  const metrics = measureConsumerBundle(distDir);
  if (!metrics.hasServiceWorker) {
    violations.push("sw.js: service worker missing");
  }
  for (const url of metrics.precacheUrls) {
    if (ON_DEMAND_PRECACHE_PATTERN.test(url)) {
      violations.push(`sw.js: on-demand chunk ${url} must not be precached`);
    }
  }
  if (metrics.entryJsGzipKb > BUDGETS.entryJsGzipInterimKb) {
    violations.push(
      `entry JS gzip ${metrics.entryJsGzipKb} kB exceeds the B1 interim budget ${BUDGETS.entryJsGzipInterimKb} kB`,
    );
  }

  const budgets = [
    ["Entry JS gzip (proposed)", metrics.entryJsGzipKb, BUDGETS.entryJsGzipKb],
    ["Entry JS gzip (interim)", metrics.entryJsGzipKb, BUDGETS.entryJsGzipInterimKb],
    ["Initial HTML assets", metrics.initialAssetsKb, BUDGETS.initialAssetsKb],
    ["Entry CSS", metrics.entryCssKb, BUDGETS.entryCssKb],
    ["Entry CSS gzip", metrics.entryCssGzipKb, BUDGETS.entryCssGzipKb],
    ["PWA precache", metrics.precacheKb, BUDGETS.precacheKb],
  ].map(([name, actual, budget]) => ({
    name,
    actualKb: actual,
    budgetKb: budget,
    within: actual <= budget,
  }));

  return { violations, metrics, budgets };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const distArg = process.argv.find((a) => a.startsWith("--dist="));
  const jsonArg = process.argv.find((a) => a.startsWith("--json="));
  const distDir = distArg ? path.resolve(distArg.slice(7)) : path.join(appRoot, "dist");
  const result = checkConsumerBundle(distDir);
  if (result.metrics) {
    const { precacheUrls: _urls, ...summary } = result.metrics;
    console.log("Pinoy One bundle:", JSON.stringify(summary));
    for (const b of result.budgets) {
      console.log(
        `  ${b.within ? "within" : "OVER  "} ${b.name}: ${b.actualKb} kB (budget ${b.budgetKb} kB)`,
      );
    }
  }
  if (jsonArg) {
    fs.writeFileSync(path.resolve(jsonArg.slice(7)), JSON.stringify(result, null, 2));
  }
  if (result.violations.length) {
    console.error(`Pinoy One bundle guard: ${result.violations.length} violation(s)`);
    for (const v of result.violations) console.error(`  - ${v}`);
    process.exit(1);
  }
  console.log("Pinoy One bundle guard: OK");
}

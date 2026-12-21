// Stage B5 production bundle guard: run after `npm run build`.
// Fails when the built Business application contains Consumer (Pinoy One) screens or styles,
// the Personal install identity, or the DEV-only UI Standards playground.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const clientRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.resolve(clientRoot, process.argv[2] ?? "dist");

/** Markers that exist in the combined-client build and must be absent here. */
export const CONSUMER_BUNDLE_MARKERS = [
  "personal-home-page",
  "utang-money-page",
  "people-page",
  "merchant-shop-page",
  "public-store-landing",
  "store-landing",
  "pc-store",
  "personal-shell",
  "personal-sidebar",
  "personal-utang",
  "personal-commerce",
  "personal-crystal-screen",
  "linked-merchants",
  "subscription-checkout-page",
  "explore-pos",
  "manifest-personal",
  "[data-exits-experience=personal]",
  'data-exits-experience="personal"',
];

/** DEV-only UI Standards playground markers. */
export const PLAYGROUND_BUNDLE_MARKERS = [
  "ui-standards-org-ehg-section",
  "ui-standards-button-glass-section",
  "ui-standards-input-glass-section",
];

function listFiles(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}

if (!fs.existsSync(path.join(distDir, "index.html"))) {
  console.error(`verify-business-bundle: ${distDir} has no index.html. Run npm run build first.`);
  process.exit(1);
}

const failures = [];
const files = listFiles(distDir);
if (files.some((file) => path.basename(file) === "manifest-personal.webmanifest")) {
  failures.push("dist contains manifest-personal.webmanifest");
}

let js = 0;
let css = 0;
for (const file of files) {
  if (!/\.(js|css|html|webmanifest|json)$/.test(file)) continue;
  const text = fs.readFileSync(file, "utf8");
  if (file.endsWith(".js")) js += Buffer.byteLength(text);
  if (file.endsWith(".css")) css += Buffer.byteLength(text);
  const rel = path.relative(distDir, file).replaceAll("\\", "/");
  for (const marker of CONSUMER_BUNDLE_MARKERS) {
    if (text.includes(marker)) failures.push(`${rel}: Consumer marker "${marker}"`);
  }
  for (const marker of PLAYGROUND_BUNDLE_MARKERS) {
    if (text.includes(marker)) failures.push(`${rel}: DEV playground marker "${marker}"`);
  }
}

const kib = (bytes) => `${(bytes / 1024).toFixed(1)} KiB`;
if (failures.length > 0) {
  console.error("verify-business-bundle: FAILED");
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
console.log(`verify-business-bundle: OK (JS ${kib(js)}, CSS ${kib(css)}, ${files.length} files)`);

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Runtime caches Pinoy One may create. Everything else (API, auth, handoff) is NetworkOnly. */
export const ALLOWED_RUNTIME_CACHE_NAMES = ["pinoy-one-on-demand", "pinoy-one-static-fonts"];

/** Precache may hold only the static shell: built assets, icons, the page and the manifest. */
export const ALLOWED_PRECACHE_URL =
  /^(?:index\.html|manifest\.webmanifest|(?:icons\/)?[\w.-]+\.(?:png|svg|ico)|assets\/[\w.-]+\.(?:js|css|woff2?|png|svg))$/;

/** Response shapes that must never be cached by the service worker. */
const FORBIDDEN_RUNTIME_STRATEGIES = /\b(?:StaleWhileRevalidate|NetworkFirst)\b/;

export function validatePwa(distDir) {
  const failures = [];
  const fail = (message) => failures.push(message);
  const read = (fileName) => {
    try {
      return readFileSync(path.join(distDir, fileName), "utf8");
    } catch {
      fail(`Missing ${fileName}. Run npm run build before PWA validation.`);
      return null;
    }
  };

  if (existsSync(path.join(distDir, "manifest-personal.webmanifest"))) {
    fail("Pinoy One ships one manifest; manifest-personal.webmanifest must not be emitted.");
  }
  if (!existsSync(path.join(distDir, "icons", "apple-touch-icon.png"))) {
    fail("Missing apple-touch-icon.");
  }

  const manifestText = read("manifest.webmanifest");
  const manifest = manifestText ? JSON.parse(manifestText) : {};
  if (manifest.id !== "/?app=pinoy-one") {
    fail("Manifest id must be /?app=pinoy-one.");
  }
  if (manifest.name !== "Pinoy One" || manifest.short_name !== "Pinoy One") {
    fail("Manifest name and short_name must be Pinoy One.");
  }
  if (manifest.start_url !== "/personal/home") {
    fail("Manifest start_url must be /personal/home.");
  }
  if (manifest.scope !== "/") {
    fail("Manifest scope must be /.");
  }
  if (manifest.display !== "standalone") {
    fail("Manifest display must be standalone.");
  }
  if (manifest.theme_color !== "#0F766E") {
    fail("Manifest theme_color must be #0F766E.");
  }
  for (const icon of manifest.icons ?? []) {
    const iconPath = path.join(distDir, String(icon.src).replace(/^\//, ""));
    if (!existsSync(iconPath)) {
      fail(`Missing built icon ${icon.src}.`);
    }
  }

  const sw = read("sw.js");
  if (sw === null) {
    return failures;
  }
  if (!sw.includes("NetworkOnly")) {
    fail("Service worker must use NetworkOnly for API traffic.");
  }
  if (!sw.includes("/api/")) {
    fail("Service worker must mention /api/ NetworkOnly routing.");
  }
  const apiHandler = sw.match(
    /startsWith\("\/api\/"\)[\s\S]{0,180}?new [A-Za-z_$][\w$]*\.(NetworkOnly|CacheFirst|StaleWhileRevalidate)/,
  );
  if (!apiHandler || apiHandler[1] !== "NetworkOnly") {
    fail("Service worker must route /api/ with NetworkOnly.");
  }
  if (/BackgroundSyncPlugin|workbox-background-sync/.test(sw)) {
    fail("Background Sync is prohibited.");
  }
  if (/IndexedDB|idbKeyval|LocalStore|OPFS|sqlite/i.test(sw)) {
    fail("Financial browser stores are prohibited in the service worker.");
  }
  if (!/\/\(auth\|session\)\//.test(sw) && !/auth[\s\S]{0,160}NetworkOnly/.test(sw)) {
    fail("Service worker must keep auth/session traffic NetworkOnly.");
  }
  if (
    /registerRoute[\s\S]{0,240}(?:product-access|organizations|sales|payments)[\s\S]{0,80}(?:CacheFirst|StaleWhileRevalidate)/.test(
      sw,
    )
  ) {
    fail("Business API responses must not use a runtime cache.");
  }
  if (!/platform-api/.test(sw)) {
    fail("Service worker must mention /platform-api NetworkOnly routing.");
  }
  if (
    !/includes\("\/platform-api\/"\)[\s\S]{0,200}NetworkOnly/.test(sw) &&
    !/platform-api[\s\S]{0,200}NetworkOnly/.test(sw)
  ) {
    fail("Service worker must route /platform-api/ with NetworkOnly.");
  }
  if (!/pos-api/.test(sw)) {
    fail("Service worker must mention /pos-api NetworkOnly routing.");
  }
  if (
    !/includes\("\/pos-api\/"\)[\s\S]{0,200}NetworkOnly/.test(sw) &&
    !/pos-api[\s\S]{0,200}NetworkOnly/.test(sw)
  ) {
    fail("Service worker must route /pos-api/ with NetworkOnly.");
  }

  if (!sw.includes("pinoy-one")) {
    fail("Service worker caches must use the pinoy-one cache id.");
  }
  if (!/setCacheNameDetails\(\{prefix:"pinoy-one"\}\)/.test(sw)) {
    fail("Workbox caches must be prefixed pinoy-one (cacheId).");
  }
  for (const [, name] of sw.matchAll(/cacheName:"([^"]+)"/g)) {
    if (!ALLOWED_RUNTIME_CACHE_NAMES.includes(name)) {
      fail(`Runtime cache ${name} is not an allowed Pinoy One static cache.`);
    }
  }
  if (FORBIDDEN_RUNTIME_STRATEGIES.test(sw)) {
    fail("Runtime caching may only be NetworkOnly or CacheFirst for static assets.");
  }
  if (/cleanupOutdatedCaches/.test(sw)) {
    fail("cleanupOutdatedCaches deletes other applications' same-origin precaches.");
  }
  const navigationDenylist = sw.match(/denylist:\[([^\]]*)\]/)?.[1] ?? "";
  for (const prefix of ["api", "platform-api", "pos-api"]) {
    if (!navigationDenylist.includes(prefix)) {
      fail(`Navigation fallback must not answer /${prefix}/ requests.`);
    }
  }

  const precacheUrls = [...sw.matchAll(/url:"([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const url of precacheUrls) {
    if (seen.has(url)) {
      fail(`Precache lists ${url} more than once.`);
    }
    seen.add(url);
    if (!ALLOWED_PRECACHE_URL.test(url)) {
      fail(`Precache entry ${url} is not part of the static Pinoy One shell.`);
    }
    if (/(?:^|\/)(?:api|platform-api|pos-api|auth|session)\//i.test(url) || /ticket/i.test(url)) {
      fail(`Precache entry ${url} looks like an API, session or handoff response.`);
    }
  }
  if (/url:"assets\/(?:(?:fil|ceb|hil|ilo)-PH|xlsx|jspdf|html2canvas)[^"]*"/.test(sw)) {
    fail("On-demand locale and export chunks must not be precached.");
  }

  return failures;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const failures = validatePwa(path.join(rootDir, "dist"));
  if (failures.length) {
    for (const message of failures) process.stderr.write(`${message}\n`);
    process.exit(1);
  }
  process.stdout.write("PWA validation passed.\n");
}

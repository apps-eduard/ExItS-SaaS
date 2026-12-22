import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function read(fileName) {
  try {
    return readFileSync(path.join(distDir, fileName), "utf8");
  } catch {
    fail(`Missing ${fileName}. Run npm run build before PWA validation.`);
  }
}

if (existsSync(path.join(distDir, "manifest-personal.webmanifest"))) {
  fail("Pinoy Business POS must not ship the Consumer Personal manifest.");
}
if (!existsSync(path.join(distDir, "icons", "apple-touch-icon.png"))) {
  fail("Missing apple-touch-icon.");
}

const manifest = JSON.parse(read("manifest.webmanifest"));
if (manifest.name !== "Pinoy Business POS") {
  fail("Manifest name must be Pinoy Business POS.");
}
if (manifest.short_name !== "ExItS POS") {
  fail("Manifest short_name must be ExItS POS.");
}
if (manifest.start_url !== "/") {
  fail("Manifest start_url must be /.");
}
if (manifest.display !== "standalone") {
  fail("Manifest display must be standalone.");
}
if (manifest.theme_color !== "#166534") {
  fail("Manifest theme_color must be #166534.");
}
// B6: existing installs derived their id from start_url "/". Changing it creates a second app.
if (manifest.id !== "/") {
  fail("Manifest id must stay / to preserve the installed POS app identity.");
}
if (manifest.scope !== "/") {
  fail("Manifest scope must be /.");
}

for (const icon of manifest.icons ?? []) {
  const iconPath = path.join(distDir, String(icon.src).replace(/^\//, ""));
  if (!existsSync(iconPath)) {
    fail(`Missing built icon ${icon.src}.`);
  }
}

const sw = read("sw.js");
if (!sw.includes("NetworkOnly")) {
  fail("Service worker must use NetworkOnly for API traffic.");
}
if (!sw.includes("/api/")) {
  fail("Service worker must mention /api/ NetworkOnly routing.");
}
const apiHandler = sw.match(
  /startsWith\("\/api\/"\)[\s\S]{0,180}?new e\.(NetworkOnly|CacheFirst|StaleWhileRevalidate)/,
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

// B6 cache namespace: every Workbox cache this worker creates is prefixed `exits-pos-`, so the
// POS cleanup can tell its caches from another application's.
if (!/setCacheNameDetails\(\{prefix:"exits-pos"\}\)/.test(sw)) {
  fail('Service worker must set the Workbox cacheId "exits-pos".');
}
// Workbox's cleanupOutdatedCaches deletes any "-precache-" cache containing the scope URL,
// including another application's on a shared origin. The POS add-on removes only its own.
if (/cleanupOutdatedCaches\(\)/.test(sw)) {
  fail("Service worker must not use Workbox cleanupOutdatedCaches (it is not scoped to POS).");
}
if (!/importScripts\("sw-pos-legacy-cache-cleanup\.js"\)/.test(sw)) {
  fail("Service worker must import the POS legacy cache cleanup add-on.");
}
const cleanupAddOn = path.join(distDir, "sw-pos-legacy-cache-cleanup.js");
if (!existsSync(cleanupAddOn)) {
  fail("dist/sw-pos-legacy-cache-cleanup.js is missing.");
}
const cleanupSource = readFileSync(cleanupAddOn, "utf8");
if (
  !cleanupSource.includes('"workbox-precache-v2-" + scope') ||
  !cleanupSource.includes("legacy.includes(name)")
) {
  fail("POS legacy cache cleanup must delete only the default-named caches for its own scope.");
}
// Only the font cache may use a caching strategy; every other route stays NetworkOnly.
const cachingRoutes = sw.match(/new e\.(CacheFirst|StaleWhileRevalidate|NetworkFirst)\(/g) ?? [];
if (cachingRoutes.length !== 1 || !/cacheName:"pos-static-fonts"/.test(sw)) {
  fail("Only the pos-static-fonts route may use a runtime cache.");
}
if (/skipWaiting\(\)\s*[,;]/.test(sw) && !/addEventListener\("message"/.test(sw)) {
  fail("Service worker must wait for the user to apply an update.");
}
if (/clients\.claim\(\)/.test(sw)) {
  fail("Service worker must not claim clients mid-session.");
}

process.stdout.write("PWA validation passed.\n");

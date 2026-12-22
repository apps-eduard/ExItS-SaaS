import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { validatePwa } from "./validate-pwa.mjs";

const temps = [];

const PRECACHE =
  '{url:"index.html",revision:"1"},{url:"icon-192.png",revision:"2"},{url:"icons/apple-touch-icon.png",revision:"3"},{url:"assets/index-abc.js",revision:null},{url:"manifest.webmanifest",revision:"4"}';

/** Mirrors the routing section vite-plugin-pwa generates for Pinoy One. */
const ROUTES =
  's.registerRoute(new s.NavigationRoute(s.createHandlerBoundToURL("index.html"),{denylist:[/^\\/api\\//,/\\/platform-api\\//,/\\/pos-api\\//]})),' +
  's.registerRoute(({url:s})=>!s.pathname.includes("/auth/external/")&&(s.pathname.startsWith("/api/")||s.pathname.includes("/platform-api/")||s.pathname.includes("/pos-api/")||/\\/(auth|session)\\//i.test(s.pathname)),new s.NetworkOnly,"GET"),' +
  's.registerRoute(/\\/assets\\/(?:xlsx)-[^/]+\\.js$/,new s.CacheFirst({cacheName:"pinoy-one-on-demand"}),"GET"),' +
  's.registerRoute(/^https:\\/\\/fonts\\.(?:googleapis|gstatic)\\.com\\/.*/i,new s.CacheFirst({cacheName:"pinoy-one-static-fonts"}),"GET")';

function sw({ precache = PRECACHE, routes = ROUTES, prefix = "pinoy-one", setup = "" } = {}) {
  return `define(["./workbox-1"],function(s){s.setCacheNameDetails({prefix:"${prefix}"}),s.precacheAndRoute([${precache}],{}),${setup}${routes}});`;
}

function write(root, rel, text) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

function fixtureDist(swText = sw()) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pinoy-one-pwa-"));
  temps.push(root);
  write(
    root,
    "manifest.webmanifest",
    JSON.stringify({
      id: "/?app=pinoy-one",
      name: "Pinoy One",
      short_name: "Pinoy One",
      start_url: "/personal/home",
      scope: "/",
      display: "standalone",
      theme_color: "#0F766E",
      icons: [{ src: "icon-192.png" }],
    }),
  );
  write(root, "icon-192.png", "png");
  write(root, "icons/apple-touch-icon.png", "png");
  write(root, "sw.js", swText);
  return root;
}

afterEach(() => {
  for (const dir of temps.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("Pinoy One PWA validation", () => {
  it("accepts the Pinoy One shell, its owned caches and NetworkOnly API routing", () => {
    expect(validatePwa(fixtureDist())).toEqual([]);
  });

  it("rejects a runtime cache that does not belong to Pinoy One", () => {
    const routes = ROUTES.replace("pinoy-one-static-fonts", "pos-offline-cache");
    expect(validatePwa(fixtureDist(sw({ routes }))).join("\n")).toContain(
      "Runtime cache pos-offline-cache is not an allowed Pinoy One static cache",
    );
  });

  it("rejects caching strategies that would store API or private responses", () => {
    const routes = `${ROUTES},s.registerRoute(/\\/me\\//,new s.StaleWhileRevalidate({cacheName:"pinoy-one-on-demand"}),"GET")`;
    expect(validatePwa(fixtureDist(sw({ routes }))).join("\n")).toContain(
      "Runtime caching may only be NetworkOnly or CacheFirst",
    );
  });

  it("rejects a cache prefix other than pinoy-one", () => {
    expect(validatePwa(fixtureDist(sw({ prefix: "exits-pos" }))).join("\n")).toContain(
      "Workbox caches must be prefixed pinoy-one",
    );
  });

  it("rejects Workbox's outdated-cache sweep, which deletes other applications' precaches", () => {
    expect(
      validatePwa(fixtureDist(sw({ setup: "s.cleanupOutdatedCaches()," }))).join("\n"),
    ).toContain("cleanupOutdatedCaches deletes other applications' same-origin precaches");
  });

  it("rejects a navigation fallback that would answer API requests", () => {
    const routes = ROUTES.replace(",/\\/pos-api\\//", "");
    expect(validatePwa(fixtureDist(sw({ routes }))).join("\n")).toContain(
      "Navigation fallback must not answer /pos-api/ requests",
    );
  });

  it("rejects duplicate, API, handoff and non-shell precache entries", () => {
    const precache = `${PRECACHE},{url:"index.html",revision:"1"},{url:"platform-api/api/v1/platform/auth/me",revision:"5"},{url:"session/establish?ticket=abc",revision:"6"},{url:"data/orders.json",revision:"7"}`;
    const failures = validatePwa(fixtureDist(sw({ precache }))).join("\n");
    expect(failures).toContain("Precache lists index.html more than once");
    expect(failures).toContain("platform-api/api/v1/platform/auth/me looks like an API");
    expect(failures).toContain(
      "session/establish?ticket=abc looks like an API, session or handoff",
    );
    expect(failures).toContain("data/orders.json is not part of the static Pinoy One shell");
  });

  it("rejects background sync and browser databases in the worker", () => {
    const routes = `${ROUTES},new s.BackgroundSyncPlugin("queue"),indexedDB.open("x")`;
    const failures = validatePwa(fixtureDist(sw({ routes }))).join("\n");
    expect(failures).toContain("Background Sync is prohibited");
    expect(failures).toContain("Financial browser stores are prohibited");
  });
});

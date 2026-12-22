import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";
import {
  PINOY_ONE_DEV_HOST,
  PINOY_ONE_DEV_PORT,
  PINOY_ONE_PREVIEW_PORT,
  resolvePinoyOneAllowedHosts,
} from "./vite.pinoy-one-host";
import { createPlatformApiProxy } from "./vite.platform-api-proxy";
import { createPosApiProxy } from "./vite.pos-api-proxy";
import { blockServiceWorkerScriptsInDev } from "./vite.block-sw-in-dev";
import { createDevPortHealthPlugin } from "./vite.dev-port-health";
import { createLvSupervisorProxy } from "./vite.lv-supervisor-proxy";
import {
  createPwaManifest,
  PWA_CACHE_PREFIX,
  PWA_ON_DEMAND_ASSET_GLOBS,
  PWA_ON_DEMAND_ASSET_PATTERN,
} from "./src/pwa/pwa-manifest";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Build identity for runtime verification (dev / e2e). Not a secret.
 * Production assets omit git SHA unless VITE_PINOY_ONE_BUILD_SHA or VITE_PINOY_ONE_EXPOSE_GIT_SHA=1.
 */
function resolveBuildSha(mode: string): string {
  const fromEnv = process.env.VITE_PINOY_ONE_BUILD_SHA?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  if (mode === "production" && process.env.VITE_PINOY_ONE_EXPOSE_GIT_SHA !== "1") {
    return mode;
  }
  try {
    return execSync("git rev-parse HEAD", {
      cwd: rootDir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "unknown";
  }
}

const apiProxy = () => ({
  ...createPlatformApiProxy(),
  ...createPosApiProxy(),
  ...createLvSupervisorProxy(),
});

export default defineConfig(({ mode }) => ({
  define: {
    "import.meta.env.VITE_PINOY_ONE_BUILD_SHA": JSON.stringify(resolveBuildSha(mode)),
  },
  plugins: [
    react(),
    tailwindcss(),
    blockServiceWorkerScriptsInDev(),
    createDevPortHealthPlugin(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      filename: "sw.js",
      // Icons are precached once by globPatterns; listing them again duplicates precache entries.
      includeManifestIcons: false,
      manifest: createPwaManifest(),
      devOptions: {
        enabled: false,
      },
      workbox: {
        cacheId: PWA_CACHE_PREFIX,
        // Workbox's outdated-cache sweep deletes any same-origin "-precache-" cache under this scope,
        // including other applications' caches. Activation already prunes stale Pinoy One entries.
        cleanupOutdatedCaches: false,
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        // Pinoy One is online-only. Chunks that only load on demand stay out of the install precache.
        globIgnores: PWA_ON_DEMAND_ASSET_GLOBS,
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/^\/api\//, /\/platform-api\//, /\/pos-api\//],
        runtimeCaching: [
          {
            // Google's browser callback must stay outside the service worker.
            // An intercepted navigation replays the callback without the correlation cookie.
            urlPattern: ({ url }) =>
              !url.pathname.includes("/auth/external/") &&
              (url.pathname.startsWith("/api/") ||
                url.pathname.includes("/platform-api/") ||
                url.pathname.includes("/pos-api/") ||
                /\/(auth|session)\//i.test(url.pathname)),
            handler: "NetworkOnly",
          },
          {
            urlPattern: PWA_ON_DEMAND_ASSET_PATTERN,
            handler: "CacheFirst",
            options: {
              cacheName: `${PWA_CACHE_PREFIX}-on-demand`,
              expiration: {
                maxEntries: 24,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: `${PWA_CACHE_PREFIX}-static-fonts`,
              expiration: {
                maxEntries: 16,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    // Prevent eager modulepreload of heavy async-only vendors (pdf/charts/xlsx).
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter(
          (dep) =>
            !/vendor-(?:pdf|charts|xlsx|jsqr)/i.test(dep) &&
            !/(?:jspdf|recharts|xlsx|jsqr|html2canvas|canvg)/i.test(dep),
        );
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replaceAll("\\", "/");
          if (normalized.includes("/src/i18n/locales/")) {
            return undefined;
          }
          if (!normalized.includes("node_modules")) {
            return undefined;
          }
          // Heavy libs stay inside the async importers that load them.
          if (
            normalized.includes("/recharts/") ||
            normalized.includes("/d3-") ||
            normalized.includes("/victory-vendor/") ||
            normalized.includes("/xlsx/") ||
            normalized.includes("/jspdf/") ||
            normalized.includes("/jspdf-autotable/") ||
            normalized.includes("/html2canvas/") ||
            normalized.includes("/canvg/") ||
            normalized.includes("/jsqr/")
          ) {
            return undefined;
          }
          if (
            /\/node_modules\/react-dom\//.test(normalized) ||
            /\/node_modules\/react\//.test(normalized) ||
            /\/node_modules\/scheduler\//.test(normalized)
          ) {
            return "vendor-react";
          }
          if (normalized.includes("/lucide-react/")) {
            return "vendor-icons";
          }
          if (
            normalized.includes("/framer-motion/") ||
            normalized.includes("/motion-dom/") ||
            normalized.includes("/motion/")
          ) {
            return "vendor-motion";
          }
          return undefined;
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "src"),
    },
    extensions: [".mjs", ".mts", ".ts", ".tsx", ".jsx", ".js", ".json"],
  },
  server: {
    host: "127.0.0.1",
    port: PINOY_ONE_DEV_PORT,
    strictPort: true,
    open: false,
    origin: `http://${PINOY_ONE_DEV_HOST}:${PINOY_ONE_DEV_PORT}`,
    allowedHosts: resolvePinoyOneAllowedHosts(),
    proxy: apiProxy(),
  },
  preview: {
    host: "127.0.0.1",
    port: PINOY_ONE_PREVIEW_PORT,
    strictPort: true,
    allowedHosts: resolvePinoyOneAllowedHosts(),
    proxy: apiProxy(),
  },
}));

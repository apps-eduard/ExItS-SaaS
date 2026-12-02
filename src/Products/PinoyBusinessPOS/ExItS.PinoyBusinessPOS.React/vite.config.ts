import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";
import { createPlatformApiProxy } from "./vite.platform-api-proxy";
import { createPosApiProxy } from "./vite.pos-api-proxy";
import { blockServiceWorkerScriptsInDev } from "./vite.block-sw-in-dev";
import { createDevPortHealthPlugin } from "./vite.dev-port-health";
import { createLvSupervisorProxy } from "./vite.lv-supervisor-proxy";
import { createSelectGlobalDefaultPlugin } from "./vite.select-global-default";
import { createPwaManifest } from "./src/pwa/pwa-manifest";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Build identity for runtime verification (dev / e2e). Not a secret.
 * Production assets omit git SHA unless VITE_POS_BUILD_SHA or VITE_POS_EXPOSE_GIT_SHA=1.
 */
function resolvePosBuildSha(mode: string): string {
  const fromEnv = process.env.VITE_POS_BUILD_SHA?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  if (mode === "production" && process.env.VITE_POS_EXPOSE_GIT_SHA !== "1") {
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

export default defineConfig(({ mode }) => ({
  define: {
    "import.meta.env.VITE_POS_BUILD_SHA": JSON.stringify(resolvePosBuildSha(mode)),
  },
  plugins: [
    react(),
    tailwindcss(),
    createSelectGlobalDefaultPlugin(rootDir),
    blockServiceWorkerScriptsInDev(),
    createDevPortHealthPlugin(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      filename: "sw.js",
      includeAssets: [
        "icon-192.png",
        "icon-512.png",
        "icon-192-maskable.png",
        "icon-512-maskable.png",
      ],
      manifest: createPwaManifest(),
      devOptions: {
        enabled: false,
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest,woff,woff2}"],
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
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "pos-static-fonts",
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
            !/(?:jspdf|recharts|xlsx|jsqr|html2canvas|canvg|leaflet)/i.test(dep),
        );
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replaceAll("\\", "/");
          // Locale catalogs stay on async chunks (never merge into one eager bundle).
          if (normalized.includes("/src/i18n/locales/")) {
            return undefined;
          }
          if (!normalized.includes("node_modules")) {
            return undefined;
          }
          // Heavy libs: do NOT manualChunk — keep them inside the async importers
          // that load them. Named vendor-* chunks were sync-imported + modulepreloaded
          // by the entry and re-downloaded PDF/charts on /sign-in.
          if (
            normalized.includes("/recharts/") ||
            normalized.includes("/d3-") ||
            normalized.includes("/victory-vendor/") ||
            normalized.includes("/xlsx/") ||
            normalized.includes("/jspdf/") ||
            normalized.includes("/jspdf-autotable/") ||
            normalized.includes("/html2canvas/") ||
            normalized.includes("/canvg/") ||
            normalized.includes("/jsqr/") ||
            normalized.includes("/leaflet/") ||
            normalized.includes("/react-leaflet/")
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
    // Prefer TypeScript sources when a stale sibling `.js` exists next to `.tsx`/`.ts`.
    // Vite's default puts `.js` before `.tsx`, so local emit leftovers silently win.
    extensions: [".mjs", ".mts", ".ts", ".tsx", ".jsx", ".js", ".json"],
  },
  server: {
    host: "127.0.0.1",
    port: 5177,
    strictPort: true,
    // Android emulator reaches the host loopback as 10.0.2.2; allow that Host header.
    // POS_DEV_PUBLIC_HOST adds Tailscale/LAN PublicHost for Local Validation.
    allowedHosts: [
      "127.0.0.1",
      "localhost",
      "10.0.2.2",
      ...(process.env.POS_DEV_PUBLIC_HOST
        ? [process.env.POS_DEV_PUBLIC_HOST.trim()].filter(Boolean)
        : []),
    ],
    proxy: {
      ...createPlatformApiProxy(),
      ...createPosApiProxy(),
      ...createLvSupervisorProxy(),
    },
  },
  preview: {
    host: "127.0.0.1",
    port: 4177,
    strictPort: true,
    allowedHosts: [
      "127.0.0.1",
      "localhost",
      "10.0.2.2",
      ...(process.env.POS_DEV_PUBLIC_HOST
        ? [process.env.POS_DEV_PUBLIC_HOST.trim()].filter(Boolean)
        : []),
    ],
    proxy: {
      ...createPlatformApiProxy(),
      ...createPosApiProxy(),
      ...createLvSupervisorProxy(),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    fileParallelism: false,
    include: [
      "src/**/*.test.ts",
      "src/**/*.test.tsx",
      "vite.platform-api-proxy.test.ts",
      "vite.pos-api-proxy.test.ts",
      "vite.proxy-cookie.test.ts",
      "vite.block-sw-in-dev.test.ts",
      "vite.dev-port-health.test.ts",
      "vite.lv-supervisor-proxy.test.ts",
      "scripts/emulator-port-forward.test.mjs",
    ],
  },
}));

import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
      "virtual:pwa-register": path.resolve(rootDir, "./src/pwa/register-sw.mock.ts"),
      "virtual:pwa-register/react": path.resolve(rootDir, "./src/pwa/register-sw.mock.ts"),
    },
    // Prefer TypeScript sources when a stale sibling `.js` exists next to `.tsx`/`.ts`.
    extensions: [".mjs", ".mts", ".ts", ".tsx", ".jsx", ".js", ".json"],
  },
  test: {
    environment: "jsdom",
    globals: false,
    setupFiles: ["./src/test/setup.ts"],
    fileParallelism: false,
    include: ["src/**/*.test.ts", "src/**/*.test.tsx", "vite.*.test.ts", "scripts/**/*.test.mjs"],
  },
});

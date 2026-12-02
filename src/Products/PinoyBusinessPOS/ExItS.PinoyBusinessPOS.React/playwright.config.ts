import { defineConfig, devices } from "@playwright/test";

/**
 * Default E2E — routine verification against the live ExItS-Shadcn Vite server (:2030).
 *
 * - Bundled Playwright Chromium, headless (set PW_HEADED=1 for interactive debug).
 * - Does not start a server (reuse :2030; never spawn duplicates).
 * - Production preview (:4177): `playwright.preview.config.ts` / `npm run test:e2e:preview`.
 * - Preserve auth mocks via e2e/mock-bound-session.ts (unchanged).
 */
const headed = process.env.PW_HEADED === "1" || process.env.PW_HEADED === "true";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:2030",
    headless: !headed,
    trace: "on-first-retry",
    // Bundled Chromium only — do not set channel/executablePath to system Chrome.
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});

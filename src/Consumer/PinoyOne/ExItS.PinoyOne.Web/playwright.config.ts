import { defineConfig, devices } from "@playwright/test";
import { PINOY_ONE_PREVIEW_PORT } from "./vite.pinoy-one-host";

/**
 * Pinoy One E2E against the production preview (`npm run build` first). Platform and POS APIs are
 * Playwright route mocks with synthetic identities; these runs are mocked verification, not live API
 * verification. Set PLAYWRIGHT_BASE_URL to reuse a preview that is already running.
 */
const headed = process.env.PW_HEADED === "1" || process.env.PW_HEADED === "true";
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PINOY_ONE_PREVIEW_PORT}`;

export default defineConfig({
  testDir: "./e2e",
  // Service-worker suites run with playwright.pwa.config.ts.
  testIgnore: ["**/pwa/**"],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  outputDir: "test-results/playwright",
  use: {
    baseURL,
    headless: !headed,
    serviceWorkers: "block",
    trace: "on-first-retry",
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "npm run preview",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});

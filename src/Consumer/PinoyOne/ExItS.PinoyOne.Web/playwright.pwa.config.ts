import { defineConfig, devices } from "@playwright/test";

/**
 * Pinoy One service-worker E2E against the production build (`npm run build` first). Unlike
 * playwright.config.ts, service workers are allowed. A loopback server in e2e/pwa/support serves
 * `dist` and synthetic Platform/POS responses, because worker-forwarded requests bypass route mocks.
 * Mocked verification, not live API verification.
 */
export default defineConfig({
  testDir: "./e2e/pwa",
  globalSetup: "./e2e/pwa/support/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  timeout: 120_000,
  outputDir: "test-results/playwright-pwa",
  use: {
    baseURL: `http://127.0.0.1:${process.env.PINOY_ONE_PWA_E2E_PORT ?? 4135}`,
    headless: !(process.env.PW_HEADED === "1" || process.env.PW_HEADED === "true"),
    serviceWorkers: "allow",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});

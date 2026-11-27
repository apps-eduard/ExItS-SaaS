import { defineConfig, devices } from "@playwright/test";

/** Local DEV server screenshots for `/personal/home-fintech` (route is DEV-only). */
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/personal-home-fintech.spec.ts",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:2030",
    trace: "off",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});

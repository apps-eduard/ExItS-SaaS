import { defineConfig, devices } from "@playwright/test";

/**
 * Runs against the live ExItS-Shadcn Vite server on :2030.
 * Bundled Chromium headless — never system Chrome (`channel: "chrome"`).
 * Does not start a production preview build or duplicate :2030.
 */
const headed = process.env.PW_HEADED === "1" || process.env.PW_HEADED === "true";

export default defineConfig({
  testDir: "./e2e",
  testMatch: [
    "**/shadcn-premium-concepts.spec.ts",
    "**/enterprise-table.spec.ts",
    "**/enterprise-table-v2.spec.ts",
    "**/enterprise-table-v3.spec.ts",
    "**/studio-tables-live.spec.ts",
    "**/enterprise-table-footer-responsive.spec.ts",
    "**/enterprise-table-footer-heights.spec.ts",
    "**/enterprise-table-v4.spec.ts",
    "**/studio-pickers.spec.ts",
    "**/studio-date-picker-v2.spec.ts",
    "**/studio-date-range-v3.spec.ts",
    "**/studio-time-wheel-v2.spec.ts",
    "**/studio-time-wheel-v3.spec.ts",
    "**/studio-time-wheel-v4.spec.ts",
    "**/studio-time-wheel-v5.spec.ts",
    "**/studio-time-wheel-v51.spec.ts",
    "**/studio-mobile-nav-v2.spec.ts",
    "**/studio-semantic-colors.spec.ts",
    "**/studio-tables-mobile-geometry.spec.ts",
    "**/studio-dark-contrast.spec.ts",
    "**/studio-radix-overlays.spec.ts",
    "**/studio-animate-ui-controls.spec.ts",
    "**/studio-button-animations.spec.ts",
    "**/studio-card-animations.spec.ts",
    "**/studio-input-focus-animations.spec.ts",
    "**/studio-unified-playground-visual.spec.ts",
    "**/studio-components-submenu.spec.ts",
    "**/ui-standards-appearance.spec.ts",
    "**/personal-home-v2.spec.ts",
    "**/personal-home-v2-todo-tabs.spec.ts",
    "**/personal-home-v2-theme-toggler.spec.ts",
    "**/_agent-todo-delete-lifecycle.spec.ts",
    "**/_agent-stores-responsive-records.spec.ts",
    "**/_agent-stores-more-actions.spec.ts",
    "**/_agent-shop-catalog-modernize.spec.ts",
    "**/_agent-tab-overflow-active.spec.ts",
    "**/_agent-toast-animate-ui.spec.ts",
    "**/_agent-deleted-contacts-restore.spec.ts",
  ],
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  timeout: 90_000,
  use: {
    baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
    headless: !headed,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});


/**
 * One-off visual capture for Personal Home KPI premium compact refinement.
 * Viewports: 375, 390, 768 (refined) + 1024 (desktop unchanged proof).
 * Light + dark. Not part of the permanent e2e suite.
 */
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

const OUT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "_agent-screenshots");

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown) {
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installHomeMocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 12,
        activeRelationshipCount: 5,
        totalLentBalance: 128450.75,
        totalBorrowedBalance: 98765.5,
        pendingConfirmationCount: 1,
        sharedWithMeLentBalance: 15420.25,
        sharedWithMeBorrowedBalance: 8320,
        sharedWithMeActiveCount: 3,
      });
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function setThemePrimary(page: Page, theme: "light" | "dark", primary: string) {
  await page.evaluate(
    ({ nextTheme, nextPrimary }) => {
      document.documentElement.setAttribute("data-theme", nextTheme);
      document.documentElement.setAttribute("data-primary", nextPrimary);
      document.documentElement.setAttribute("data-accent", nextPrimary);
    },
    { nextTheme: theme, nextPrimary: primary },
  );
}

test("capture Personal Home KPI premium compact (mobile/tablet + desktop proof)", async ({
  page,
}) => {
  await mockPersonalSession(page);
  await installHomeMocks(page);
  await signInAsPersonal(page);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  await clientNavigate(page, "/personal");
  await expect(page.getByTestId("personal-home-page")).toBeVisible({ timeout: 15000 });
  await expect(page.getByTestId("personal-home-kpi-strip")).toBeVisible();

  const shots: Array<[number, number, "light" | "dark", string]> = [
    [375, 812, "light", "blue"],
    [375, 812, "dark", "violet"],
    [390, 844, "light", "blue"],
    [390, 844, "dark", "violet"],
    [768, 1024, "light", "green"],
    [768, 1024, "dark", "violet"],
    [1024, 900, "light", "green"],
    [1024, 900, "dark", "green"],
  ];

  for (const [width, height, theme, primary] of shots) {
    await page.setViewportSize({ width, height });
    await setThemePrimary(page, theme, primary);
    await expect(page.getByTestId("personal-home-kpi-strip-shell")).toBeVisible();

    const shell = page.getByTestId("personal-home-kpi-strip-shell");
    await shell.screenshot({
      path: path.join(OUT_DIR, `v1-home-kpi-premium-${width}-${theme}-${primary}-strip.png`),
    });

    await page.screenshot({
      path: path.join(OUT_DIR, `v1-home-kpi-premium-${width}-${theme}-${primary}.png`),
      fullPage: false,
    });
  }

  // Desktop protection + compact refinement proof (computed styles).
  const card = page.getByTestId("personal-home-kpi-my-record-lent");
  const chip = card.locator(".personal-home-kpi-card__chip");
  const controls = page.locator(".personal-home-kpi-strip__controls");

  await page.setViewportSize({ width: 375, height: 812 });
  const mobile = await page.evaluate(() => {
    const c = document.querySelector<HTMLElement>('[data-testid="personal-home-kpi-my-record-lent"]');
    const chipEl = c?.querySelector<HTMLElement>(".personal-home-kpi-card__chip");
    const controlsEl = document.querySelector<HTMLElement>(".personal-home-kpi-strip__controls");
    const strip = document.querySelector<HTMLElement>(".personal-home-kpi-strip");
    if (!c || !chipEl || !controlsEl || !strip) {
      return null;
    }
    const cs = getComputedStyle(c);
    const chipCs = getComputedStyle(chipEl);
    const controlsCs = getComputedStyle(controlsEl);
    const stripCs = getComputedStyle(strip);
    return {
      minHeight: cs.minHeight,
      paddingTop: cs.paddingTop,
      chipRadius: chipCs.borderRadius,
      controlsDisplay: controlsCs.display,
      controlsColumns: controlsCs.gridTemplateColumns,
      stripColumns: stripCs.gridTemplateColumns,
    };
  });
  expect(mobile).not.toBeNull();
  expect(Number.parseFloat(mobile!.minHeight)).toBeGreaterThanOrEqual(100);
  // Soft square / squircle (0.65rem), not circular.
  expect(mobile!.chipRadius).not.toMatch(/50%|999px|9999px|1e\+?\d+px/);
  expect(Number.parseFloat(mobile!.chipRadius)).toBeGreaterThan(8);
  expect(Number.parseFloat(mobile!.chipRadius)).toBeLessThan(14);
  expect(mobile!.controlsDisplay).toBe("grid");
  expect(mobile!.stripColumns.split(" ").filter(Boolean).length).toBe(2);

  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(card).toBeVisible();
  await expect(chip).toBeVisible();
  await expect(controls).toBeVisible();
  const desktop = await page.evaluate(() => {
    const c = document.querySelector<HTMLElement>('[data-testid="personal-home-kpi-my-record-lent"]');
    const chipEl = c?.querySelector<HTMLElement>(".personal-home-kpi-card__chip");
    const controlsEl = document.querySelector<HTMLElement>(".personal-home-kpi-strip__controls");
    const strip = document.querySelector<HTMLElement>(".personal-home-kpi-strip");
    if (!c || !chipEl || !controlsEl || !strip) {
      return null;
    }
    const cs = getComputedStyle(c);
    const chipCs = getComputedStyle(chipEl);
    const controlsCs = getComputedStyle(controlsEl);
    const stripCs = getComputedStyle(strip);
    return {
      minHeight: cs.minHeight,
      chipRadius: chipCs.borderRadius,
      controlsDisplay: controlsCs.display,
      stripColumns: stripCs.gridTemplateColumns,
    };
  });
  expect(desktop).not.toBeNull();
  // Desktop keeps base soft-square chip radius (0.65rem), not circular.
  expect(desktop!.chipRadius).not.toMatch(/50%|999px/);
  expect(Number.parseFloat(desktop!.chipRadius)).toBeGreaterThan(8);
  expect(Number.parseFloat(desktop!.chipRadius)).toBeLessThan(14);
  expect(desktop!.controlsDisplay).toBe("flex");
  expect(desktop!.stripColumns.split(" ").filter(Boolean).length).toBe(4);
  // Compact min-height must not leak to desktop (base 5.75rem = 92px).
  expect(Number.parseFloat(desktop!.minHeight)).toBeLessThan(100);
});

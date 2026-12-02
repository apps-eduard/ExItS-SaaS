/**
 * Visual proof: Your Records + Quick Actions equal height on desktop.
 * One-off agent capture — not permanent suite.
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

test("Your Records and Quick Actions share equal height at 1440", async ({ page }) => {
  await mockPersonalSession(page);
  await installHomeMocks(page);
  await signInAsPersonal(page);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  await clientNavigate(page, "/personal");
  await expect(page.getByTestId("personal-home-page")).toBeVisible({ timeout: 15000 });

  await page.setViewportSize({ width: 1440, height: 900 });
  await setThemePrimary(page, "light", "green");
  await expect(page.getByTestId("personal-home-records-qa-row")).toBeVisible();
  await expect(page.getByTestId("personal-your-records")).toBeVisible();
  await expect(page.getByTestId("personal-quick-actions")).toBeVisible();

  const qaOrder = await page.locator("[data-testid='personal-quick-actions-cards'] [data-testid^='personal-qa-']").evaluateAll((els) =>
    els.map((el) => el.getAttribute("data-testid")),
  );
  expect(qaOrder).toEqual([
    "personal-qa-lent",
    "personal-qa-owe",
    "personal-qa-start-business",
    "personal-qa-people",
  ]);
  expect(qaOrder).not.toContain("personal-qa-stores");

  // Let panel enter animations settle so transform offsets do not skew bottoms.
  await page.waitForTimeout(700);

  const metrics = await page.evaluate(() => {
    const records = document.querySelector("[data-testid='personal-your-records']") as HTMLElement;
    const qa = document.querySelector("[data-testid='personal-quick-actions']") as HTMLElement;
    const rr = records.getBoundingClientRect();
    const qr = qa.getBoundingClientRect();
    const rs = getComputedStyle(records);
    const qs = getComputedStyle(qa);
    return {
      recordsHeight: rr.height,
      qaHeight: qr.height,
      recordsTop: rr.top,
      qaTop: qr.top,
      recordsBottom: rr.bottom,
      qaBottom: qr.bottom,
      delta: Math.abs(rr.height - qr.height),
      topDelta: Math.abs(rr.top - qr.top),
      bottomDelta: Math.abs(rr.bottom - qr.bottom),
      recordsTransform: rs.transform,
      qaTransform: qs.transform,
      recordsMarginTop: rs.marginTop,
      qaMarginTop: qs.marginTop,
      recordsHeightCss: rs.height,
      qaHeightCss: qs.height,
    };
  });

  // eslint-disable-next-line no-console
  console.log("equal-height metrics", metrics);

  // Stretch: same height and aligned bottoms within 2px (subpixel / rounding).
  expect(metrics.delta).toBeLessThanOrEqual(2);
  expect(metrics.topDelta).toBeLessThanOrEqual(2);
  expect(metrics.bottomDelta).toBeLessThanOrEqual(2);

  // Hit-test: 3px above shared bottom must be inside each card; 8px below must not.
  const hit = await page.evaluate(() => {
    const records = document.querySelector("[data-testid='personal-your-records']") as HTMLElement;
    const qa = document.querySelector("[data-testid='personal-quick-actions']") as HTMLElement;
    const rr = records.getBoundingClientRect();
    const qr = qa.getBoundingClientRect();
    const bottom = Math.max(rr.bottom, qr.bottom);
    const probe = (el: HTMLElement, x: number, y: number) => {
      const target = document.elementFromPoint(x, y);
      return Boolean(target && el.contains(target));
    };
    return {
      recordsAbove: probe(records, rr.left + rr.width / 2, bottom - 3),
      qaAbove: probe(qa, qr.left + qr.width / 2, bottom - 3),
      recordsBelow: probe(records, rr.left + rr.width / 2, bottom + 8),
      qaBelow: probe(qa, qr.left + qr.width / 2, bottom + 8),
      sharedBottom: bottom,
    };
  });
  expect(hit.recordsAbove).toBe(true);
  expect(hit.qaAbove).toBe(true);
  expect(hit.recordsBelow).toBe(false);
  expect(hit.qaBelow).toBe(false);

  await page.screenshot({
    path: path.join(OUT_DIR, "v1-home-records-qa-equal-height-1440-after.png"),
    fullPage: false,
  });
  await page.screenshot({
    path: path.join(OUT_DIR, "v1-home-records-qa-equal-height-1440-light-green.png"),
    fullPage: false,
  });

  // Cropped pair for visual bottom alignment check.
  const pairBox = await page.getByTestId("personal-home-records-qa-row").boundingBox();
  expect(pairBox).not.toBeNull();
  await page.screenshot({
    path: path.join(OUT_DIR, "v1-home-records-qa-equal-height-1440-pair-crop.png"),
    clip: {
      x: Math.max(0, pairBox!.x - 8),
      y: Math.max(0, pairBox!.y - 8),
      width: Math.min(1440, pairBox!.width + 16),
      height: pairBox!.height + 24,
    },
  });

  // Outline both shells + shared bottom rule for unambiguous visual proof.
  await page.evaluate(() => {
    const paint = (el: Element, color: string) => {
      const r = (el as HTMLElement).getBoundingClientRect();
      const box = document.createElement("div");
      box.setAttribute("data-eq-height-outline", "1");
      Object.assign(box.style, {
        position: "fixed",
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
        border: `2px solid ${color}`,
        boxSizing: "border-box",
        pointerEvents: "none",
        zIndex: "99999",
      });
      document.body.appendChild(box);
    };
    const records = document.querySelector("[data-testid='personal-your-records']")!;
    const qa = document.querySelector("[data-testid='personal-quick-actions']")!;
    paint(records, "#ef4444");
    paint(qa, "#3b82f6");
    const rr = records.getBoundingClientRect();
    const line = document.createElement("div");
    line.setAttribute("data-eq-height-outline", "1");
    Object.assign(line.style, {
      position: "fixed",
      left: `${rr.left}px`,
      top: `${rr.bottom - 1}px`,
      width: `${qa.getBoundingClientRect().right - rr.left}px`,
      height: "2px",
      background: "#22c55e",
      pointerEvents: "none",
      zIndex: "100000",
    });
    document.body.appendChild(line);
  });
  await page.screenshot({
    path: path.join(OUT_DIR, "v1-home-records-qa-equal-height-1440-outlined.png"),
    clip: {
      x: Math.max(0, pairBox!.x - 8),
      y: Math.max(0, pairBox!.y - 8),
      width: Math.min(1440, pairBox!.width + 16),
      height: pairBox!.height + 24,
    },
  });
});

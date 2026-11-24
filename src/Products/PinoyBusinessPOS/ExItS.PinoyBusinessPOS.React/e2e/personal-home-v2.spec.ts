import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({ serviceWorkers: "block" });

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/personal-home-v2",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installHomeV2Mocks(page: Page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 4,
        activeRelationshipCount: 2,
        totalLentBalance: 1250.5,
        totalBorrowedBalance: 420,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 100,
        sharedWithMeBorrowedBalance: 50,
        sharedWithMeActiveCount: 1,
      });
    }
    if (url.includes("/api/v1/personal/todos")) {
      return json(route, []);
    }
    if (url.includes("/api/v1/personal/utang/")) {
      return json(route, []);
    }
    if (url.includes("/api/v1/personal/notifications")) {
      return json(route, []);
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function openHomeV2(page: Page, width: number, height = 844) {
  await page.setViewportSize({ width, height });
  await clientNavigate(page, "/personal/home-v2");
  await expect(page.getByTestId("personal-home-v2-page")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("personal-home-v2-hero")).toBeVisible();
  await expect(page.getByTestId("personal-home-v2-sheet")).toBeVisible();
  await expect(page.getByTestId("personal-home-v2-quick-actions")).toBeVisible();
  // Motion enter uses opacity 0→1; wait so screenshots/computed styles are not mid-fade.
  await expect
    .poll(async () =>
      page.locator('[data-testid="personal-home-v2-quick-actions"]').evaluate((el) =>
        Number(getComputedStyle(el).opacity),
      ),
    )
    .toBeGreaterThanOrEqual(0.999);
  await expect
    .poll(async () =>
      page.locator('[data-testid="personal-home-v2-sheet"]').evaluate((el) =>
        Number(getComputedStyle(el).opacity),
      ),
    )
    .toBeGreaterThanOrEqual(0.999);
}

/** True when computed background-color has no usable alpha channel (< 1). */
function isOpaqueBackground(color: string): boolean {
  const trimmed = color.trim().toLowerCase();
  if (!trimmed || trimmed === "transparent") return false;
  if (trimmed.startsWith("rgb(") && !trimmed.startsWith("rgba(")) return true;
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return true;
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) return true;
  const rgba = trimmed.match(
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/,
  );
  if (rgba) {
    const alpha = rgba[4] === undefined ? 1 : Number(rgba[4]);
    return Number.isFinite(alpha) && alpha >= 0.999;
  }
  // color(srgb … / a) or similar — treat slash alpha < 1 as translucent
  const slash = trimmed.match(/\/\s*([\d.]+)\s*\)\s*$/);
  if (slash) return Number(slash[1]) >= 0.999;
  return !trimmed.includes("transparent");
}

test.describe("Personal Home V2 layered sheet", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await mockPersonalSession(page);
    await installHomeV2Mocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  });

  test("390px flush layout; no sample chrome; topbar hidden", async ({ page }) => {
    await openHomeV2(page, 390);

    await expect(page.getByTestId("personal-top-bar")).toHaveCount(0);
    await expect(page.getByTestId("personal-home-v2-dev-banner")).toHaveCount(0);
    await expect(page.getByTestId("personal-home-v2-palette-blue")).toHaveCount(0);
    await expect(page.getByTestId("personal-home-page")).toHaveCount(0);

    const geometry = await page.evaluate(() => {
      const h = document.querySelector('[data-testid="personal-home-v2-hero"]') as HTMLElement;
      const s = document.querySelector('[data-testid="personal-home-v2-sheet"]') as HTMLElement;
      const q = document.querySelector('[data-testid="personal-home-v2-quick-actions"]') as HTMLElement;
      const root = document.querySelector('[data-testid="personal-home-v2-page"]') as HTMLElement;
      const main = document.querySelector(".personal-shell__content--home-v2") as HTMLElement;
      const hr = h.getBoundingClientRect();
      const sr = s.getBoundingClientRect();
      const qr = q.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      const mr = main?.getBoundingClientRect();
      const chain: string[] = [];
      let el: HTMLElement | null = root;
      while (el && chain.length < 8) {
        const cs = getComputedStyle(el);
        chain.push(
          `${el.className?.toString?.().slice(0, 40) || el.tagName}: padL=${cs.paddingLeft} ml=${cs.marginLeft} left=${el.getBoundingClientRect().left.toFixed(1)}`,
        );
        el = el.parentElement;
      }
      return {
        sheetOverlapHero: hr.bottom - sr.top,
        qaOverlapsHero: hr.bottom - qr.top,
        qaFloatsAtSeam: qr.top < hr.bottom && qr.bottom > sr.top,
        sheetRadius: getComputedStyle(s).borderTopLeftRadius,
        rootLeft: rr.left,
        heroLeft: hr.left,
        flushToMain: mr ? Math.abs(rr.left - mr.left) < 1 && Math.abs(hr.left - mr.left) < 1 : false,
        mainPad: main ? getComputedStyle(main).paddingLeft : null,
        chain,
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      };
    });
    expect(geometry.sheetOverlapHero).toBeGreaterThan(20);
    expect(geometry.sheetOverlapHero).toBeLessThan(90);
    expect(geometry.qaOverlapsHero).toBeGreaterThan(8);
    expect(geometry.qaFloatsAtSeam).toBe(true);
    expect(parseFloat(geometry.sheetRadius)).toBeGreaterThanOrEqual(24);
    expect(geometry.mainPad).toBe("0px");
    expect(geometry.flushToMain).toBe(true);
    // Main fills the viewport width (sidebar hidden on Home V2).
    expect(geometry.rootLeft).toBeLessThanOrEqual(2);
    expect(geometry.heroLeft).toBeLessThanOrEqual(2);
    expect(geometry.overflowX).toBe(false);

    const qaLayout = await page.evaluate(() => {
      const grid = document.querySelector(".personal-home-v2__qa-grid") as HTMLElement;
      const icon = document.querySelector(".personal-home-v2__qa-icon") as HTMLElement;
      const cs = getComputedStyle(grid);
      return {
        columns: cs.gridTemplateColumns.split(" ").length,
        iconWidth: icon?.getBoundingClientRect().width ?? 0,
        iconRadius: getComputedStyle(icon).borderRadius,
      };
    });
    expect(qaLayout.columns).toBe(5);
    expect(qaLayout.iconWidth).toBeGreaterThanOrEqual(44);
    // Soft circle — used radius clamps to ~half the icon size
    expect(parseFloat(qaLayout.iconRadius)).toBeGreaterThanOrEqual(qaLayout.iconWidth / 2 - 1);

    await expect(page.getByTestId("personal-home-v2-kpi-strip")).toBeVisible();
    await expect(page.getByTestId("personal-home-kpi-my-record-lent")).toBeVisible();
    await expect(page.getByTestId("personal-home-kpi-trend-range")).toHaveCount(0);
    await expect(page.getByTestId("personal-home-surface-style")).toHaveCount(0);
    await page.screenshot({ path: path.join(shotDir, "390-blue-light.png"), fullPage: false });
  });

  test("320 compact + 768 tablet + 1280 desktop", async ({ page }) => {
    await openHomeV2(page, 320, 720);
    await expect(page.getByTestId("personal-top-bar")).toHaveCount(0);
    const cols320 = await page.evaluate(
      () =>
        getComputedStyle(
          document.querySelector(".personal-home-v2__qa-grid") as HTMLElement,
        ).gridTemplateColumns.split(" ").length,
    );
    expect(cols320).toBe(5);
    await page.screenshot({ path: path.join(shotDir, "320-compact.png"), fullPage: false });

    await openHomeV2(page, 430, 844);
    await page.screenshot({ path: path.join(shotDir, "430-phone.png"), fullPage: false });

    await openHomeV2(page, 440, 844);
    await page.screenshot({ path: path.join(shotDir, "440-light.png"), fullPage: false });

    await openHomeV2(page, 768, 1024);
    await page.screenshot({ path: path.join(shotDir, "768-tablet.png"), fullPage: false });

    await openHomeV2(page, 1280, 900);
    await expect(page.getByTestId("personal-home-v2-kpi-strip")).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, "1280-desktop.png"), fullPage: false });
  });

  test("computed styles: opaque QA / sheet / solid bottom nav; no blur", async ({ page }) => {
    await openHomeV2(page, 390);

    // Wait out Motion enter fades (opacity 0 → 1) before reading computed opacity.
    await expect
      .poll(async () =>
        page.locator('[data-testid="personal-home-v2-quick-actions"]').evaluate((el) =>
          Number(getComputedStyle(el).opacity),
        ),
      )
      .toBeGreaterThanOrEqual(0.999);
    await expect
      .poll(async () =>
        page.locator('[data-testid="personal-home-v2-sheet"]').evaluate((el) =>
          Number(getComputedStyle(el).opacity),
        ),
      )
      .toBeGreaterThanOrEqual(0.999);

    const styles = await page.evaluate(() => {
      const pick = (sel: string) => {
        const el = document.querySelector(sel) as HTMLElement | null;
        if (!el) return null;
        const cs = getComputedStyle(el);
        return {
          backgroundColor: cs.backgroundColor,
          backgroundImage: cs.backgroundImage,
          backdropFilter: cs.backdropFilter || (cs as CSSStyleDeclaration & { webkitBackdropFilter?: string }).webkitBackdropFilter || "none",
          opacity: cs.opacity,
          mixBlendMode: cs.mixBlendMode,
          filter: cs.filter,
          boxShadow: cs.boxShadow,
          exsCard: cs.getPropertyValue("--exs-card").trim(),
          designSystem: el.closest("[data-exits-design-system]")?.getAttribute("data-exits-design-system") ?? null,
        };
      };
      const h = document.querySelector('[data-testid="personal-home-v2-hero"]') as HTMLElement;
      const s = document.querySelector('[data-testid="personal-home-v2-sheet"]') as HTMLElement;
      const q = document.querySelector('[data-testid="personal-home-v2-quick-actions"]') as HTMLElement;
      const hr = h.getBoundingClientRect();
      const sr = s.getBoundingClientRect();
      const qr = q.getBoundingClientRect();
      const nav = document.querySelector('[data-testid="personal-home-v2-bottom-nav"]') as HTMLElement;
      return {
        qa: pick('[data-testid="personal-home-v2-quick-actions"]'),
        sheet: pick('[data-testid="personal-home-v2-sheet"]'),
        nav: pick('[data-testid="personal-home-v2-bottom-nav"]'),
        navSurface: nav?.getAttribute("data-surface"),
        sheetOverlapHero: hr.bottom - sr.top,
        qaFloatsAtSeam: qr.top < hr.bottom && qr.bottom > sr.top,
      };
    });

    expect(styles.navSurface).toBe("solid");
    expect(styles.qa).not.toBeNull();
    expect(styles.sheet).not.toBeNull();
    expect(styles.nav).not.toBeNull();
    expect(isOpaqueBackground(styles.qa!.backgroundColor)).toBe(true);
    expect(isOpaqueBackground(styles.sheet!.backgroundColor)).toBe(true);
    expect(isOpaqueBackground(styles.nav!.backgroundColor)).toBe(true);
    expect(styles.qa!.backdropFilter === "none" || styles.qa!.backdropFilter === "").toBe(true);
    expect(styles.sheet!.backdropFilter === "none" || styles.sheet!.backdropFilter === "").toBe(true);
    expect(styles.nav!.backdropFilter === "none" || styles.nav!.backdropFilter === "").toBe(true);
    expect(Number(styles.qa!.opacity)).toBeGreaterThanOrEqual(0.999);
    expect(Number(styles.sheet!.opacity)).toBeGreaterThanOrEqual(0.999);
    expect(Number(styles.nav!.opacity)).toBeGreaterThanOrEqual(0.999);
    expect(styles.qa!.mixBlendMode).toBe("normal");
    expect(styles.sheet!.mixBlendMode).toBe("normal");
    expect(styles.qa!.backgroundImage === "none" || styles.qa!.backgroundImage === "").toBe(true);
    expect(styles.sheet!.backgroundImage === "none" || styles.sheet!.backgroundImage === "").toBe(true);
    expect(styles.qa!.designSystem).toBe("shadcn");
    expect(styles.qa!.exsCard.length).toBeGreaterThan(0);
    expect(styles.sheetOverlapHero).toBeGreaterThan(20);
    expect(styles.sheetOverlapHero).toBeLessThan(90);
    expect(styles.qaFloatsAtSeam).toBe(true);
  });

  test("390px palette + dark Quick Actions shots", async ({ page }) => {
    await openHomeV2(page, 390);
    const root = page.getByTestId("personal-home-v2-page");

    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="personal-home-v2-page"]') as HTMLElement;
      el?.setAttribute("data-exs-primary", "teal");
      el?.setAttribute("data-exs-theme", "light");
      document.documentElement.setAttribute("data-exs-primary", "teal");
      document.documentElement.setAttribute("data-exs-theme", "light");
    });
    await expect(root).toHaveAttribute("data-exs-primary", "teal");
    await page.screenshot({ path: path.join(shotDir, "390-teal-light.png"), fullPage: false });

    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="personal-home-v2-page"]') as HTMLElement;
      el?.setAttribute("data-exs-primary", "violet");
      document.documentElement.setAttribute("data-exs-primary", "violet");
    });
    await page.screenshot({ path: path.join(shotDir, "390-violet-light.png"), fullPage: false });

    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="personal-home-v2-page"]') as HTMLElement;
      el?.setAttribute("data-exs-primary", "orange");
      document.documentElement.setAttribute("data-exs-primary", "orange");
    });
    await page.screenshot({ path: path.join(shotDir, "390-orange-light.png"), fullPage: false });

    await page.evaluate(() => {
      const el = document.querySelector('[data-testid="personal-home-v2-page"]') as HTMLElement;
      el?.setAttribute("data-exs-primary", "blue");
      el?.setAttribute("data-exs-theme", "dark");
      document.documentElement.setAttribute("data-exs-primary", "blue");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await page.screenshot({ path: path.join(shotDir, "390-dark.png"), fullPage: false });
  });

  test("real QA routes + sections present; MoneyDisplay from dashboard", async ({ page }) => {
    await openHomeV2(page, 390);
    await expect(page.getByTestId("personal-home-v2-qa-lent")).toHaveAttribute(
      "href",
      "/personal/utang/lent",
    );
    await expect(page.getByTestId("personal-home-v2-qa-stores")).toHaveAttribute(
      "href",
      "/personal/linked-merchants",
    );
    await expect(page.getByTestId("personal-home-v2-qa-people")).toHaveAttribute(
      "href",
      "/personal/people",
    );
    await expect(page.getByTestId("personal-home-v2-qa-stores-count")).toHaveText("0");
    await expect(page.getByTestId("personal-home-v2-qa-people-count")).toHaveText("4");
    await expect(page.getByTestId("personal-home-v2-attention")).toBeVisible();
    await expect(page.getByTestId("personal-home-v2-todo")).toBeVisible();
    await expect(page.getByTestId("personal-home-v2-stores")).toBeVisible();
    await expect(page.getByTestId("personal-home-v2-activity")).toBeVisible();
    await expect(page.getByTestId("personal-home-v2-bottom-nav")).toBeVisible();
    await expect(page.getByTestId("personal-home-v2-bottom-nav-item-more")).toBeVisible();
    await page.getByTestId("personal-home-v2-bottom-nav-item-more").click();
    await expect(page.getByTestId("personal-home-v2-sidenav")).toBeVisible();
    await expect(page.getByTestId("personal-home-v2-kpi-strip")).toContainText(/1,?250/);
  });
});

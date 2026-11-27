import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/shared-sidenav",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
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
        contactCount: 4,
        activeRelationshipCount: 2,
        totalLentBalance: 7_000_000,
        totalBorrowedBalance: 420,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 768_000,
        sharedWithMeBorrowedBalance: 50,
        sharedWithMeActiveCount: 1,
      });
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function openHome(page: Page, width: number, height = 844) {
  await page.setViewportSize({ width, height });
  await clientNavigate(page, "/personal/home");
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
}

test.describe("Shared SideNav — mobile left drawer", () => {
  test.beforeAll(() => {
    mkdirSync(shotDir, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await mockPersonalSession(page);
    await installHomeMocks(page);
    await signInAsPersonal(page);
  });

  test("More opens left SideNav drawer (not Bottom Sheet); Escape closes", async ({
    page,
  }) => {
    await openHome(page, 390);
    const urlBefore = page.url();
    const scrollBefore = await page.getByTestId("personal-shell-scroll").evaluate((el) => el.scrollTop);

    const more = page.getByTestId("personal-mobile-bottom-nav-item-more");
    await more.click();
    const drawer = page.getByTestId("home-v3-more-sheet");
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveAttribute("data-side", "left");
    await expect(drawer).toHaveAttribute("data-presentation", "sidenav-drawer");
    await expect(drawer.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-presentation",
      "drawer",
    );
    await expect(page.getByTestId("home-v3-more-group-commerce")).toBeVisible();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    // Drawer open must not steal primary active from Home.
    await expect(page.getByTestId("personal-mobile-bottom-nav-item-home")).toHaveAttribute(
      "data-active",
      "true",
    );
    expect(page.url()).toBe(urlBefore);

    await page.screenshot({
      path: path.join(shotDir, "mobile-sidenav-drawer-light-390.png"),
      fullPage: false,
    });

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(more).toHaveAttribute("aria-expanded", "false");
    const scrollAfter = await page.getByTestId("personal-shell-scroll").evaluate((el) => el.scrollTop);
    expect(scrollAfter).toBe(scrollBefore);
  });

  test("Destination selection closes drawer; desktop rail unchanged", async ({ page }) => {
    await openHome(page, 390);
    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await page.getByTestId("home-v3-more-people").click();
    await expect(page).toHaveURL(/\/personal\/people/);
    await expect(page.getByTestId("home-v3-more-sheet")).toHaveCount(0);

    await openHome(page, 1280, 900);
    await expect(page.getByTestId("home-v3-sidebar")).toBeVisible();
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute("data-presentation", "rail");
    await expect(page.getByTestId("personal-mobile-bottom-slot")).toBeHidden();
    await page.screenshot({
      path: path.join(shotDir, "desktop-sidenav-rail-1280.png"),
      fullPage: false,
    });
  });

  test("Dark mode drawer + Studio showcase", async ({ page }) => {
    await openHome(page, 390);
    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
      document.documentElement.dataset.theme = "dark";
    });
    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "mobile-sidenav-drawer-dark-390.png"),
      fullPage: false,
    });
    await page.keyboard.press("Escape");

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=navigation", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.getByTestId("home-v3-nav-studio-preview")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("home-v3-studio-open-sidenav-drawer").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await page.screenshot({
      path: path.join(shotDir, "studio-mobile-sidenav-drawer.png"),
      fullPage: false,
    });
  });

  test("Minimal header/footer + More↔X + sharp backdrop at narrow widths", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const minimalDir = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "_agent-screenshots/minimal-sidenav",
    );
    mkdirSync(minimalDir, { recursive: true });

    for (const width of [320, 375, 390] as const) {
      await openHome(page, width);
      const more = page.getByTestId("personal-mobile-bottom-nav-item-more");
      const moreBoxClosed = await more.boundingBox();
      expect(moreBoxClosed).toBeTruthy();

      await page.screenshot({
        path: path.join(minimalDir, `closed-more-${width}.png`),
        fullPage: false,
      });

      await more.click();
      const drawer = page.getByTestId("home-v3-more-sheet");
      await expect(drawer).toBeVisible();
      await expect(more).toHaveAttribute("aria-expanded", "true");
      await expect(more).toHaveAttribute("aria-label", /Close navigation/i);
      await expect(page.getByTestId("home-v3-sidebar-drawer-close")).toHaveCount(0);
      await expect(page.locator(".home-v3-sidebar__brand-mark")).toHaveCount(0);

      const metrics = await page.evaluate(() => {
        const account = document.querySelector("[data-testid='home-v3-sidebar-account']");
        const avatar = document.querySelector(".home-v3-sidebar__account-avatar");
        const footer = document.querySelector(".home-v3-sidebar__footer");
        const iconWrap = document.querySelector(".home-v3-sidebar__switch-icon-wrap");
        const overlay = document.querySelector(
          '[data-testid="home-v3-more-backdrop"], .exits-mobile-sidenav-backdrop',
        );
        const moreEl = document.querySelector(
          '[data-testid="personal-mobile-bottom-nav-item-more"]',
        );
        const drawerEl = document.querySelector('[data-testid="home-v3-more-sheet"]');
        const cs = overlay ? getComputedStyle(overlay) : null;
        const rect = (el: Element | null) =>
          el
            ? {
                w: Math.round(el.getBoundingClientRect().width),
                h: Math.round(el.getBoundingClientRect().height),
                x: Math.round(el.getBoundingClientRect().x),
                y: Math.round(el.getBoundingClientRect().y),
              }
            : null;
        const blur =
          (cs as CSSStyleDeclaration & { webkitBackdropFilter?: string })
            ?.webkitBackdropFilter ??
          cs?.backdropFilter ??
          "";
        return {
          account: rect(account),
          avatar: rect(avatar),
          footer: rect(footer),
          iconWrap: rect(iconWrap),
          more: rect(moreEl),
          drawer: rect(drawerEl),
          backdropFilter: cs?.backdropFilter ?? null,
          webkitBackdropFilter: blur,
          overlayBg: cs?.backgroundColor ?? null,
          overlayHasSidenavClass: overlay?.classList.contains("exits-mobile-sidenav-backdrop") ?? false,
          hostDrawerOpen: document
            .querySelector(".exits-mobile-nav-float-host")
            ?.getAttribute("data-drawer-open"),
        };
      });

      expect(metrics.account?.h).toBe(76);
      expect(metrics.avatar?.w).toBe(44);
      expect(metrics.avatar?.h).toBe(44);
      if (metrics.footer) {
        expect(metrics.footer.h).toBe(60);
      }
      if (metrics.iconWrap) {
        expect(metrics.iconWrap.w).toBe(36);
        expect(metrics.iconWrap.h).toBe(36);
      }
      expect(metrics.overlayBg).toBeTruthy();
      const blurValue = `${metrics.backdropFilter ?? ""} ${metrics.webkitBackdropFilter ?? ""}`;
      // Sharp page — reject non-zero blur() on the SideNav overlay.
      expect(/blur\(\s*(?!0(?:px|rem|em)?\s*\))/i.test(blurValue)).toBe(false);
      expect(metrics.hostDrawerOpen).toBe("true");
      expect(metrics.more?.w).toBe(moreBoxClosed!.width);
      expect(metrics.more?.h).toBe(moreBoxClosed!.height);
      expect(Math.abs((metrics.more?.x ?? 0) - moreBoxClosed!.x)).toBeLessThanOrEqual(2);
      // Drawer must not cover the More/X control.
      expect((metrics.drawer?.x ?? 0) + (metrics.drawer?.w ?? 0)).toBeLessThanOrEqual(
        (metrics.more?.x ?? 0) + 2,
      );

      await expect(more).toBeVisible();
      await more.click();
      await expect(drawer).toHaveCount(0);
      await expect(more).toHaveAttribute("aria-expanded", "false");
      await expect(more).toHaveAttribute("aria-label", /Open navigation/i);

      await more.click();
      await expect(drawer).toBeVisible();
      await expect(more).toHaveAttribute("data-expanded", "true");
      await expect(drawer.getByTestId("home-v3-sidebar-account")).toBeVisible();
      await expect(drawer.getByText(/Personal workspace/i)).toBeVisible();
      await expect(drawer.getByTestId("home-v3-more-home")).toBeVisible();
      // Settle slide + More→X morph before capture.
      await page.waitForTimeout(350);
      await page.screenshot({
        path: path.join(minimalDir, `open-x-${width}.png`),
        fullPage: false,
      });
      await page.keyboard.press("Escape");
      await expect(drawer).toHaveCount(0);
    }

    await openHome(page, 1280, 900);
    await expect(page.getByTestId("home-v3-sidebar-account")).toBeVisible();
    await expect(page.getByText(/Personal workspace/i).first()).toBeVisible();
    await page.screenshot({
      path: path.join(minimalDir, "desktop-minimal-header-1280.png"),
      fullPage: false,
    });
  });
});

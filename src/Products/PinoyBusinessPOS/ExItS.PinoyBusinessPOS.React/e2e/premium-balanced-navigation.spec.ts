import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const afterDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/premium-nav/after",
);

const ACCENTS = ["teal", "blue", "violet", "orange", "rose"] as const;
const WIDTHS = [320, 375, 390, 430] as const;

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installHomeV3Mocks(page: Page) {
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
  await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
  await expect(page.getByTestId("personal-mobile-bottom-nav")).toBeVisible();
}

async function setTheme(page: Page, theme: "light" | "dark") {
  await page.evaluate((mode) => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.classList.toggle("dark", mode === "dark");
    document.documentElement.dataset.exsTheme = mode;
  }, theme);
}

async function setAccent(page: Page, accent: (typeof ACCENTS)[number]) {
  await page.evaluate((primary) => {
    document.documentElement.dataset.exsPrimary = primary;
    document.documentElement.setAttribute("data-exits-design-system", "shadcn");
  }, accent);
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(afterDir, name), fullPage: false });
}

async function measureHero(page: Page) {
  return page.evaluate(() => {
    const shell = document.querySelector('[data-testid="personal-shell"]') as HTMLElement | null;
    const topBar = document.querySelector('[data-testid="personal-top-bar"]') as HTMLElement | null;
    const finance = document.querySelector(
      '[data-testid="personal-home-v3-finance"]',
    ) as HTMLElement | null;
    const heading =
      (finance?.querySelector(".home-v3-dash__finance-title, h2") as HTMLElement | null) ??
      null;
    const carousel = document.querySelector(
      '[data-testid="personal-home-v3"]',
    ) as HTMLElement | null;
    const pager = document.querySelector(
      '[data-testid="personal-home-v3-pager"]',
    ) as HTMLElement | null;

    const safeTopRaw = getComputedStyle(document.documentElement).getPropertyValue(
      "--personal-safe-top",
    );
    const safeTop = Number.parseFloat(safeTopRaw) || 0;
    const topBarH = topBar?.getBoundingClientRect().height ?? 0;
    const gap =
      finance && topBar
        ? Math.max(0, finance.getBoundingClientRect().top - topBar.getBoundingClientRect().bottom)
        : 0;

    return {
      safeTopPx: safeTop,
      topBarPx: Math.round(topBarH),
      gapTopBarToFinancePx: Math.round(gap),
      financeHeadingPx: heading ? Math.round(heading.getBoundingClientRect().height) : null,
      carouselPx: carousel ? Math.round(carousel.getBoundingClientRect().height) : null,
      paginationPx: pager ? Math.round(pager.getBoundingClientRect().height) : null,
      shellPadBottom: shell ? getComputedStyle(shell).paddingBottom : null,
    };
  });
}

test.describe("Premium Balanced Top Bar + floating Bottom Nav", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(afterDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
  });

  test("compact top bar + floating dock dimensions and scroll minimize", async ({ page }) => {
    await openHome(page, 390);
    await setTheme(page, "light");

    const topBar = page.getByTestId("personal-top-bar");
    await expect
      .poll(async () => topBar.evaluate((el) => Math.round(el.getBoundingClientRect().height)))
      .toBe(56);

    const avatar = page.getByTestId("personal-home-v3-avatar");
    await expect
      .poll(async () =>
        avatar.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height) };
        }),
      )
      .toEqual({ w: 36, h: 36 });

    const dock = page.getByTestId("personal-mobile-bottom-nav-dock");
    await expect(dock).toBeVisible();
    await expect.poll(async () => Math.round((await dock.boundingBox())?.height ?? 0)).toBe(60);

    const more = page.getByTestId("personal-mobile-bottom-nav-item-more");
    await expect
      .poll(async () => {
        const box = await more.boundingBox();
        return { w: Math.round(box?.width ?? 0), h: Math.round(box?.height ?? 0) };
      })
      .toEqual({ w: 60, h: 60 });

    await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "false",
    );

    await shot(page, "home-390-light-expanded.png");

    const scroll = page.getByTestId("personal-shell-scroll");
    await scroll.evaluate((el) => {
      el.scrollTop = 80;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "true",
      { timeout: 3000 },
    );
    await expect.poll(async () => Math.round((await dock.boundingBox())?.height ?? 0)).toBe(48);
    await expect
      .poll(async () => {
        const box = await more.boundingBox();
        return { w: Math.round(box?.width ?? 0), h: Math.round(box?.height ?? 0) };
      })
      .toEqual({ w: 48, h: 48 });

    await shot(page, "home-390-light-minimized.png");

    await scroll.evaluate((el) => {
      el.scrollTop = 40;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "false",
      { timeout: 3000 },
    );
    await shot(page, "home-390-light-scroll-up.png");

    await setTheme(page, "dark");
    await shot(page, "home-390-dark-expanded.png");

    await scroll.evaluate((el) => {
      el.scrollTop = 0;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "false",
    );
    const hero = await measureHero(page);
    writeFileSync(path.join(afterDir, "hero-measurements.json"), JSON.stringify(hero, null, 2));
  });

  test("responsive widths + accents + destinations", async ({ page }) => {
    for (const width of WIDTHS) {
      await openHome(page, width);
      await setTheme(page, "light");
      await setAccent(page, "teal");
      await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toBeVisible();
      const overflow = await page.evaluate(() => {
        const host = document.querySelector(
          '[data-testid="personal-mobile-bottom-nav-host"]',
        ) as HTMLElement | null;
        if (!host) return true;
        const r = host.getBoundingClientRect();
        return r.right > window.innerWidth + 1 || r.left < -1;
      });
      expect(overflow).toBe(false);
      await shot(page, `home-${width}-light.png`);
    }

    await openHome(page, 390);
    for (const accent of ACCENTS) {
      await setAccent(page, accent);
      await shot(page, `home-390-accent-${accent}.png`);
    }

    // Keep width under tablet breakpoint (768) so Home keeps the floating dock.
    await openHome(page, 740, 360);
    await shot(page, "home-landscape.png");

    await openHome(page, 390);
    for (const id of ["utang", "todo", "orders"] as const) {
      await page.getByTestId(`personal-mobile-bottom-nav-item-${id}`).click();
      await expect(page.getByTestId(`personal-mobile-bottom-nav-item-${id}`)).toHaveAttribute(
        "data-active",
        "true",
      );
      await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
        "data-minimized",
        "false",
      );
    }
    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await page.keyboard.press("Escape");
  });

  test("studio navigation mounts production components", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/ui-standards/shadcn?section=navigation");
    await expect(page.getByTestId("home-v3-nav-studio-preview")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("home-v3-studio-topbar-home")).toBeVisible();
    await expect(page.getByTestId("home-v3-studio-bottom-nav")).toBeVisible();
    await page.getByTestId("home-v3-studio-toggle-dock-minimize").click();
    await expect(page.getByTestId("home-v3-studio-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "true",
    );
    await shot(page, "studio-navigation.png");
  });
});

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
  "_agent-screenshots/true-floating-nav",
);

const WIDTHS = [320, 375, 390, 430] as const;
const ACCENTS = ["teal", "blue", "violet", "orange", "rose"] as const;

/** Expected expanded group width ≈ viewport − 24 */
const EXPECTED_EXPANDED: Record<number, { group: number; dock: number; more: number }> = {
  320: { group: 296, dock: 228, more: 60 },
  375: { group: 351, dock: 283, more: 60 },
  390: { group: 366, dock: 298, more: 60 },
  430: { group: 406, dock: 338, more: 60 },
};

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
  await page.screenshot({ path: path.join(shotDir, name), fullPage: false });
}

test.describe("True floating Bottom Navigation", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
  });

  test("expanded / minimized dims, content behind dock, no reserved strip", async ({ page }) => {
    await openHome(page, 390);
    await setTheme(page, "light");

    const metrics = await page.evaluate(() => {
      const shell = document.querySelector('[data-testid="personal-shell"]') as HTMLElement;
      const scroll = document.querySelector('[data-testid="personal-shell-scroll"]') as HTMLElement;
      const slot = document.querySelector('[data-testid="personal-mobile-bottom-slot"]') as HTMLElement;
      const nav = document.querySelector('[data-testid="personal-mobile-bottom-nav"]') as HTMLElement;
      const dock = document.querySelector('[data-testid="personal-mobile-bottom-nav-dock"]') as HTMLElement;
      const more = document.querySelector(
        '[data-testid="personal-mobile-bottom-nav-item-more"]',
      ) as HTMLElement;
      const shellPad = getComputedStyle(shell).paddingBottom;
      const scrollPad = getComputedStyle(scroll).paddingBottom;
      const slotBg = getComputedStyle(slot).backgroundColor;
      const slotBottom = getComputedStyle(slot).bottom;
      const navBox = nav.getBoundingClientRect();
      const dockBox = dock.getBoundingClientRect();
      const moreBox = more.getBoundingClientRect();
      return {
        shellPad,
        scrollPad,
        slotBg,
        slotBottom,
        dockClearanceAttr: scroll.getAttribute("data-dock-clearance"),
        scrollClass: scroll.className,
        scrollStyleAttr: scroll.getAttribute("style"),
        reserveAttr: shell.getAttribute("data-reserve-mobile-dock"),
        offsetVar: getComputedStyle(shell).getPropertyValue("--personal-mobile-dock-offset").trim(),
        safeBottomVar: getComputedStyle(scroll).getPropertyValue("--personal-safe-bottom").trim(),
        inlinePb: (scroll as HTMLElement).style.paddingBottom,
        groupW: Math.round(navBox.width),
        dockH: Math.round(dockBox.height),
        dockW: Math.round(dockBox.width),
        moreW: Math.round(moreBox.width),
        moreH: Math.round(moreBox.height),
        gap: Math.round(moreBox.left - dockBox.right),
        scrollBottom: Math.round(scroll.getBoundingClientRect().bottom),
        viewportH: window.innerHeight,
      };
    });

    expect(metrics.shellPad).toBe("0px");
    expect(parseFloat(metrics.scrollPad)).toBeGreaterThanOrEqual(74);
    expect(metrics.dockH).toBe(60);
    expect(metrics.moreW).toBe(60);
    expect(metrics.moreH).toBe(60);
    expect(metrics.gap).toBe(8);
    expect(Math.abs(metrics.groupW - 366)).toBeLessThanOrEqual(2);
    expect(Math.abs(metrics.dockW - 298)).toBeLessThanOrEqual(3);
    // Scroll viewport reaches near full shell height (no reserved row strip)
    expect(metrics.scrollBottom).toBeGreaterThanOrEqual(metrics.viewportH - 2);
    // Slot is transparent (no full-width strip)
    expect(metrics.slotBg === "rgba(0, 0, 0, 0)" || metrics.slotBg === "transparent").toBe(true);

    await shot(page, "home-390-light-expanded.png");

    const scroll = page.getByTestId("personal-shell-scroll");
    await scroll.evaluate((el) => {
      el.scrollTop = 40;
      el.dispatchEvent(new Event("scroll"));
    });
    await scroll.evaluate((el) => {
      el.scrollTop = 160;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "true",
      { timeout: 3000 },
    );

    const dock = page.getByTestId("personal-mobile-bottom-nav-dock");
    const more = page.getByTestId("personal-mobile-bottom-nav-item-more");
    await expect.poll(async () => Math.round((await dock.boundingBox())?.height ?? 0)).toBe(48);
    await expect
      .poll(async () => {
        const box = await more.boundingBox();
        return { w: Math.round(box?.width ?? 0), h: Math.round(box?.height ?? 0) };
      })
      .toEqual({ w: 48, h: 48 });

    const mini = await page.evaluate(() => {
      const nav = document.querySelector('[data-testid="personal-mobile-bottom-nav"]') as HTMLElement;
      const scrollPad = getComputedStyle(
        document.querySelector('[data-testid="personal-shell-scroll"]') as HTMLElement,
      ).paddingBottom;
      return {
        groupW: Math.round(nav.getBoundingClientRect().width),
        scrollPad,
      };
    });
    expect(Math.abs(mini.groupW - 236)).toBeLessThanOrEqual(4);
    // Clearance unchanged on minimize
    expect(mini.scrollPad).toBe(metrics.scrollPad);

    await shot(page, "home-390-light-minimized.png");

    await scroll.evaluate((el) => {
      el.scrollTop = 0;
      el.dispatchEvent(new Event("scroll"));
    });
    await expect(page.getByTestId("personal-mobile-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "false",
      { timeout: 3000 },
    );
    await expect.poll(async () => Math.round((await dock.boundingBox())?.height ?? 0)).toBe(60);
    await shot(page, "home-390-light-scroll-up.png");

    await setTheme(page, "dark");
    await shot(page, "home-390-dark-expanded.png");
  });

  test("responsive widths + accents + destinations", async ({ page }) => {
    for (const width of WIDTHS) {
      await openHome(page, width);
      await setTheme(page, "light");
      await setAccent(page, "teal");
      const expected = EXPECTED_EXPANDED[width];
      const box = await page.evaluate(() => {
        const nav = document.querySelector('[data-testid="personal-mobile-bottom-nav"]') as HTMLElement;
        const dock = document.querySelector('[data-testid="personal-mobile-bottom-nav-dock"]') as HTMLElement;
        const more = document.querySelector(
          '[data-testid="personal-mobile-bottom-nav-item-more"]',
        ) as HTMLElement;
        const nr = nav.getBoundingClientRect();
        return {
          groupW: Math.round(nr.width),
          dockW: Math.round(dock.getBoundingClientRect().width),
          moreW: Math.round(more.getBoundingClientRect().width),
          overflow: nr.right > window.innerWidth + 1 || nr.left < -1,
        };
      });
      expect(box.overflow).toBe(false);
      expect(Math.abs(box.groupW - expected.group)).toBeLessThanOrEqual(3);
      expect(Math.abs(box.dockW - expected.dock)).toBeLessThanOrEqual(4);
      expect(box.moreW).toBe(expected.more);
      await shot(page, `home-${width}-light.png`);
    }

    await openHome(page, 390);
    for (const accent of ACCENTS) {
      await setAccent(page, accent);
      await shot(page, `home-390-accent-${accent}.png`);
    }

    await openHome(page, 740, 360);
    await shot(page, "home-landscape.png");

    // Tablet Home hides the dock (sidebar rail) — capture chrome without asserting dock visible.
    await page.setViewportSize({ width: 768, height: 1024 });
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
    await shot(page, "home-tablet.png");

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

  test("studio navigation true-float preview", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/ui-standards/shadcn?section=navigation", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("home-v3-nav-studio-preview")).toBeVisible({ timeout: 30000 });
    await expect(page.getByTestId("home-v3-studio-bottom-nav")).toBeVisible();
    await page.getByTestId("home-v3-studio-toggle-dock-minimize").click();
    await expect(page.getByTestId("home-v3-studio-bottom-nav-host")).toHaveAttribute(
      "data-minimized",
      "true",
    );
    await shot(page, "studio-navigation.png");
  });
});


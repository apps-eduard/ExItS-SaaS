import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test, type Page } from "@playwright/test";
import { clientNavigate, mockPersonalSession, signInAsPersonal } from "./mock-bound-session";

/** Home V3 ships in production; default e2e target remains the :2030 Vite server. */
test.use({
  serviceWorkers: "block",
  baseURL: process.env.SHADCN_BASE_URL ?? "http://127.0.0.1:2030",
});

const shotDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "_agent-screenshots/personal-home-v3",
);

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

async function openHomeV3(page: Page, width: number, height = 900) {
  await page.setViewportSize({ width, height });
  await clientNavigate(page, "/personal/home");
  await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("home-v3-shell")).toBeVisible();
  await expect(page.getByTestId("personal-home-v3-finance")).toBeVisible();
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(shotDir, name), fullPage: false });
}

test.describe("Personal Home V3 navigation shell", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeV3Mocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  });

  test("mobile: shell-owned V3 bottom nav + More sheet", async ({ page }) => {
    await openHomeV3(page, 390);
    await expect(page.getByTestId("personal-bottom-nav")).toHaveCount(0);
    await expect(page.getByTestId("personal-desktop-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("personal-mobile-bottom-nav")).toBeVisible();
    await expect(page.getByTestId("personal-mobile-bottom-nav-item-home")).toHaveAttribute(
      "data-active",
      "true",
    );

    const finance = page.getByTestId("personal-home-v3-finance");
    await expect(finance).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-records")).toHaveCount(0);
    await expect
      .poll(async () =>
        finance.evaluate((el) => {
          const s = getComputedStyle(el);
          return {
            bg: s.backgroundColor,
            border: s.borderTopWidth,
            shadow: s.boxShadow,
            pad: s.paddingTop,
          };
        }),
      )
      .toMatchObject({ border: "0px", pad: "0px" });
    await expect(finance.evaluate((el) => getComputedStyle(el).boxShadow)).resolves.toBe("none");

    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await expect(page.getByTestId("home-v3-more-group-commerce")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("home-v3-more-sheet")).toHaveCount(0);

    await shot(page, "home-v3-390-light.png");

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await shot(page, "home-v3-390-dark.png");
  });

  test("desktop: financial hierarchy + sidebar; no bottom dock", async ({ page }) => {
    await openHomeV3(page, 1280, 900);
    await expect(page.getByTestId("home-v3-sidebar")).toBeVisible();
    await expect(page.getByTestId("personal-mobile-bottom-slot")).toBeHidden();
    await expect(page.getByTestId("personal-bottom-nav")).toHaveCount(0);

    await expect(page.getByTestId("personal-home-v3-lent-total")).toContainText("7,768,000");
    await expect(page.getByTestId("personal-home-v3-lent")).toContainText("My Records");
    await expect(page.getByTestId("personal-home-v3-lent-my")).toContainText("7,000,000");
    await expect(page.getByTestId("personal-home-v3-lent")).toContainText("Shared with Me");
    await expect(page.getByTestId("personal-home-v3-lent-shared")).toContainText("768,000");
    await expect(page.getByTestId("personal-home-v3-owe-total")).toContainText("470");
    await expect(page.getByTestId("personal-home-v3-quick-actions")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-records")).toHaveCount(0);
    await expect(page.getByTestId("personal-home-v3-tasks")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-activity")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-track")).toBeVisible();

    const finance = page.getByTestId("personal-home-v3-finance");
    await expect
      .poll(async () =>
        finance.evaluate((el) => {
          const s = getComputedStyle(el);
          return {
            border: s.borderTopWidth,
            pad: s.paddingTop,
            shadow: s.boxShadow,
          };
        }),
      )
      .toMatchObject({ border: "0px", pad: "0px", shadow: "none" });

    await shot(page, "home-v3-1280-light.png");

    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-collapsed",
      "true",
    );
    await shot(page, "home-v3-1280-collapsed-light.png");

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await shot(page, "home-v3-1280-dark.png");
  });

  test("responsive visual set: 360 / 430 / 768 / 1440", async ({ page }) => {
    for (const width of [360, 430, 768, 1440] as const) {
      await openHomeV3(page, width, width < 768 ? 844 : 900);
      await expect(page.getByTestId("personal-home-v3-lent-total")).toBeVisible();
      await expect(page.getByTestId("personal-home-v3-lent")).toContainText("My Records");
      await shot(page, `home-v3-${width}-light.png`);
    }
  });

  test("mobile: one persistent dock across Home → Utang → Todo → Orders → More sheet", async ({
    page,
  }) => {
    await openHomeV3(page, 390);
    const dock = page.getByTestId("personal-mobile-bottom-nav");
    await expect(dock).toBeVisible();
    const dockId = await dock.evaluate((el) => {
      (el as HTMLElement & { __exitsDockMark?: string }).__exitsDockMark = "phase1";
      return (el as HTMLElement & { __exitsDockMark?: string }).__exitsDockMark;
    });

    for (const [item, path] of [
      ["utang", "/personal/utang"],
      ["todo", "/personal/todo"],
      ["orders", "/personal/orders"],
    ] as const) {
      await page.getByTestId(`personal-mobile-bottom-nav-item-${item}`).click();
      await expect(page).toHaveURL(new RegExp(path.replace(/\//g, "\\/")));
      await expect(page.getByTestId(`personal-mobile-bottom-nav-item-${item}`)).toHaveAttribute(
        "data-active",
        "true",
      );
      await expect(page.getByTestId("personal-mobile-bottom-nav")).toHaveCount(1);
      await expect
        .poll(async () =>
          page.getByTestId("personal-mobile-bottom-nav").evaluate((el) =>
            (el as HTMLElement & { __exitsDockMark?: string }).__exitsDockMark,
          ),
        )
        .toBe(dockId);
    }

    await page.getByTestId("personal-mobile-bottom-nav-item-home").click();
    await expect(page).toHaveURL(/\/personal\/home$/);
    await expect(page.getByTestId("personal-mobile-bottom-nav-item-home")).toHaveAttribute(
      "data-active",
      "true",
    );
    await expect
      .poll(async () =>
        page.getByTestId("personal-mobile-bottom-nav").evaluate((el) =>
          (el as HTMLElement & { __exitsDockMark?: string }).__exitsDockMark,
        ),
      )
      .toBe(dockId);

    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await page.getByTestId("home-v3-more-people").click();
    await expect(page).toHaveURL(/\/personal\/people/);
    await expect(page.getByTestId("personal-mobile-bottom-nav")).toHaveCount(1);
  });

  test("mobile widths: 320 / 375 / 390 / 430 keep a single dock", async ({ page }) => {
    for (const width of [320, 375, 390, 430] as const) {
      await openHomeV3(page, width, 844);
      await expect(page.getByTestId("personal-mobile-bottom-nav")).toHaveCount(1);
      await expect(page.getByTestId("personal-mobile-bottom-nav")).toBeVisible();
      await shot(page, `home-v3-dock-${width}-light.png`);
    }
  });

  test("desktop Phase 2A: Animate UI sidebar expanded / collapsed / submenu", async ({
    page,
  }) => {
    await openHomeV3(page, 1280, 900);
    await expect(page.getByTestId("home-v3-sidebar")).toBeVisible();
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    await expect(page.getByTestId("home-v3-sidebar-group-commerce")).toBeVisible();
    await shot(page, "phase2a-sidebar-expanded-light.png");

    // Collapse a submenu while expanded (Animate UI Collapsible).
    const commerce = page.getByTestId("home-v3-sidebar-group-commerce");
    await commerce.getByRole("button").click();
    await expect(commerce).toHaveAttribute("data-expanded", "false");
    await shot(page, "phase2a-sidebar-submenu-collapsed-light.png");
    await commerce.getByRole("button").click();
    await expect(commerce).toHaveAttribute("data-expanded", "true");
    await shot(page, "phase2a-sidebar-submenu-expanded-light.png");

    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-collapsed",
      "true",
    );
    await shot(page, "phase2a-sidebar-icon-rail-light.png");

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await shot(page, "phase2a-sidebar-icon-rail-dark.png");
    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-collapsed",
      "false",
    );
    await shot(page, "phase2a-sidebar-expanded-dark.png");
  });

  test("desktop Phase 2A: submenu guide + active ring refinement", async ({ page }) => {
    await openHomeV3(page, 1280, 900);
    const sidebar = page.getByTestId("home-v3-sidebar");
    await expect(sidebar).toBeVisible();
    await expect(sidebar).toHaveAttribute("data-collapsed", "false");

    const commerceSub = page.getByTestId("home-v3-sidebar-submenu-commerce");
    await expect(commerceSub).toBeVisible();
    // No Lucide icons inside expanded submenu rows (guide + text only).
    await expect(commerceSub.locator("svg")).toHaveCount(0);
    // On Home: expanded submenu, no active ring (primary Home is active).
    await expect(page.getByTestId("home-v3-sidebar-active-ring")).toHaveCount(0);
    await shot(page, "phase2a-submenu-no-active-light.png");
    await sidebar.screenshot({
      path: path.join(shotDir, "phase2a-submenu-sidebar-crop-light.png"),
    });
    const guideVisible = await commerceSub.evaluate((el) => {
      const styles = getComputedStyle(el, "::before");
      return {
        content: styles.content,
        width: styles.width,
        bg: styles.backgroundColor,
        display: styles.display,
      };
    });
    expect(guideVisible.width).toBe("1px");
    expect(guideVisible.content).not.toBe("none");

    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(sidebar).toHaveAttribute("data-collapsed", "true");
    await shot(page, "phase2a-submenu-collapsed-rail-light.png");
    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(sidebar).toHaveAttribute("data-collapsed", "false");

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await shot(page, "phase2a-submenu-no-active-dark.png");
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-exs-theme", "light");
      const shell = document.querySelector('[data-testid="personal-shell"]');
      shell?.setAttribute("data-reduced-motion", "true");
    });
    await shot(page, "phase2a-submenu-reduced-motion-light.png");
  });

  test("desktop Phase 2B: centralized sidebar persists + live active ring", async ({ page }) => {
    await openHomeV3(page, 1280, 900);
    const sidebar = page.getByTestId("home-v3-sidebar");
    await expect(sidebar).toBeVisible();
    await expect(page.getByTestId("personal-desktop-sidebar")).toHaveCount(0);
    await expect(page.getByTestId("home-v3-sidebar")).toHaveCount(1);

    const sidebarMark = await sidebar.evaluate((el) => {
      (el as HTMLElement & { __exitsSidebarMark?: string }).__exitsSidebarMark = "phase2b";
      return (el as HTMLElement & { __exitsSidebarMark?: string }).__exitsSidebarMark;
    });

    // Primary route navigation — same sidebar instance.
    for (const [item, path] of [
      ["utang", "/personal/utang"],
      ["todo", "/personal/todo"],
      ["orders", "/personal/orders"],
      ["home", "/personal/home"],
    ] as const) {
      await page.getByTestId(`home-v3-nav-${item}`).click();
      await expect(page).toHaveURL(new RegExp(path.replace(/\//g, "\\/")));
      await expect(page.getByTestId("home-v3-sidebar")).toHaveCount(1);
      await expect
        .poll(async () =>
          page.getByTestId("home-v3-sidebar").evaluate(
            (el) => (el as HTMLElement & { __exitsSidebarMark?: string }).__exitsSidebarMark,
          ),
        )
        .toBe(sidebarMark);
      await expect(page.getByTestId(`home-v3-nav-${item}`)).toHaveAttribute(
        "data-active",
        "true",
      );
    }
    await shot(page, "phase2b-home-after-primary-loop-light.png");

    // Submenu live navigation + active ring (same commerce group).
    await page.getByTestId("home-v3-nav-stores").click();
    await expect(page).toHaveURL(/\/personal\/linked-merchants/);
    await expect(page.getByTestId("home-v3-sidebar-active-ring")).toBeVisible();
    await expect(page.getByTestId("home-v3-nav-stores")).toHaveAttribute(
      "data-active",
      "true",
    );
    await expect(page.getByTestId("home-v3-sidebar-group-commerce")).toHaveAttribute(
      "data-expanded",
      "true",
    );
    await shot(page, "phase2b-submenu-active-ring-stores-light.png");

    await page.getByTestId("home-v3-nav-customerLinks").click();
    await expect(page).toHaveURL(/\/personal\/customer-links/);
    await expect(page.getByTestId("home-v3-nav-customerLinks")).toHaveAttribute(
      "data-active",
      "true",
    );
    await expect(page.getByTestId("home-v3-sidebar-active-ring")).toBeVisible();
    await shot(page, "phase2b-submenu-nav-between-light.png");

    // Cross-group + auto parent expansion.
    await page.getByTestId("home-v3-nav-people").click();
    await expect(page).toHaveURL(/\/personal\/people/);
    await expect(page.getByTestId("home-v3-sidebar-group-social")).toHaveAttribute(
      "data-expanded",
      "true",
    );
    await expect(page.getByTestId("home-v3-nav-people")).toHaveAttribute(
      "data-active",
      "true",
    );
    await shot(page, "phase2b-submenu-people-light.png");

    await page.goBack();
    await expect(page).toHaveURL(/\/personal\/customer-links/);
    await expect(page.getByTestId("home-v3-nav-customerLinks")).toHaveAttribute(
      "data-active",
      "true",
    );
    await page.goForward();
    await expect(page).toHaveURL(/\/personal\/people/);
    await expect(page.getByTestId("home-v3-nav-people")).toHaveAttribute(
      "data-active",
      "true",
    );

    // Direct URL navigation keeps shell-owned sidebar + matching active item.
    await clientNavigate(page, "/personal/notifications");
    await expect(page.getByTestId("home-v3-sidebar")).toHaveCount(1);
    await expect(page.getByTestId("home-v3-nav-notifications")).toHaveAttribute(
      "data-active",
      "true",
    );
    await expect(page.getByTestId("home-v3-sidebar-group-social")).toHaveAttribute(
      "data-expanded",
      "true",
    );

    // Collapse persists across route change.
    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(sidebar).toHaveAttribute("data-collapsed", "true");
    await page.getByTestId("home-v3-nav-utang").click();
    await expect(page).toHaveURL(/\/personal\/utang/);
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-collapsed",
      "true",
    );
    await shot(page, "phase2b-collapsed-utang-light.png");

    await page.getByTestId("home-v3-sidebar-toggle").click();
    await expect(page.getByTestId("home-v3-sidebar")).toHaveAttribute(
      "data-collapsed",
      "false",
    );

    // Overflow / single instance.
    const overflow = await page.evaluate(() => {
      const shell = document.querySelector('[data-testid="personal-shell"]');
      if (!shell) return true;
      return shell.scrollWidth > shell.clientWidth + 1;
    });
    expect(overflow).toBe(false);
    await expect(page.getByTestId("home-v3-sidebar")).toHaveCount(1);
    await expect(page.getByTestId("personal-mobile-bottom-nav")).toHaveCount(1);

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await clientNavigate(page, "/personal/linked-merchants");
    await expect(page.getByTestId("home-v3-sidebar-active-ring")).toBeVisible();
    await shot(page, "phase2b-submenu-active-ring-dark.png");
  });

  test("Phase 3: shell-owned Top Bar persists + dynamic header configs", async ({ page }) => {
    await openHomeV3(page, 390);
    await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
    await expect(page.getByTestId("personal-top-bar")).toHaveAttribute(
      "data-variant",
      "home-greeting",
    );
    await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-greeting")).toBeVisible();
    await expect(page.getByTestId("personal-home-v3-theme-toggler")).toBeVisible();
    await expect(page.getByTestId("personal-top-bar-global")).toHaveCount(0);
    await expect(page.getByTestId("page-header")).toHaveCount(0);

    const topBarMark = await page.getByTestId("personal-top-bar").evaluate((el) => {
      (el as HTMLElement & { __exitsTopBarMark?: string }).__exitsTopBarMark = "phase3";
      return (el as HTMLElement & { __exitsTopBarMark?: string }).__exitsTopBarMark;
    });

    // Mobile primary dock loop — same Top Bar instance, no remount.
    for (const [item, path, expectGreeting] of [
      ["utang", "/personal/utang", false],
      ["todo", "/personal/todo", false],
      ["orders", "/personal/orders", false],
      ["home", "/personal/home", true],
    ] as const) {
      await page.getByTestId(`personal-mobile-bottom-nav-item-${item}`).click();
      await expect(page).toHaveURL(new RegExp(path.replace(/\//g, "\\/")));
      await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
      await expect
        .poll(async () =>
          page.getByTestId("personal-top-bar").evaluate(
            (el) => (el as HTMLElement & { __exitsTopBarMark?: string }).__exitsTopBarMark,
          ),
        )
        .toBe(topBarMark);
      if (expectGreeting) {
        await expect(page.getByTestId("personal-top-bar")).toHaveAttribute(
          "data-variant",
          "home-greeting",
        );
        await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
      } else {
        await expect(page.getByTestId("personal-top-bar")).toHaveAttribute(
          "data-variant",
          "page",
        );
        await expect(page.getByTestId("personal-top-bar-global")).toBeVisible();
        await expect(page.getByTestId("personal-home-greeting-bar")).toHaveCount(0);
        await expect(page.getByTestId("page-header")).toHaveCount(1);
        await expect(page.getByTestId("personal-top-bar-page-header")).toBeVisible();
      }
    }

    // More sheet — Top Bar stays mounted; open then dismiss.
    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
    await expect
      .poll(async () =>
        page.getByTestId("personal-top-bar").evaluate(
          (el) => (el as HTMLElement & { __exitsTopBarMark?: string }).__exitsTopBarMark,
        ),
      )
      .toBe(topBarMark);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("home-v3-more-sheet")).toHaveCount(0);
    await page.getByTestId("personal-mobile-bottom-nav-item-home").click();
    await expect(page).toHaveURL(/\/personal\/home/);
    await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
    await shot(page, "phase3-home-after-primary-loop-390-light.png");

    // List page title hosted in shell.
    await page.getByTestId("personal-mobile-bottom-nav-item-utang").click();
    await expect(page).toHaveURL(/\/personal\/utang/);
    await expect(page.getByTestId("page-header")).toHaveCount(1);
    await expect(page.getByTestId("personal-notification-bell")).toBeVisible();
    await shot(page, "phase3-list-utang-390-light.png");

    // Form / full-screen workspace page with hosted PageHeader.
    await clientNavigate(page, "/personal/start-business");
    await expect(page.getByTestId("page-header")).toHaveCount(1, { timeout: 20000 });
    await expect(page.getByTestId("personal-top-bar")).toHaveAttribute("data-variant", "page");
    await expect(page.getByTestId("personal-home-greeting-bar")).toHaveCount(0);
    await shot(page, "phase3-form-start-business-390-light.png");

    // Direct URL + browser back — no stale greeting chrome on form.
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/personal\/start-business/);
    await expect(page.getByTestId("personal-top-bar")).toHaveAttribute("data-variant", "page");
    await expect(page.getByTestId("personal-home-greeting-bar")).toHaveCount(0);
    await expect(page.getByTestId("page-header")).toHaveCount(1);

    // Reduced motion + dark (mobile).
    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
      const shell = document.querySelector('[data-testid="personal-shell"]');
      shell?.setAttribute("data-reduced-motion", "true");
    });
    await clientNavigate(page, "/personal/todo");
    await expect(page.getByTestId("page-header")).toHaveCount(1);
    await shot(page, "phase3-list-todo-390-dark-reduced.png");

    // Desktop: sidebar toggle + Top Bar persist + detail back.
    await page.evaluate(() => {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-exs-theme", "light");
    });
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
    await expect(page.getByTestId("home-v3-sidebar")).toBeVisible();
    await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
    await shot(page, "phase3-home-1280-light.png");

    await page.getByTestId("home-v3-nav-utang").click();
    await expect(page).toHaveURL(/\/personal\/utang/);
    await expect(page.getByTestId("personal-top-bar")).toHaveAttribute("data-variant", "page");
    await expect(page.getByTestId("page-header")).toHaveCount(1);
    await expect(page.getByTestId("shell-sidebar-mode-button")).toBeVisible();
    await shot(page, "phase3-list-utang-1280-light.png");

    // Detail / secondary list with back hosted in shell Top Bar.
    await clientNavigate(page, "/personal/utang/lent");
    await expect(page.getByTestId("personal-utang-lent")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("page-header")).toHaveCount(1);
    await expect(page.getByTestId("page-header-back-utang-lent")).toBeVisible();
    await shot(page, "phase3-detail-utang-lent-1280-light.png");

    await clientNavigate(page, "/personal/notifications");
    await expect(page.getByTestId("page-header")).toHaveCount(1);
    await shot(page, "phase3-list-notifications-1280-light.png");

    // Mobile widths smoke.
    for (const width of [320, 375, 430] as const) {
      await page.setViewportSize({ width, height: 844 });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
      await expect(page.getByTestId("personal-home-greeting-bar")).toBeVisible();
      await expect(page.getByTestId("personal-mobile-bottom-nav")).toBeVisible();
      await shot(page, `phase3-home-${width}-light.png`);
    }

    await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
    await expect(page.getByTestId("personal-mobile-bottom-nav")).toHaveCount(1);
    await expect(page.getByTestId("home-v3-sidebar")).toHaveCount(1);
  });

  test("Phase 4: shell-owned primary scroll + safe-area + restoration", async ({ page }) => {
    await openHomeV3(page, 390);
    const scroll = page.getByTestId("personal-shell-scroll");
    await expect(scroll).toHaveAttribute("data-primary-scroll", "true");
    await expect(page.getByTestId("personal-shell")).toHaveAttribute(
      "data-header-behavior",
      "fixed",
    );
    await expect(page.getByTestId("personal-shell")).toHaveAttribute(
      "data-reserve-mobile-dock",
      "true",
    );

    // Single primary overflow scroller (Home no longer nests overflow:auto).
    const scrollMetrics = await page.evaluate(() => {
      const primary = document.querySelector(
        '[data-testid="personal-shell-scroll"]',
      ) as HTMLElement | null;
      const homeInner = document.querySelector(
        '[data-testid="home-v3-shell-content"]',
      ) as HTMLElement | null;
      if (!primary) return null;
      const ps = getComputedStyle(primary);
      const hs = homeInner ? getComputedStyle(homeInner) : null;
      return {
        primaryOverflowY: ps.overflowY,
        homeOverflowY: hs?.overflowY ?? null,
        shellOverflowX: getComputedStyle(
          document.querySelector('[data-testid="personal-shell"]') as HTMLElement,
        ).overflowX,
        dockBottom: (
          document.querySelector('[data-testid="personal-mobile-bottom-nav"]') as HTMLElement
        )?.getBoundingClientRect().bottom,
        viewportH: window.innerHeight,
      };
    });
    expect(scrollMetrics?.primaryOverflowY).toMatch(/auto|scroll/);
    expect(scrollMetrics?.homeOverflowY).toMatch(/visible|auto/);
    // Home inner must not be the competing scroller when shell owns scroll.
    if (scrollMetrics?.homeOverflowY === "auto" || scrollMetrics?.homeOverflowY === "scroll") {
      // Fail if home inner actually scrolls independently while shorter than content.
      const nested = await page.evaluate(() => {
        const homeInner = document.querySelector(
          '[data-testid="home-v3-shell-content"]',
        ) as HTMLElement | null;
        if (!homeInner) return false;
        return homeInner.scrollHeight > homeInner.clientHeight + 2;
      });
      expect(nested).toBe(false);
    }
    expect(scrollMetrics?.dockBottom ?? 0).toBeLessThanOrEqual(
      (scrollMetrics?.viewportH ?? 0) + 1,
    );

    // Scroll home, navigate away, return via back — restore position.
    const homeScrollTarget = await scroll.evaluate((el) => {
      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      const target = Math.min(160, Math.max(40, Math.floor(max * 0.6)));
      el.scrollTop = target;
      return { max, target, top: el.scrollTop };
    });
    expect(homeScrollTarget.max).toBeGreaterThan(20);
    await expect
      .poll(async () => scroll.evaluate((el) => el.scrollTop))
      .toBeGreaterThanOrEqual(Math.min(homeScrollTarget.target - 2, homeScrollTarget.max));

    await page.getByTestId("personal-mobile-bottom-nav-item-utang").click();
    await expect(page).toHaveURL(/\/personal\/utang/);
    await expect(page.getByTestId("personal-shell-scroll")).toHaveCount(1);
    await expect
      .poll(async () => scroll.evaluate((el) => el.scrollTop))
      .toBe(0);

    await page.goBack();
    await expect(page).toHaveURL(/\/personal\/home/);
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible();
    await expect
      .poll(async () => scroll.evaluate((el) => el.scrollTop))
      .toBeGreaterThanOrEqual(Math.min(homeScrollTarget.target - 8, homeScrollTarget.max));

    await shot(page, "phase4-home-scrolled-restore-390-light.png");

    // Simulated safe-area insets (emulated — not physical device).
    await page.evaluate(() => {
      document.documentElement.style.setProperty(
        "--personal-safe-bottom-override",
        "34px",
      );
      const screen = document.querySelector(
        '[data-testid="personal-crystal-screen"]',
      ) as HTMLElement | null;
      if (screen) {
        screen.style.setProperty("--personal-safe-top", "47px");
        screen.style.setProperty("--personal-safe-bottom", "34px");
        screen.style.setProperty("--personal-safe-left", "0px");
        screen.style.setProperty("--personal-safe-right", "0px");
      }
    });
    await expect(page.getByTestId("personal-shell")).toHaveAttribute(
      "data-reserve-mobile-dock",
      "true",
    );
    await shot(page, "phase4-home-safe-area-sim-390-light.png");

    // More sheet — dock stays; no remount of primary scroll.
    const scrollMark = await scroll.evaluate((el) => {
      (el as HTMLElement & { __exitsScrollMark?: string }).__exitsScrollMark = "phase4";
      return "phase4";
    });
    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    await expect
      .poll(async () =>
        scroll.evaluate(
          (el) => (el as HTMLElement & { __exitsScrollMark?: string }).__exitsScrollMark,
        ),
      )
      .toBe(scrollMark);
    await page.keyboard.press("Escape");

    // Landscape + short page.
    await page.setViewportSize({ width: 844, height: 390 });
    await clientNavigate(page, "/personal/more");
    await expect(page.getByTestId("personal-shell-scroll")).toBeVisible();
    await shot(page, "phase4-more-landscape-844x390-light.png");

    // Desktop: sidebar independent; primary scroll still shell-owned.
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("home-v3-sidebar")).toBeVisible();
    await expect(page.getByTestId("personal-shell-scroll")).toHaveAttribute(
      "data-primary-scroll",
      "true",
    );
    await shot(page, "phase4-home-1280-light.png");

    await clientNavigate(page, "/personal/todo");
    await expect(page.getByTestId("personal-shell-scroll")).toHaveCount(1);
    await shot(page, "phase4-todo-1280-light.png");

    // Dark + mobile widths smoke.
    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    for (const width of [320, 375, 390, 430] as const) {
      await page.setViewportSize({ width, height: 844 });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-shell-scroll")).toBeVisible();
      await expect(page.getByTestId("personal-mobile-bottom-nav")).toBeVisible();
      await shot(page, `phase4-home-${width}-dark.png`);
    }

    // No horizontal overflow on shell.
    const overflow = await page.evaluate(() => {
      const shell = document.querySelector('[data-testid="personal-shell"]');
      if (!shell) return true;
      return shell.scrollWidth > shell.clientWidth + 1;
    });
    expect(overflow).toBe(false);
  });

  test("Phase 5: shell-owned page transitions + chrome persistence", async ({ page }) => {
    await openHomeV3(page, 390);
    await expect(page.getByTestId("personal-page-transition")).toHaveCount(1);
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-transition",
      "none",
    );

    const topBarMark = await page.getByTestId("personal-top-bar").evaluate((el) => {
      (el as HTMLElement & { __exitsTopBarMark?: string }).__exitsTopBarMark = "phase5";
      return "phase5";
    });
    const dockMark = await page.getByTestId("personal-mobile-bottom-nav").evaluate((el) => {
      (el as HTMLElement & { __exitsDockMark?: string }).__exitsDockMark = "phase5";
      return "phase5";
    });

    // Primary fade loop.
    for (const [item, path] of [
      ["utang", "/personal/utang"],
      ["todo", "/personal/todo"],
      ["orders", "/personal/orders"],
      ["home", "/personal/home"],
    ] as const) {
      await page.getByTestId(`personal-mobile-bottom-nav-item-${item}`).click();
      await expect(page).toHaveURL(new RegExp(path.replace(/\//g, "\\/")));
      await expect(page.getByTestId("personal-page-transition")).toHaveCount(1);
      if (item !== "home") {
        await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
          "data-transition",
          "fade",
        );
      }
      await expect
        .poll(async () =>
          page.getByTestId("personal-top-bar").evaluate(
            (el) => (el as HTMLElement & { __exitsTopBarMark?: string }).__exitsTopBarMark,
          ),
        )
        .toBe(topBarMark);
      await expect
        .poll(async () =>
          page.getByTestId("personal-mobile-bottom-nav").evaluate(
            (el) => (el as HTMLElement & { __exitsDockMark?: string }).__exitsDockMark,
          ),
        )
        .toBe(dockMark);
    }
    await shot(page, "phase5-home-after-fade-loop-390-light.png");

    // Forward detail + back.
    await page.getByTestId("personal-mobile-bottom-nav-item-utang").click();
    await expect(page).toHaveURL(/\/personal\/utang/);
    await clientNavigate(page, "/personal/utang/lent");
    await expect(page.getByTestId("personal-utang-lent")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-transition",
      "forward",
    );
    await shot(page, "phase5-forward-utang-lent-390-light.png");

    await page.goBack();
    await expect(page).toHaveURL(/\/personal\/utang$/);
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-transition",
      "back",
    );

    // Form entrance — open via More sheet link (real PUSH when available).
    await page.getByTestId("personal-mobile-bottom-nav-item-more").click();
    await expect(page.getByTestId("home-v3-more-sheet")).toBeVisible();
    const startBiz = page.locator(
      '[data-testid="home-v3-more-sheet"] a[href="/personal/start-business"]',
    );
    if (await startBiz.count()) {
      await startBiz.first().click();
    } else {
      await page.keyboard.press("Escape");
      await clientNavigate(page, "/personal/start-business");
    }
    await expect(page).toHaveURL(/\/personal\/start-business/);
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-transition",
      /^(form|fade|forward)$/,
    );
    await shot(page, "phase5-form-start-business-390-light.png");

    // Query-only: pathname unchanged — single transition host, chrome persists.
    await page.getByTestId("personal-mobile-bottom-nav-item-utang").click();
    await expect(page).toHaveURL(/\/personal\/utang/);
    await expect(page.getByTestId("personal-page-transition")).toHaveCount(1);
    await page.evaluate(() => {
      window.history.replaceState({}, "", "/personal/utang?view=summary");
    });
    await expect(page).toHaveURL(/view=summary/);
    await expect(page.getByTestId("personal-page-transition")).toHaveCount(1);
    await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);

    // Rapid navigation — still one transition host + chrome marks.
    for (let i = 0; i < 4; i++) {
      await page.getByTestId("personal-mobile-bottom-nav-item-todo").click();
      await page.getByTestId("personal-mobile-bottom-nav-item-home").click();
    }
    await expect(page.getByTestId("personal-page-transition")).toHaveCount(1);
    await expect(page.getByTestId("personal-top-bar")).toHaveCount(1);
    await expect(page.getByTestId("personal-mobile-bottom-nav")).toHaveCount(1);

    // Reduced motion → none.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByTestId("personal-mobile-bottom-nav-item-orders").click();
    await expect(page).toHaveURL(/\/personal\/orders/);
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-reduced-motion",
      "true",
    );
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-transition",
      "none",
    );
    await shot(page, "phase5-orders-reduced-390-light.png");
    await page.emulateMedia({ reducedMotion: "no-preference" });

    // Desktop sidebar fade + persistence.
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/personal/home");
    await expect(page.getByTestId("home-v3-sidebar")).toBeVisible();
    const sidebarMark = await page.getByTestId("home-v3-sidebar").evaluate((el) => {
      (el as HTMLElement & { __exitsSidebarMark?: string }).__exitsSidebarMark = "phase5";
      return "phase5";
    });
    await page.getByTestId("home-v3-nav-todo").click();
    await expect(page).toHaveURL(/\/personal\/todo/);
    await expect(page.getByTestId("personal-page-transition")).toHaveAttribute(
      "data-transition",
      "fade",
    );
    await expect
      .poll(async () =>
        page.getByTestId("home-v3-sidebar").evaluate(
          (el) => (el as HTMLElement & { __exitsSidebarMark?: string }).__exitsSidebarMark,
        ),
      )
      .toBe(sidebarMark);
    await shot(page, "phase5-todo-sidebar-fade-1280-light.png");

    // Studio page transitions section (production primitives).
    await clientNavigate(page, "/ui-standards/shadcn?section=page-transitions");
    await expect(page.getByTestId("studio-page-transitions")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("personal-page-transition-demo-fade")).toHaveCount(1);
    await expect(page.getByTestId("personal-page-transition-demo-reduced")).toBeVisible();
    await shot(page, "phase5-studio-page-transitions-1280-light.png");

    for (const width of [320, 375, 430] as const) {
      await page.setViewportSize({ width, height: 844 });
      await clientNavigate(page, "/personal/home");
      await expect(page.getByTestId("personal-page-transition")).toHaveCount(1);
      await shot(page, `phase5-home-${width}-light.png`);
    }
  });
});

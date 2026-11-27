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
  "_agent-screenshots/signature-financial",
);

function json(route: { fulfill: (r: object) => Promise<void> }, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installHomeMocks(
  page: Page,
  balances?: {
    totalLentBalance: number;
    totalBorrowedBalance: number;
    sharedWithMeLentBalance: number;
    sharedWithMeBorrowedBalance: number;
  },
) {
  const b = balances ?? {
    totalLentBalance: 7_765_000,
    totalBorrowedBalance: 75_000,
    sharedWithMeLentBalance: 3_000,
    sharedWithMeBorrowedBalance: 0,
  };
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
        pendingConfirmationCount: 0,
        sharedWithMeActiveCount: 1,
        ...b,
      });
    }
    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }
    return route.fallback();
  });
}

async function openHome(page: Page, width: number, height = 900) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height });
  await clientNavigate(page, "/personal/home");
  await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId("personal-home-v3-finance")).toBeVisible();
  await expect(page.getByTestId("personal-home-v3-lent")).toBeVisible();
}

async function shot(page: Page, name: string) {
  await page.screenshot({ path: path.join(shotDir, name), fullPage: false });
}

async function shotFinance(page: Page, name: string) {
  const finance = page.getByTestId("personal-home-v3-finance");
  await expect(finance).toBeVisible();
  await expect(page.getByTestId("personal-home-v3-lent")).toBeVisible();
  await page.screenshot({
    path: path.join(shotDir, name),
    fullPage: false,
    animations: "disabled",
  });
}

test.describe("Signature Gradient Financial Carousel", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeMocks(page);
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  });

  test("Home Financial Overview — light / dark / sides / widths", async ({ page }) => {
    await openHome(page, 390);
    await expect(page.getByTestId("personal-home-v3")).toHaveAttribute("data-side", "lent");
    await expect(page.getByTestId("personal-home-v3-lent-total")).toContainText("7,768,000");
    await shotFinance(page, "home-finance-390-lent-light.png");
    await shot(page, "home-overview-390-lent-light.png");

    const headActions = page.locator(".exits-sig-fin__head-actions");
    await expect(headActions.locator(".exits-sig-fin__segment")).toBeVisible();
    await expect(headActions.getByTestId("personal-home-v3-privacy")).toBeVisible();
    const pager = page.getByTestId("personal-home-v3-pager");
    await expect(pager).toBeVisible();
    await expect(pager.locator(".exits-sig-fin__pager-line")).toHaveCount(2);
    await expect(pager.locator(".exits-sig-fin__dots")).toBeVisible();
    const switchMetrics = await page.locator(".exits-sig-fin__segment .exits-appearance__segment").evaluate((el) => {
      const s = getComputedStyle(el);
      const btn = el.querySelector(".exits-appearance__segment-btn");
      const bs = btn ? getComputedStyle(btn) : null;
      return {
        trackH: parseFloat(s.height),
        btnMinH: bs ? parseFloat(bs.minHeight) : 0,
        fontSize: bs?.fontSize ?? "",
        fontWeight: bs?.fontWeight ?? "",
      };
    });
    expect(switchMetrics.trackH).toBeGreaterThanOrEqual(30);
    expect(switchMetrics.trackH).toBeLessThanOrEqual(34);
    expect(switchMetrics.btnMinH).toBeGreaterThanOrEqual(44);
    expect(switchMetrics.fontSize).toBe("12px");
    expect(Number(switchMetrics.fontWeight)).toBeGreaterThanOrEqual(600);

    const panelGap = await page.locator(".exits-sig-fin__card--lent .exits-sig-fin__col").first().evaluate((el) => {
      const s = getComputedStyle(el);
      const endPad = getComputedStyle(el).paddingInlineEnd;
      return { gap: s.gap || s.rowGap, endPad };
    });
    expect(panelGap.gap).toBe("6px");
    expect(panelGap.endPad).toBe("12px");

    await page.getByRole("radio", { name: "Owe" }).click();
    await expect(page.getByTestId("personal-home-v3")).toHaveAttribute("data-side", "owe");
    await expect(page.getByRole("radio", { name: "Owe" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("personal-home-v3-owe-total")).toContainText("75,000");
    await shotFinance(page, "home-finance-390-owe-light.png");

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await shotFinance(page, "home-finance-390-owe-dark.png");
    await page.getByRole("radio", { name: "Lent" }).click();
    await expect(page.getByTestId("personal-home-v3")).toHaveAttribute("data-side", "lent");
    await expect(page.getByRole("radio", { name: "Lent" })).toHaveAttribute("aria-checked", "true");
    await shotFinance(page, "home-finance-390-lent-dark.png");
    await shot(page, "home-overview-390-lent-dark.png");

    for (const width of [320, 375, 390, 430] as const) {
      await openHome(page, width);
      await page.evaluate(() => {
        document.documentElement.classList.remove("dark");
        document.documentElement.setAttribute("data-exs-theme", "light");
      });
      const overflow = await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth > root.clientWidth + 1;
      });
      expect(overflow).toBe(false);
      const qa = page.getByTestId("personal-home-v3-quick-actions");
      await expect(qa).toBeVisible();
      await shotFinance(page, `home-finance-${width}-lent-light.png`);
      await shot(page, `home-overview-${width}-lent-light.png`);
    }

    await openHome(page, 1280, 900);
    await shotFinance(page, "home-finance-1280-lent-light.png");
    await shot(page, "home-overview-1280-lent-light.png");
  });

  test("privacy-hidden amounts", async ({ page }) => {
    await openHome(page, 390);
    await page.getByTestId("personal-home-v3-privacy").click();
    await expect(page.getByTestId("personal-home-v3")).toHaveAttribute(
      "data-amounts-hidden",
      "true",
    );
    await expect(page.getByTestId("personal-home-v3-lent-total")).toHaveText("••••••••");
    await shotFinance(page, "home-finance-390-hidden-light.png");
  });
});

test.describe("Signature Financial — zero amounts", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeMocks(page, {
      totalLentBalance: 0,
      totalBorrowedBalance: 0,
      sharedWithMeLentBalance: 0,
      sharedWithMeBorrowedBalance: 0,
    });
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  });

  test("zero amounts render precisely", async ({ page }) => {
    await openHome(page, 390);
    await expect(page.getByTestId("personal-home-v3-lent-total")).toContainText("0.00");
    await expect(page.getByTestId("personal-home-v3-owe-total")).toContainText("0.00");
    await shotFinance(page, "home-finance-390-zero-light.png");
  });
});

test.describe("Signature Financial — large amounts", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeMocks(page, {
      totalLentBalance: 500_000_000.5,
      totalBorrowedBalance: 100_000_000,
      sharedWithMeLentBalance: 499_999_999.49,
      sharedWithMeBorrowedBalance: 23_456_789.01,
    });
    await signInAsPersonal(page);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 20000 });
  });

  test("large amounts remain fully visible", async ({ page }) => {
    await openHome(page, 390);
    await expect(page.getByTestId("personal-home-v3-lent-total")).toContainText("999,999,999.99");
    await shotFinance(page, "home-finance-390-large-light.png");
  });
});

test.describe("Signature Financial — Design Studio", () => {
  test.beforeEach(async ({ page }) => {
    mkdirSync(shotDir, { recursive: true });
    await mockPersonalSession(page);
    await installHomeMocks(page);
    await signInAsPersonal(page);
  });

  test("Studio Signature Financial section", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await clientNavigate(page, "/ui-standards/shadcn?section=signature-financial");
    await expect(page.getByTestId("studio-signature-financial")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("studio-sig-fin")).toBeVisible();
    await shot(page, "studio-signature-financial-1280-light.png");

    await page.evaluate(() => {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-exs-theme", "dark");
    });
    await shot(page, "studio-signature-financial-1280-dark.png");
  });
});

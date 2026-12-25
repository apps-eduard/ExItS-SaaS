import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { completeOfflinePinSetupIfNeeded, mockBoundOwnerSession, signInAndBindOwner } from "./mock-bound-session";

/** The shared frame around every Business page: navigation, workplace switching, appearance. */
test.use({ channel: "chrome" });

const PREFERENCES_KEY = "exits.pos-client.ui-preferences.v1";
const MAIN_BRANCH = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

async function openAdmin(page: Page, width: number, height: number, theme = "light", mode = "standard") {
  await page.setViewportSize({ width, height });
  await page.addInitScript(
    ([key, value]) => localStorage.getItem(key!) ?? localStorage.setItem(key!, value!),
    [PREFERENCES_KEY, JSON.stringify({ theme, locale: "en", navigationMode: mode })],
  );
  await mockBoundOwnerSession(page);
  await signInAndBindOwner(page);
  const manage = page.getByTestId("workspace-destination-manage_business");
  await Promise.race([manage.waitFor(), page.getByTestId("offline-pin-setup-page").waitFor()]);
  await completeOfflinePinSetupIfNeeded(page);
  await manage.click();
  await expect(page.getByTestId("admin-management-shell")).toBeVisible();
}

/** The frame only: page content has its own checks. */
async function expectAccessible(page: Page, include: string) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => null))));
  const { violations } = await new AxeBuilder({ page })
    .include(include)
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

async function expectNoSidewaysScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

for (const theme of ["light", "dark"]) {
  test(`desktop frame and its menus are accessible, ${theme}`, async ({ page }) => {
    await openAdmin(page, 1440, 900, theme);
    await expectAccessible(page, '[data-testid="admin-sidebar"]');
    await expectAccessible(page, ".app-top-bar");
    await page.getByTestId("account-menu-trigger").click();
    await expectAccessible(page, '[role="menu"]');
    await page.keyboard.press("Escape");
    await page.getByTestId("admin-workplace").click();
    await expectAccessible(page, '[role="menu"]');
    await expectNoSidewaysScroll(page);
  });
}

test("a person switches from Admin to POS and back", async ({ page }) => {
  await openAdmin(page, 1440, 900);
  await page.getByTestId("admin-workplace").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  await page.getByTestId(`admin-workplace-operations-${MAIN_BRANCH}`).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("operations-shell")).toBeVisible();
  await expect(page).not.toHaveURL(/denied|unauthorized/);
  await page.getByTestId("operations-workplace").click();
  await page.getByTestId("operations-workplace-manage_business").click();
  await expect(page.getByTestId("admin-management-shell")).toBeVisible();
});

test("appearance changes at once, survives a reload and follows the system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await openAdmin(page, 1440, 900);
  const background = () => page.evaluate(() => getComputedStyle(document.querySelector(".bs-shell")!).backgroundColor);
  const light = await background();
  await page.getByTestId("account-menu-trigger").click();
  await page.getByTestId("account-theme-dark").click();
  await expect.poll(background).not.toBe(light);
  if (!(await page.getByRole("menu").isVisible())) await page.getByTestId("account-menu-trigger").click();
  await page.getByTestId("account-theme-system").click();
  await expect.poll(background).toBe(light);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(background).not.toBe(light);
  // The mocked session ends with the page; the choice must not.
  await page.reload();
  await expect(page.getByTestId("sign-in-page")).toBeVisible();
  await expect(page.getByRole("radio", { name: "System", exact: true })).toBeChecked();
});

test("groups fold, and each navigation mode keeps a way back", async ({ page }) => {
  await openAdmin(page, 1440, 900);
  const toggle = page.getByTestId("sidebar-nav-group-toggle-organization");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const mode = () => page.evaluate(() => document.documentElement.dataset.navigationMode);
  const button = page.getByTestId("shell-sidebar-mode-button");
  const seen = [await mode()];
  for (let i = 0; i < 4; i += 1) {
    await expect(button).toBeVisible();
    await button.click();
    await expect.poll(mode).not.toBe(seen.at(-1));
    seen.push(await mode());
    if (seen.at(-1) === seen[0]) break;
  }
  expect(seen.at(-1)).toBe(seen[0]);
});

for (const [name, width, height] of [["phone", 390, 844], ["small phone", 320, 640], ["tablet", 820, 1180]] as const) {
  test(`${name}: tabs, switcher and touch sizes`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openAdmin(page, width, height);
    await expect(page.getByTestId("admin-sidebar")).toBeHidden();
    await expectNoSidewaysScroll(page);
    await expectAccessible(page, ".app-top-bar");
    await expectAccessible(page, ".bs-tabs");
    const short = await page.locator(".bs-tabs a, .bs-tabs button").evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect()).filter((box) => box.height < 44 || box.width < 44).length,
    );
    expect(short).toBe(0);
    await page.getByTestId("admin-mobile-workplace").click();
    await expectAccessible(page, '[role="menu"]');
    await page.getByTestId(`admin-mobile-workplace-start_selling-${MAIN_BRANCH}`).click();
    await expect(page.getByTestId("operations-shell")).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
}

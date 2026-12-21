import { expect, test } from "@playwright/test";
import {
  INVITE_ID,
  installPersonalFixtures,
  MEMBERSHIP_ID,
  ORG_ID,
} from "./support/consumer-fixtures";
import {
  HANDOFF_TICKET,
  mockPlatformSession,
  signInAsPersonal,
  stubBusinessOrigin,
} from "./support/consumer-session";

const BUSINESS_ORIGIN = "http://pos.exits.localhost:2031";

test.describe("Pinoy One session and product boundaries (mocked Platform API)", () => {
  for (const route of ["/personal/home", "/settings/preferences"]) {
    test(`organization session is denied on ${route}`, async ({ page }) => {
      await mockPlatformSession(page, "Organization", { signedIn: true });
      await page.goto(route);

      await expect(page.getByTestId("account-class-denied")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("account-class-denied-business-link")).toHaveAttribute(
        "href",
        `${BUSINESS_ORIGIN}/sign-in`,
      );
      await expect(page.getByTestId("personal-shell")).toHaveCount(0);
      await expect(page.getByTestId("preferences-layout")).toHaveCount(0);
      await expect(page.locator(".operations-shell")).toHaveCount(0);
    });
  }

  for (const route of [
    "/sell",
    "/org/essentials",
    "/role/cashier",
    "/ui-standards",
    "/ui-standards/shadcn",
  ]) {
    test(`Business and DEV-only route ${route} is not part of the production app`, async ({
      page,
    }) => {
      await mockPlatformSession(page, "Personal");
      await installPersonalFixtures(page);
      await signInAsPersonal(page);

      await page.goto(route);
      await expect(page.getByTestId("not-found-page")).toBeVisible({ timeout: 20_000 });
      await expect(page.locator(".operations-shell")).toHaveCount(0);
    });
  }

  test("production navigation has no UI Standards entry", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page);
    await signInAsPersonal(page);

    await page.goto("/personal/home");
    await expect(page.getByTestId("personal-home-v3-page")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('a[href^="/ui-standards"]')).toHaveCount(0);
  });

  test("Switch to business hands off with a one-time ticket and never takes a Business session", async ({
    page,
  }) => {
    const { handoffRequests } = await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page);
    await stubBusinessOrigin(page);
    const loginCalls: string[] = [];
    page.on("request", (request) => {
      if (
        /\/auth\/(login|token|organization-context)/.test(request.url()) &&
        request.method() !== "GET"
      ) {
        loginCalls.push(request.url());
      }
    });
    await signInAsPersonal(page);
    loginCalls.length = 0;

    await page.goto("/personal/more");
    await page.getByTestId("more-switch-to-business").click();

    await page.waitForURL(`${BUSINESS_ORIGIN}/session/establish?ticket=${HANDOFF_TICKET}`, {
      timeout: 20_000,
    });
    expect(handoffRequests).toEqual([
      { targetApp: "organization", organizationId: ORG_ID, returnPath: null },
    ]);
    expect(loginCalls.filter((url) => !url.includes("/auth/token"))).toEqual([]);
  });

  test("workplace sign-in sends organization staff to Pinoy Business without a password", async ({
    page,
  }) => {
    await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page);
    await stubBusinessOrigin(page);
    await signInAsPersonal(page);

    await page.goto("/personal/workplaces");
    await page.getByTestId(`personal-workplace-sign-in-${MEMBERSHIP_ID}`).click();
    await expect(page.getByTestId("workplace-sign-in-username")).toBeVisible();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    await page.getByTestId("workplace-sign-in-submit").click();

    await page.waitForURL(`${BUSINESS_ORIGIN}/sign-in?login=paul%40ORG000111`, { timeout: 20_000 });
  });

  test("pending workplace invitation actions stay inside the content area", async ({ page }) => {
    await mockPlatformSession(page, "Personal");
    await installPersonalFixtures(page);
    await signInAsPersonal(page);

    await page.goto("/personal/workplaces");
    const main = await page.locator("main").boundingBox();
    const start = page.getByTestId(`personal-workplaces-start-accept-${INVITE_ID}`);
    const decline = page.getByTestId(`personal-workplaces-decline-${INVITE_ID}`);
    await expect(start).toBeVisible({ timeout: 20_000 });
    for (const action of [start, decline]) {
      const box = await action.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(main!.x);
      expect(box!.x + box!.width).toBeLessThanOrEqual(main!.x + main!.width);
    }

    await start.click();
    await expect(page.getByTestId(`personal-workplaces-password-${INVITE_ID}`)).toBeVisible();
    const accept = await page.getByTestId(`personal-workplaces-accept-${INVITE_ID}`).boundingBox();
    expect(accept!.x).toBeGreaterThanOrEqual(main!.x);
  });

  test("staff login typed on Pinoy One points to Pinoy Business", async ({ page }) => {
    await mockPlatformSession(page, "Personal");
    await page.goto("/sign-in");
    await page.getByLabel("Email or staff login").fill("cashier@ORG123456");

    await expect(page.getByTestId("staff-login-business-link")).toHaveAttribute(
      "href",
      `${BUSINESS_ORIGIN}/sign-in?login=cashier%40ORG123456`,
    );
  });

  test("manifest identifies Pinoy One", async ({ request }) => {
    const manifest = await (await request.get("/manifest.webmanifest")).json();
    expect(manifest).toMatchObject({
      id: "/?app=pinoy-one",
      name: "Pinoy One",
      start_url: "/personal/home",
      display: "standalone",
    });
    expect(
      (await request.get("/manifest-personal.webmanifest")).headers()["content-type"],
    ).not.toContain("manifest");
  });
});

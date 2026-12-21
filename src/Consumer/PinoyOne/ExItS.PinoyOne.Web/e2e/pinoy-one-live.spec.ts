import { expect, test, type Page } from "@playwright/test";

/**
 * Live B3 verification against a real Platform API. Opt-in only: set PINOY_ONE_LIVE=1 and run Pinoy One
 * on http://one.exits.localhost:2130 proxied to a disposable Platform API whose ExItSApplicationHosts
 * lists one.exits.localhost (Consumer) and pos.exits.localhost (Business), with
 * PlatformAuthentication:Lifecycle:ExposeDebugTokens=true. Never run this against a shared or production API.
 * PINOY_ONE_LIVE_BUSINESS_TYPE_ID names an active business type in that disposable database.
 */
const LIVE = process.env.PINOY_ONE_LIVE === "1";
const CONSUMER = process.env.PINOY_ONE_LIVE_CONSUMER_ORIGIN ?? "http://one.exits.localhost:2130";
const BUSINESS_PROXY =
  process.env.PINOY_ONE_LIVE_BUSINESS_PROXY_ORIGIN ?? "http://pos.exits.localhost:2130";
const BUSINESS_TYPE_ID = process.env.PINOY_ONE_LIVE_BUSINESS_TYPE_ID ?? "";

test.describe.configure({ mode: "serial" });
test.skip(
  !LIVE,
  "Live verification runs only with PINOY_ONE_LIVE=1 against a disposable Platform API.",
);
test.use({ baseURL: CONSUMER, serviceWorkers: "block" });

type ApiResult = { status: number; body: Record<string, unknown> | null };

/** Same-origin Platform call from the page, with the antiforgery header the app itself sends. */
async function platformCall(
  page: Page,
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiResult> {
  return page.evaluate(
    async ({ method, path, body }) => {
      const csrf = await fetch("/platform-api/api/v1/platform/antiforgery/token", {
        credentials: "include",
      });
      const { headerName, token } = (await csrf.json()) as { headerName: string; token: string };
      const response = await fetch(`/platform-api${path}`, {
        method,
        credentials: "include",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          [headerName]: token,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await response.text();
      return {
        status: response.status,
        body: text ? (JSON.parse(text) as Record<string, unknown>) : null,
      };
    },
    { method, path, body },
  );
}

async function meStatus(page: Page): Promise<number> {
  return page.evaluate(
    async () =>
      (await fetch("/platform-api/api/v1/platform/auth/me", { credentials: "include" })).status,
  );
}

test("Consumer session, real Personal data, isolation and Business handoff", async ({
  page,
  context,
  browser,
}) => {
  test.setTimeout(180_000);
  const stamp = Date.now();
  const email = `b4.live.${stamp}@example.test`;
  const password = `B4-Live-${stamp}!a`;

  await page.goto("/sign-in");
  const registered = await platformCall(page, "POST", "/api/v1/platform/auth/register", {
    displayName: "B4 Live Personal",
    email,
  });
  expect(registered.status).toBe(200);
  const activationToken = String(registered.body?.debugToken ?? "");
  expect(activationToken).not.toBe("");
  const activated = await platformCall(page, "POST", "/api/v1/platform/auth/activate-account", {
    token: activationToken,
    password,
  });
  expect(activated.status).toBe(200);
  await context.clearCookies();

  await page.goto("/sign-in");
  await page.getByLabel("Email or staff login").fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByTestId("sign-in-submit").click();
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("personal-home-v3-page")).not.toHaveAttribute(
    "data-state",
    "error",
  );

  const consumerCookies = await context.cookies(CONSUMER);
  const session = consumerCookies.find((c) => c.name === ".ExItS.Consumer.Session");
  expect(session, "Consumer session cookie").toBeDefined();
  expect(session?.httpOnly).toBe(true);
  expect(consumerCookies.some((c) => c.name === ".ExItS.Platform.Auth")).toBe(false);
  expect(consumerCookies.some((c) => c.name.startsWith(".ExItS.Business"))).toBe(false);
  expect(await page.evaluate(() => document.cookie)).not.toContain("Session");

  const todoTitle = `B4 live todo ${stamp}`;
  const todo = await platformCall(page, "POST", "/api/v1/personal/todos", {
    title: todoTitle,
    priority: "Normal",
  });
  expect(todo.status, JSON.stringify(todo.body)).toBeLessThan(300);
  await page.goto("/personal/todo");
  await expect(page.getByTestId("personal-todo-hub")).toContainText(todoTitle, { timeout: 20_000 });

  const probe = await context.newPage();
  await probe.goto(`${BUSINESS_PROXY}/sign-in`);
  expect(await meStatus(probe)).toBe(401);
  await probe.close();

  expect(BUSINESS_TYPE_ID, "PINOY_ONE_LIVE_BUSINESS_TYPE_ID").not.toBe("");
  const started = await platformCall(page, "POST", "/api/v1/personal/start-business", {
    displayName: `B4 Live Store ${stamp}`,
    slug: `b4-live-${stamp}`,
    primaryBusinessTypeId: BUSINESS_TYPE_ID,
    productCode: "pinoy-business-pos",
    startAsTrial: false,
    payNow: false,
    activatePosEntitlement: false,
    activateProductAccess: true,
    assignPosOwnerRole: false,
  });
  expect(started.status, JSON.stringify(started.body)).toBe(201);
  expect(started.body?.organizationOwnerGranted).toBe(true);
  expect(started.body?.sessionToken ?? "").toBe("");
  expect(await meStatus(page)).toBe(200);

  // Same request body as createBusinessHandoffTicket. Without a POS plan the owner has no product
  // affiliation, so the Switch control stays hidden; its wiring is covered by the mocked suite.
  const handoff = await platformCall(page, "POST", "/api/v1/platform/auth/web-handoff", {
    targetApp: "organization",
    organizationId: started.body?.organizationId,
    returnPath: null,
  });
  expect(handoff.status, JSON.stringify(handoff.body)).toBe(200);
  const tickets = [String(handoff.body?.ticket ?? "")];
  expect(tickets[0]).not.toBe("");
  expect(handoff.body?.sessionToken).toBeUndefined();
  expect((await context.cookies(CONSUMER)).some((c) => c.name.startsWith(".ExItS.Business"))).toBe(
    false,
  );

  const businessContext = await browser.newContext({ serviceWorkers: "block" });
  const businessPage = await businessContext.newPage();
  await businessPage.goto(`${BUSINESS_PROXY}/sign-in`);
  const redeemed = await platformCall(
    businessPage,
    "POST",
    "/api/v1/platform/auth/web-handoff/redeem",
    {
      ticket: tickets[0],
    },
  );
  expect(redeemed.status, JSON.stringify(redeemed.body)).toBe(200);
  expect(String(redeemed.body?.sessionToken ?? "")).toMatch(/^business\./);
  const businessCookies = await businessContext.cookies(BUSINESS_PROXY);
  expect(businessCookies.some((c) => c.name === ".ExItS.Business.Session" && c.httpOnly)).toBe(
    true,
  );
  expect(businessCookies.some((c) => c.name.startsWith(".ExItS.Consumer"))).toBe(false);
  expect(await meStatus(businessPage)).toBe(200);

  await page.goto("/personal/home");
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
  expect(await meStatus(page)).toBe(200);
  expect((await context.cookies(CONSUMER)).some((c) => c.name.startsWith(".ExItS.Business"))).toBe(
    false,
  );

  const consumerTicket = await platformCall(page, "POST", "/api/v1/platform/auth/web-handoff", {
    targetApp: "organization",
    organizationId: started.body?.organizationId,
    returnPath: null,
  });
  expect(consumerTicket.status).toBe(200);
  const crossRedeem = await platformCall(page, "POST", "/api/v1/platform/auth/web-handoff/redeem", {
    ticket: consumerTicket.body?.ticket,
  });
  expect(crossRedeem.status).toBeGreaterThanOrEqual(400);
  expect((await context.cookies(CONSUMER)).some((c) => c.name.startsWith(".ExItS.Business"))).toBe(
    false,
  );

  await page.getByTestId("account-menu-trigger").first().click();
  const logout = page.waitForResponse((r) => r.url().includes("/api/v1/platform/auth/logout"));
  await page.getByTestId("account-sign-out").click();
  expect((await logout).status()).toBeLessThan(300);
  await expect(page).toHaveURL(/\/sign-in/, { timeout: 20_000 });
  expect(await meStatus(page)).toBe(401);
  expect(await meStatus(businessPage)).toBe(200);

  await businessContext.close();
});

import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import {
  completeProfile,
  hasCookie,
  hasNoHorizontalOverflow,
  LIVE_ENV,
  meStatus,
  platformCall,
  publicUserId,
  registerConsumer,
  signInConsumer,
  signInConsumerByApi,
  type LiveConsumer,
} from "./support/live-stack";

/**
 * B4+B5 live acceptance. Opt-in only (PINOY_ONE_LIVE=1) against the disposable stack published in
 * the B45 handoff: Platform and POS APIs, PostgreSQL fixtures and Pinoy Business on 2031 belong to
 * that stack. Pinoy One runs on 2130 with B3-compatible proxies. See docs/runbooks/pinoy-one-launch.md.
 */
const { consumer: CONSUMER, business: BUSINESS } = LIVE_ENV;
const PREFERENCES_KEY = "exits.pos-client.ui-preferences.v1";

test.describe.configure({ mode: "serial" });
test.skip(
  !LIVE_ENV.enabled,
  "Live acceptance runs only with PINOY_ONE_LIVE=1 on a disposable stack.",
);
test.use({ baseURL: CONSUMER, serviceWorkers: "block" });

type Actor = { context: BrowserContext; page: Page };

const state: {
  buyer?: LiveConsumer;
  buyerState?: Awaited<ReturnType<BrowserContext["storageState"]>>;
  owner?: Actor;
  invitee?: LiveConsumer;
  orderId?: string;
  relationshipId?: string;
} = {};

async function newActor(browser: Browser): Promise<Actor> {
  const context = await browser.newContext({ serviceWorkers: "block" });
  return { context, page: await context.newPage() };
}

/**
 * Opens a Business tab bound to a branch. Pinoy Business keeps the workspace binding in the running
 * app, so later Business pages are reached with in-app navigation rather than full page loads.
 */
async function openBusinessWorkspace(context: BrowserContext): Promise<Page> {
  const page = await context.newPage();
  await page.goto(`${BUSINESS}/workspace`);
  const branch = process.env.PINOY_ONE_LIVE_SELLER_BRANCH_ID
    ? page.getByTestId(`workspace-branch-${process.env.PINOY_ONE_LIVE_SELLER_BRANCH_ID}`)
    : page.locator('[data-testid^="workspace-branch-"]:not([data-testid*="-meta-"])').first();
  await branch.click();
  await page.getByTestId("workspace-destination-manage_business").click();
  await page.waitForURL((url) => url.pathname !== "/workspace", { timeout: 30_000 });
  return page;
}

async function businessNavigate(page: Page, path: string): Promise<void> {
  await page.evaluate((target) => {
    window.history.pushState({}, "", target);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, path);
  await page.waitForURL((url) => url.pathname === path.split("?")[0], { timeout: 20_000 });
}

function requireSeller(): void {
  test.skip(
    !LIVE_ENV.sellerOrganizationId ||
      !LIVE_ENV.sellerPublicId ||
      !LIVE_ENV.sellerOwnerLogin ||
      !LIVE_ENV.sellerOwnerPassword,
    "Seller fixture (PINOY_ONE_LIVE_SELLER_*) not provided by the disposable stack.",
  );
}

test("A/B: Consumer account, To-do, Utang and People persist across reload", async ({
  page,
  context,
}) => {
  test.setTimeout(240_000);
  const buyer = await registerConsumer(page, "buyer");
  state.buyer = buyer;
  await signInConsumer(page, buyer.email, buyer.password);

  const consumerCookies = await context.cookies(CONSUMER);
  expect(consumerCookies.find((c) => c.name === ".ExItS.Consumer.Session")?.httpOnly).toBe(true);
  expect(consumerCookies.some((c) => c.name.startsWith(".ExItS.Business"))).toBe(false);
  expect(await page.evaluate(() => document.cookie)).not.toContain("Session");

  // To-do through the real form.
  const todoTitle = `Acceptance todo ${Date.now()}`;
  await page.goto("/personal/todo");
  await page.getByTestId("todo-new-todo").click();
  const form = page.getByTestId("todo-create-form");
  await expect(form).toBeVisible();
  await form.getByRole("textbox").first().fill(todoTitle);
  const created = page.waitForResponse(
    (r) => r.url().includes("/api/v1/personal/todos") && r.request().method() === "POST",
  );
  await page.getByTestId("todo-create-submit").click();
  expect((await created).status()).toBeLessThan(300);
  await page.reload();
  await expect(page.getByTestId("personal-todo-hub")).toContainText(todoTitle, { timeout: 20_000 });

  // Utang with the same requests the record and update sheets send.
  const me = await platformCall(page, "GET", "/api/v1/personal/me");
  const userIdentityId = String(me.body?.userIdentityId ?? "");
  expect(userIdentityId).not.toBe("");
  const personName = `Acceptance Friend ${Date.now() % 100000}`;
  const contact = await platformCall(page, "POST", "/api/v1/personal/utang/contacts", {
    displayName: personName,
  });
  expect(contact.status, JSON.stringify(contact.body)).toBeLessThan(300);
  const relationship = await platformCall(page, "POST", "/api/v1/personal/utang/relationships", {
    creditorUserIdentityId: userIdentityId,
    creditorContactId: null,
    debtorUserIdentityId: null,
    debtorContactId: contact.body?.id,
    currencyCode: "PHP",
    initialLoanAmount: 500,
    initialLoanNotes: "Acceptance loan",
    shareWithCounterparty: false,
  });
  expect(relationship.status, JSON.stringify(relationship.body)).toBeLessThan(300);
  const relationshipId = String(relationship.body?.id ?? relationship.body?.relationshipId ?? "");
  expect(relationshipId).not.toBe("");
  const balanceBefore = await platformCall(
    page,
    "GET",
    `/api/v1/personal/utang/relationships/${relationshipId}/balance`,
  );
  const added = await platformCall(
    page,
    "POST",
    `/api/v1/personal/utang/relationships/${relationshipId}/entries`,
    {
      entryType: "Loan",
      amount: 250,
      expectedVersion: balanceBefore.body?.version ?? null,
      notes: "Acceptance top-up",
    },
  );
  expect(added.status, JSON.stringify(added.body)).toBeLessThan(300);

  await page.goto("/personal/utang/lent");
  await page.reload();
  await expect(page.locator("body")).toContainText(personName, { timeout: 20_000 });
  await page.goto(`/personal/utang/relationships/${relationshipId}`);
  await page.reload();
  await expect(page.locator("body")).toContainText(personName, { timeout: 20_000 });
  await expect(page.locator("body")).toContainText(/750/);
  const balance = await platformCall(
    page,
    "GET",
    `/api/v1/personal/utang/relationships/${relationshipId}/balance`,
  );
  expect(balance.body?.currentBalance).toBe(750);
  const detail = await platformCall(
    page,
    "GET",
    `/api/v1/personal/utang/relationships/${relationshipId}`,
  );
  expect(detail.status).toBe(200);
  expect(detail.body?.isLedgerOwner ?? true).toBe(true);

  await page.goto("/personal/people");
  await page.reload();
  await expect(page.locator("body")).toContainText(personName, { timeout: 20_000 });

  // Consumer preferences live in Consumer storage only.
  await page.evaluate((key) => {
    const current = JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, unknown>;
    localStorage.setItem(key, JSON.stringify({ ...current, theme: "dark", locale: "en" }));
  }, PREFERENCES_KEY);
  await page.reload();
  await expect(page.getByTestId("personal-shell")).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), PREFERENCES_KEY)).toContain(
    '"dark"',
  );

  // Scenario E checks that another Personal account cannot read this ledger.
  state.relationshipId = relationshipId;
  if (!LIVE_ENV.inviteeLogin) {
    const strangerContext = await page.context().browser()!.newContext({ serviceWorkers: "block" });
    state.invitee = await registerConsumer(await strangerContext.newPage(), "stranger");
    await strangerContext.close();
  }

  await completeProfile(page, buyer);
  state.buyerState = await context.storageState();
});

test("D: owner switches to Business and returns to Pinoy One", async ({ browser }) => {
  test.setTimeout(180_000);
  requireSeller();
  const owner = await newActor(browser);
  state.owner = owner;
  await signInConsumerByApi(owner.page, LIVE_ENV.sellerOwnerLogin, LIVE_ENV.sellerOwnerPassword);
  await owner.page.evaluate((key) => {
    const current = JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, unknown>;
    localStorage.setItem(key, JSON.stringify({ ...current, primaryColor: "rose" }));
  }, PREFERENCES_KEY);

  await owner.page.getByTestId("account-menu-trigger").first().click();
  const switchControl = owner.page.getByTestId("account-switch-to-business");
  await expect(switchControl).toBeVisible({ timeout: 20_000 });
  await switchControl.click();
  if (owner.page.url().includes("/personal/businesses")) {
    await owner.page
      .getByRole("button", { name: /open|switch|enter/i })
      .first()
      .click();
  }
  await owner.page.waitForURL((url) => url.origin === new URL(BUSINESS).origin, {
    timeout: 30_000,
  });
  await owner.page.waitForURL((url) => !url.pathname.startsWith("/session/establish"), {
    timeout: 30_000,
  });
  expect(new URL(owner.page.url()).pathname).not.toBe("/sign-in");
  await expect(owner.page.getByTestId("workspace-context")).toBeVisible({ timeout: 20_000 });
  await expect(owner.page.getByTestId("workspace-context")).toBeVisible({ timeout: 20_000 });
  expect(new URL(owner.page.url()).search).not.toContain("ticket=");
  expect(await hasCookie(owner.context, BUSINESS, ".ExItS.Business.Session")).toBe(true);
  expect(await hasCookie(owner.context, BUSINESS, ".ExItS.Consumer")).toBe(false);
  expect(await hasCookie(owner.context, CONSUMER, ".ExItS.Business")).toBe(false);
  expect(await meStatus(owner.page)).toBe(200);
  expect(
    (await owner.page.evaluate((key) => localStorage.getItem(key), PREFERENCES_KEY)) ?? "",
    "Business keeps its own preferences",
  ).not.toContain('"rose"');

  await owner.page.getByTestId("account-menu-trigger").first().click();
  await owner.page.getByTestId("account-open-pinoy-one").click();
  await owner.page.waitForURL((url) => url.origin === new URL(CONSUMER).origin, {
    timeout: 30_000,
  });
  await expect(owner.page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
  expect(new URL(owner.page.url()).pathname.startsWith("/personal")).toBe(true);
  expect(new URL(owner.page.url()).search).not.toContain("ticket=");
  expect(await meStatus(owner.page)).toBe(200);
});

test("C: storefront, cart, checkout, seller fulfillment and Consumer order status", async ({
  browser,
}) => {
  test.setTimeout(300_000);
  requireSeller();
  expect(state.buyerState, "buyer from scenario A").toBeDefined();
  expect(state.owner, "owner from scenario D").toBeDefined();
  const owner = state.owner!;
  const buyerContext = await browser.newContext({
    serviceWorkers: "block",
    storageState: state.buyerState,
  });
  const buyer = await buyerContext.newPage();
  await buyer.goto("/personal/home");
  await expect(buyer.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
  const buyerPublicId = await publicUserId(buyer);

  // Seller adds the buyer by ExItS ID on Pinoy Business, which creates both the Platform link
  // request and the POS customer record.
  const businessPage = await openBusinessWorkspace(owner.context);
  await businessNavigate(businessPage, "/customers/new/person");
  await businessPage.getByTestId("customer-create-kind-exits").click();
  await businessPage.getByTestId("qr-manual-id").fill(buyerPublicId);
  await businessPage.getByTestId("qr-manual-submit").click();
  await expect(businessPage.getByTestId("customer-info-section")).toBeVisible({ timeout: 20_000 });
  await expect(businessPage.getByTestId("customer-exits-id")).toHaveValue(buyerPublicId);
  await businessPage.getByTestId("customer-save").click();
  await businessPage.waitForURL(/\/customers\/[0-9a-f-]{36}/i, { timeout: 30_000 });

  await buyer.goto("/personal/customer-links");
  const accept = buyer.locator('[data-testid^="customer-link-accept-"]').first();
  await expect(accept).toBeVisible({ timeout: 20_000 });
  await accept.click();
  await expect(accept).toBeHidden({ timeout: 20_000 });

  await buyer.goto(`/store/${LIVE_ENV.sellerPublicId}`);
  await buyer.getByTestId("public-store-continue").click();
  await buyer.waitForURL(/\/personal\/linked-merchants\/[^/]+\/shop/, { timeout: 30_000 });
  const products = buyer.getByTestId("storefront-products");
  await expect(products).toBeVisible({ timeout: 30_000 });
  const productButton = LIVE_ENV.productName
    ? products.getByRole("button", { name: new RegExp(LIVE_ENV.productName, "i") }).first()
    : products.getByRole("button").first();
  await productButton.click();
  await buyer.getByTestId("merchant-shop-cart-action").first().click();
  await expect(buyer.getByTestId("merchant-shop-cart-page")).toBeVisible({ timeout: 20_000 });
  await buyer.getByTestId("shop-cart-checkout").click();
  await expect(buyer.getByTestId("merchant-checkout-page")).toBeVisible({ timeout: 20_000 });
  const cash = buyer.getByTestId("payment-cash");
  if (await cash.isVisible().catch(() => false)) {
    await cash.click();
  }
  const placed = buyer.waitForResponse(
    (r) => r.url().includes("/customer-orders/") && r.request().method() === "POST",
  );
  await buyer.getByTestId("place-order").click();
  expect((await placed).status()).toBeLessThan(300);
  await buyer.waitForURL(/\/personal\/orders\/[0-9a-f-]{36}/i, { timeout: 30_000 });
  const orderId = buyer.url().split("/personal/orders/")[1]!.split(/[?#]/)[0]!;
  state.orderId = orderId;
  await expect(buyer.getByTestId("my-order-detail-page")).toBeVisible();

  // Seller sees and fulfils it on Pinoy Business.
  await businessNavigate(businessPage, `/orders/${orderId}`);
  await expect(businessPage.getByTestId("seller-order-detail-page")).toBeVisible({
    timeout: 30_000,
  });
  const steps = [
    "accept",
    "startpreparing",
    "markready",
    "outfordelivery",
    "markdelivered",
    "markcollected",
    "complete",
  ];
  for (let round = 0; round < 12; round += 1) {
    const cashInput = businessPage.getByTestId("cash-received-input");
    if (await cashInput.isVisible().catch(() => false)) {
      await cashInput.fill("100000");
      await businessPage.getByTestId("confirm-cash-received").click();
      await businessPage.waitForTimeout(750);
      continue;
    }
    let acted = false;
    for (const step of steps) {
      const action = businessPage.getByTestId(`seller-action-${step}`);
      if ((await action.isVisible().catch(() => false)) && (await action.isEnabled())) {
        await action.click();
        await businessPage.waitForTimeout(750);
        acted = true;
        break;
      }
    }
    if (!acted) {
      break;
    }
  }
  await expect(businessPage.getByTestId("seller-order-actions")).not.toContainText(/accept/i);

  await buyer.reload();
  await expect(buyer.getByTestId("order-status-section")).toContainText(
    /complete|collected|delivered/i,
    {
      timeout: 30_000,
    },
  );
  await buyer.goto("/personal/orders");
  await expect(buyer.getByTestId("my-orders-page")).toBeVisible({ timeout: 20_000 });
  await businessPage.close();
  await buyerContext.close();
});

test("E: workplace invitation, acceptance and separate staff sign-in on Business", async ({
  browser,
}) => {
  test.setTimeout(240_000);
  requireSeller();
  const owner = state.owner!;
  const seeded = Boolean(LIVE_ENV.invitationId && LIVE_ENV.inviteeLogin);
  const invitee: LiveConsumer | undefined = seeded
    ? {
        email: LIVE_ENV.inviteeLogin,
        password: LIVE_ENV.inviteePassword,
        displayName: LIVE_ENV.inviteeLogin.split("@")[0]!,
      }
    : state.invitee;
  expect(invitee, "workplace invitee").toBeDefined();
  const actor = await newActor(browser);
  await signInConsumerByApi(actor.page, invitee!.email, invitee!.password);
  if (state.relationshipId) {
    const foreign = await platformCall(
      actor.page,
      "GET",
      `/api/v1/personal/utang/relationships/${state.relationshipId}`,
    );
    expect(foreign.status, "another account cannot read the buyer's ledger").toBeGreaterThanOrEqual(
      400,
    );
  }

  let invitationId = LIVE_ENV.invitationId;
  if (!seeded) {
    await completeProfile(actor.page, invitee!);
    const inviteePublicId = await publicUserId(actor.page);
    const businessPage = await owner.context.newPage();
    await businessPage.goto(`${BUSINESS}/`);
    const invitation = await platformCall(
      businessPage,
      "POST",
      `/api/v1/platform/organizations/${LIVE_ENV.sellerOrganizationId}/invitations`,
      { publicUserIdOrQrPayload: inviteePublicId, role: "OrganizationMember", productRole: null },
    );
    expect(invitation.status, JSON.stringify(invitation.body)).toBeLessThan(300);
    invitationId = String(invitation.body?.id ?? "");
    await businessPage.close();
  }
  expect(invitationId).not.toBe("");

  await actor.page.goto("/personal/workplaces");
  const start = actor.page.getByTestId(`personal-workplaces-start-accept-${invitationId}`);
  await expect(start).toBeVisible({ timeout: 20_000 });
  await start.click();
  const staffPassword = `B45-Staff-${Date.now()}!a`;
  await actor.page.getByTestId(`personal-workplaces-password-${invitationId}`).fill(staffPassword);
  await actor.page.getByTestId(`personal-workplaces-accept-${invitationId}`).click();
  const staffLoginNode = actor.page.getByTestId("personal-workplaces-accepted-login");
  await expect(staffLoginNode).toBeVisible({ timeout: 20_000 });
  const staffLogin =
    ((await staffLoginNode.textContent()) ?? "").match(/[^\s]+@ORG\d{6}/i)?.[0] ?? "";
  expect(staffLogin, "generated staff login").toMatch(/@ORG\d{6}$/i);
  expect(staffLogin.toLowerCase()).not.toBe(invitee!.email.toLowerCase());

  await actor.page.goto("/personal/workplaces");
  await actor.page.locator('[data-testid^="personal-workplace-sign-in-"]').first().click();
  const dialog = actor.page.getByTestId("workplace-sign-in-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('input[type="password"]')).toHaveCount(0);
  await expect(actor.page.getByTestId("workplace-sign-in-username")).toHaveValue(staffLogin);
  await actor.page.getByTestId("workplace-sign-in-submit").click();
  await actor.page.waitForURL((url) => url.origin === new URL(BUSINESS).origin, {
    timeout: 30_000,
  });
  const signInUrl = new URL(actor.page.url());
  expect(signInUrl.pathname).toBe("/sign-in");
  expect(signInUrl.searchParams.get("login")).toBe(staffLogin);
  const loginField = actor.page.locator('input[name="usernameOrEmail"]');
  await expect(loginField).toHaveValue(staffLogin, { timeout: 20_000 });
  expect(await hasCookie(actor.context, BUSINESS, ".ExItS.Business.Session")).toBe(false);

  await actor.page.locator('input[name="password"]').fill(staffPassword);
  await actor.page.getByTestId("sign-in-submit").click();
  await actor.page.waitForURL((url) => url.pathname !== "/sign-in", { timeout: 30_000 });
  expect(await hasCookie(actor.context, BUSINESS, ".ExItS.Business.Session")).toBe(true);
  const staffMe = await platformCall(actor.page, "GET", "/api/v1/platform/auth/me");
  expect(staffMe.status).toBe(200);
  expect(JSON.stringify(staffMe.body).toLowerCase()).toContain(staffLogin.toLowerCase());
  expect(JSON.stringify(staffMe.body).toLowerCase()).not.toContain(
    `"email":"${invitee!.email.toLowerCase()}"`,
  );

  const consumerTab = await actor.context.newPage();
  await consumerTab.goto(`${CONSUMER}/personal/home`);
  await expect(consumerTab.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
  expect(await meStatus(consumerTab)).toBe(200);
  await actor.context.close();
});

test("F: Consumer and Business sessions sign out independently", async () => {
  test.setTimeout(120_000);
  requireSeller();
  const owner = state.owner!;
  const businessPage = await owner.context.newPage();
  await businessPage.goto(`${BUSINESS}/`);
  expect(await meStatus(businessPage)).toBe(200);

  await owner.page.goto(`${CONSUMER}/personal/home`);
  await owner.page.getByTestId("account-menu-trigger").first().click();
  const logout = owner.page.waitForResponse((r) =>
    r.url().includes("/api/v1/platform/auth/logout"),
  );
  await owner.page.getByTestId("account-sign-out").click();
  expect((await logout).status()).toBeLessThan(300);
  await expect(owner.page).toHaveURL(/\/sign-in/, { timeout: 20_000 });
  expect(await meStatus(owner.page)).toBe(401);
  expect(await meStatus(businessPage)).toBe(200);

  const businessLogout = await platformCall(businessPage, "POST", "/api/v1/platform/auth/logout");
  expect(businessLogout.status).toBeLessThan(300);
  expect(await meStatus(businessPage)).toBe(401);
  await owner.context.close();
  state.owner = undefined;
});

test("G: Consumer core keeps working while POS is unavailable to this browser", async ({
  browser,
}) => {
  test.setTimeout(120_000);
  expect(state.buyerState, "buyer from scenario A").toBeDefined();
  const context = await browser.newContext({
    serviceWorkers: "block",
    storageState: state.buyerState,
  });
  await context.route("**/pos-api/**", (route) => route.abort("connectionrefused"));
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));

  for (const path of ["/personal/home", "/personal/todo", "/personal/utang", "/personal/people"]) {
    await page.goto(path);
    await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-testid$="-error"][role="alert"]')).toHaveCount(0);
  }
  await page.goto("/personal/todo");
  await expect(page.getByTestId("personal-todo-hub")).toBeVisible({ timeout: 20_000 });
  await page.goto("/personal/orders");
  await expect(page.getByTestId("personal-shell")).toBeVisible();
  expect(errors).toEqual([]);
  expect(await meStatus(page)).toBe(200);
  await context.close();
});

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

for (const viewport of VIEWPORTS) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`Live layout ${viewport.name} ${colorScheme}`, async ({ browser }, testInfo) => {
      test.setTimeout(120_000);
      expect(state.buyerState, "buyer from scenario A").toBeDefined();
      const context = await browser.newContext({
        serviceWorkers: "block",
        storageState: state.buyerState,
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme,
      });
      await context.addInitScript(
        ({ key, theme }) => {
          const current = JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, unknown>;
          localStorage.setItem(key, JSON.stringify({ ...current, theme }));
        },
        { key: PREFERENCES_KEY, theme: colorScheme },
      );
      const page = await context.newPage();
      for (const path of [
        "/personal/home",
        "/personal/todo",
        "/personal/utang",
        "/personal/orders",
      ]) {
        await page.goto(path);
        await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
        expect(await hasNoHorizontalOverflow(page), `${path} overflow`).toBe(true);
        await page.screenshot({
          path: testInfo.outputPath(
            `${viewport.name}-${colorScheme}${path.replaceAll("/", "-")}.png`,
          ),
        });
      }
      await context.close();
    });
  }
}

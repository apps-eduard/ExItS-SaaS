import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve("tmp-contact-details-shots");
await mkdir(outDir, { recursive: true });

const meId = "11111111-1111-1111-1111-111111111111";
const linkedId = "22222222-2222-2222-2222-222222222222";
const localId = "33333333-3333-3333-3333-333333333331";
const connectedId = "44444444-4444-4444-4444-444444444441";
const relLentLocal = "55555555-5555-5555-5555-555555555551";
const relBorrowLocal = "66666666-6666-6666-6666-666666666661";
const relLentConnected = "77777777-7777-7777-7777-777777777771";

const localContact = {
  id: localId,
  displayName: "Miguel Santos",
  phone: "+63 917 123 4567",
  email: "miguel@example.com",
  linkedUserIdentityId: null,
  resolvedPublicUserId: "EX-5555-1001",
  connectedAtUtc: null,
  status: "Active",
  createdAtUtc: "2026-08-01T00:00:00.000Z",
};

const connectedContact = {
  id: connectedId,
  displayName: "Ana Cruz",
  phone: null,
  email: "ana@exits.local",
  linkedUserIdentityId: linkedId,
  resolvedPublicUserId: "EX-9999-0001",
  connectedAtUtc: "2026-07-15T00:00:00.000Z",
  status: "Active",
  createdAtUtc: "2026-07-01T00:00:00.000Z",
};

const lentRel = {
  id: relLentLocal,
  perspective: "lent",
  creditorUserIdentityId: meId,
  creditorContactId: null,
  debtorUserIdentityId: null,
  debtorContactId: localId,
  currencyCode: "PHP",
  currentBalance: 4250.5,
  dueDateUtc: null,
  status: "Active",
  version: 1,
  updatedAtUtc: "2026-08-20T00:00:00.000Z",
  isLedgerOwner: true,
};

const borrowedLocalRel = {
  id: relBorrowLocal,
  perspective: "borrowed",
  creditorUserIdentityId: null,
  creditorContactId: localId,
  debtorUserIdentityId: meId,
  debtorContactId: null,
  currencyCode: "PHP",
  currentBalance: 750,
  dueDateUtc: null,
  status: "Active",
  version: 1,
  updatedAtUtc: "2026-08-18T00:00:00.000Z",
  isLedgerOwner: true,
};

const connectedLentRel = {
  id: relLentConnected,
  perspective: "lent",
  creditorUserIdentityId: meId,
  creditorContactId: null,
  debtorUserIdentityId: linkedId,
  debtorContactId: connectedId,
  currencyCode: "PHP",
  currentBalance: 12000,
  dueDateUtc: null,
  status: "Active",
  version: 2,
  updatedAtUtc: "2026-09-01T00:00:00.000Z",
  isLedgerOwner: true,
  isSharedLedger: true,
  shareOutcome: "Shared",
};

const session = {
  userId: meId,
  sessionId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
  accountClass: "Personal",
  username: "demo@exits.local",
  displayName: "Demo User",
  email: "demo@exits.local",
  homeOrganizationId: null,
  organizationContextLocked: false,
  expiresAtUtc: "2099-01-01T00:00:00.000Z",
};

function json(route, status, body) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function installMocks(page) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/antiforgery/token")) {
      return json(route, 200, { headerName: "X-XSRF-TOKEN", token: "e2e-mock" });
    }
    if (url.includes("/auth/me")) {
      return json(route, 200, session);
    }
    if (url.includes("/utang/contacts")) {
      return json(route, 200, [localContact, connectedContact]);
    }
    if (url.includes("/personal/connections") && !url.includes("connection-request")) {
      return json(route, 200, []);
    }
    if (url.includes("/relationships/lent")) {
      return json(route, 200, [lentRel, connectedLentRel]);
    }
    if (url.includes("/relationships/borrowed")) {
      return json(route, 200, [borrowedLocalRel]);
    }
    if (url.includes("/notifications/unread-count")) {
      return json(route, 200, { count: 0 });
    }
    if (url.includes("/shared-utang-preferences")) {
      return json(route, 200, {
        id: "88888888-8888-8888-8888-888888888881",
        ownerUserIdentityId: meId,
        counterpartyUserIdentityId: linkedId,
        receiveSharedUtang: true,
        autoAcceptSharedUtang: false,
        sharedUtangNotifications: true,
        version: 1,
        updatedAtUtc: "2026-08-01T00:00:00.000Z",
      });
    }
    return json(route, 200, {});
  });
}

const browser = await chromium.launch({ headless: true });

async function shotContact(page, contactId, fileName) {
  await page.goto(`http://127.0.0.1:2030/personal/people/${contactId}`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("[data-testid=person-detail-page]", { timeout: 25000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outDir, fileName), fullPage: true });
  const status = await page.locator("[data-testid=person-detail-status]").innerText();
  const finance = await page.locator("[data-testid=person-detail-finance]").innerText();
  const owes = await page.locator("[data-testid=person-detail-owes-you]").innerText();
  const owe = await page.locator("[data-testid=person-detail-you-owe]").innerText();
  const net = await page.locator("[data-testid=person-detail-net-balance]").innerText();
  console.log(`${fileName} STATUS=${status.replace(/\n/g, " ")}`);
  console.log(`${fileName} OWES=${owes.replace(/\n/g, " ")} YOU_OWE=${owe.replace(/\n/g, " ")} NET=${net.replace(/\n/g, " ")}`);
}

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const mobilePage = await mobile.newPage();
await installMocks(mobilePage);
await shotContact(mobilePage, localId, "contact-details-local-mobile.png");
await shotContact(mobilePage, connectedId, "contact-details-connected-mobile.png");

const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const desktopPage = await desktop.newPage();
await installMocks(desktopPage);
await shotContact(desktopPage, localId, "contact-details-local-desktop.png");
await shotContact(desktopPage, connectedId, "contact-details-connected-desktop.png");

const narrow = await browser.newContext({ viewport: { width: 320, height: 700 } });
const narrowPage = await narrow.newPage();
await installMocks(narrowPage);
await narrowPage.goto(`http://127.0.0.1:2030/personal/people/${localId}`, {
  waitUntil: "domcontentloaded",
});
await narrowPage.waitForSelector("[data-testid=person-detail-qa]", { timeout: 25000 });
await narrowPage.screenshot({
  path: path.join(outDir, "contact-details-qa-narrow-320.png"),
  fullPage: false,
});
const connectedNarrow = await narrow.newPage();
await installMocks(connectedNarrow);
await connectedNarrow.goto(`http://127.0.0.1:2030/personal/people/${connectedId}`, {
  waitUntil: "domcontentloaded",
});
await connectedNarrow.waitForSelector("[data-testid=person-detail-qa-options]", {
  timeout: 25000,
});
await connectedNarrow.getByTestId("person-detail-qa-options").click();
await connectedNarrow.waitForSelector("[data-testid=person-detail-options-sheet]", {
  timeout: 10000,
});
await connectedNarrow.screenshot({
  path: path.join(outDir, "contact-details-options-sheet-connected-narrow.png"),
  fullPage: false,
});

await browser.close();
console.log("OUT_DIR=" + outDir);
console.log("DONE");
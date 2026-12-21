/**
 * POS-PH-PSGC-DELIVERY-AREAS-01 — live authenticated PSGC delivery-area UI evidence.
 * Requires LocalValidation Platform :8091, POS :8092, Joe store pilot, and an explicit
 * POS_WEB_E2E_BASE_URL for this application (never the protected :5177 Docker UI).
 */
import { expect, test, type Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { completeOfflinePinSetupIfNeeded, clientNavigate } from "./mock-bound-session";
import { readLocalValidationSharedPassword } from "./helpers/local-validation-password";

const ORG_ID = "37acc96a-d5f3-4e0c-8233-d104790caf30";
const BRANCH_ID = "70fddbbb-0208-4be9-a543-426f1b217bfc";
const BUYER_EMAIL = "pilot.buyer.767012@exits.local";
const APP = process.env.POS_WEB_E2E_BASE_URL?.trim() ?? "";
const BACOLOD_PSGC = "1830200000";
const MURCIA_PSGC = "1804520000";
const NIR_REGION = "1800000000";

function readPilotOwnerEmail(): string | null {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 12; i += 1) {
    const candidate = path.join(dir, ".tmp-pilot-email.txt");
    if (existsSync(candidate)) {
      const email = readFileSync(candidate, "utf8").trim();
      return email.length > 0 ? email : null;
    }
    if (existsSync(path.join(dir, "ExItS.slnx"))) {
      return null;
    }
    dir = path.dirname(dir);
  }
  return null;
}

async function requireLiveApis(request: import("@playwright/test").APIRequestContext) {
  const platform = await request.get("http://127.0.0.1:8091/health").catch(() => null);
  test.skip(!platform || !platform.ok(), "Platform API :8091 not reachable");
  test.skip(!APP, "POS_WEB_E2E_BASE_URL required for live PSGC UI");
  const vite = await request.get(`${APP}/`).catch(() => null);
  test.skip(!vite || !vite.ok(), "POS Web app required for live PSGC UI");
  const email = readPilotOwnerEmail();
  test.skip(!email, "No .tmp-pilot-email.txt");
  return { email: email!, password: readLocalValidationSharedPassword() };
}

async function bindOwnerManageBusiness(page: Page) {
  const manage = page.getByTestId("workspace-destination-manage_business");
  const orgPage = page.getByTestId("org-essentials-page");
  if (await orgPage.isVisible().catch(() => false)) {
    return;
  }
  await expect(manage).toBeVisible({ timeout: 45000 });
  await manage.click();
  await expect(orgPage).toBeVisible({ timeout: 45000 });
}

async function signInLive(
  page: Page,
  email: string,
  password: string,
  mode: "owner" | "personal",
) {
  await page.goto(`${APP}/sign-in`);
  await expect(page.getByTestId("sign-in-page")).toBeVisible({ timeout: 15000 });
  await page.getByLabel(/Email or staff login|Email or username/i).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByTestId("sign-in-submit").click();
  await expect.poll(async () => page.url(), { timeout: 90000 }).not.toMatch(/\/sign-in/);
  await completeOfflinePinSetupIfNeeded(page);
  if (mode === "owner") {
    await bindOwnerManageBusiness(page);
  }
}

async function openBranchAreas(page: Page) {
  await clientNavigate(page, `/org/branches/${BRANCH_ID}/fulfillment`);
  await expect(page.getByTestId("branch-fulfillment-edit")).toBeVisible({ timeout: 45000 });
  await page.getByTestId("branch-tab-areas").click();
  await expect(page.getByTestId("branch-delivery-areas")).toBeVisible();
}

test.describe("POS-PH-PSGC-DELIVERY-AREAS-01", () => {
  test("PSGC-UI-01 country Philippines read-only", async ({ page, request }) => {
    const { email, password } = await requireLiveApis(request);
    await signInLive(page, email, password, "owner");
    await openBranchAreas(page);
    await expect(page.getByTestId("delivery-area-country-readonly")).toContainText("Philippines (PH)");
    await expect(page.getByTestId("delivery-area-region-search")).toBeVisible();
    await expect(page.getByTestId("delivery-area-pick-region")).toBeVisible();
    await expect(page.getByTestId("delivery-area-country")).toHaveCount(0);
    await expect(page.getByTestId("delivery-area-city-list")).toHaveCount(0);
  });

  test("PSGC-UI-02..06 region city multi-select chip remove", async ({ page, request }) => {
    const { email, password } = await requireLiveApis(request);
    await signInLive(page, email, password, "owner");
    await openBranchAreas(page);

    const list = page.getByTestId("delivery-areas-list");
    const text = (await list.textContent()) ?? "";
    await page.getByTestId(`delivery-area-region-${NIR_REGION}`).click();
    await expect(page.getByTestId("delivery-area-city-list")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("delivery-area-region-selected")).toBeVisible();
    await expect(page.getByTestId("delivery-area-region-list")).toHaveCount(0);

    if (!/Bacolod/i.test(text)) {
      await page.getByTestId(`delivery-area-city-${BACOLOD_PSGC}`).locator("input").check();
      await expect(page.getByTestId("branch-fulfillment-ok")).toBeVisible({ timeout: 20000 });
    }
    await expect(list).toContainText(/Bacolod/i);

    if (!/Murcia/i.test((await list.textContent()) ?? "")) {
      await page.getByTestId("delivery-area-city-search").click();
      await expect(page.getByTestId("delivery-area-city-list")).toBeVisible({ timeout: 15000 });
      await page.getByTestId(`delivery-area-city-${MURCIA_PSGC}`).locator("input").check();
      await expect(page.getByTestId("branch-fulfillment-ok")).toBeVisible({ timeout: 20000 });
    }
    await expect(list).toContainText(/Murcia/i);

    await page.locator(".branch-area-chip").filter({ hasText: /Murcia/i }).getByTestId(/remove-delivery-area-/).click();
    await expect(page.getByTestId("branch-fulfillment-ok")).toBeVisible({ timeout: 20000 });
    await expect(list).not.toContainText(/Murcia/i);
    await expect(list).toContainText(/Bacolod/i);
  });

  test("PSGC-UI-07 360px region/city/chips usable", async ({ page, request }) => {
    const { email, password } = await requireLiveApis(request);
    await signInLive(page, email, password, "owner");
    await page.setViewportSize({ width: 360, height: 800 });
    await openBranchAreas(page);
    await expect(page.getByTestId("delivery-area-region-search")).toBeVisible();
    await expect(page.getByTestId("delivery-areas-list")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(overflow).toBeFalsy();
  });
});

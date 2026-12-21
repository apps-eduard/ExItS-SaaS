import { readFileSync } from "node:fs";
import { expect, type BrowserContext, type Page } from "@playwright/test";

/** Reads a password from a local, git-ignored file named by the environment. Never logged. */
function secretFromFile(variable: string): string {
  const path = process.env[variable];
  if (!path) {
    return "";
  }
  try {
    return readFileSync(path, "utf8").trim();
  } catch {
    return "";
  }
}

const sharedPassword = secretFromFile("PINOY_ONE_LIVE_SHARED_PASSWORD_FILE");

/**
 * Live acceptance configuration. Every value comes from the environment of a disposable stack;
 * nothing here may point at a shared or production API, and secrets are never committed.
 */
export const LIVE_ENV = {
  enabled: process.env.PINOY_ONE_LIVE === "1",
  consumer: process.env.PINOY_ONE_LIVE_CONSUMER_ORIGIN ?? "http://one.exits.localhost:2130",
  business: process.env.PINOY_ONE_LIVE_BUSINESS_ORIGIN ?? "http://pos.exits.localhost:2031",
  /** Disposable Mailpit HTTP API used to read activation links when debug tokens are off. */
  mailpit: process.env.PINOY_ONE_LIVE_MAILPIT_API ?? "",
  sellerOrganizationId: process.env.PINOY_ONE_LIVE_SELLER_ORG_ID ?? "",
  sellerPublicId: process.env.PINOY_ONE_LIVE_SELLER_PUBLIC_ID ?? "",
  sellerOwnerLogin: process.env.PINOY_ONE_LIVE_SELLER_OWNER_LOGIN ?? "",
  sellerOwnerPassword: process.env.PINOY_ONE_LIVE_SELLER_OWNER_PASSWORD ?? sharedPassword,
  productName: process.env.PINOY_ONE_LIVE_PRODUCT_NAME ?? "",
  /** Optional pre-seeded workplace invitation and its Personal invitee. */
  invitationId: process.env.PINOY_ONE_LIVE_INVITATION_ID ?? "",
  inviteeLogin: process.env.PINOY_ONE_LIVE_INVITEE_LOGIN ?? "",
  inviteePassword: process.env.PINOY_ONE_LIVE_INVITEE_PASSWORD ?? sharedPassword,
} as const;

/** Polls the disposable Mailpit inbox for the newest activation link sent to the address. */
async function activationTokenFromMailpit(email: string): Promise<string> {
  const base = LIVE_ENV.mailpit.replace(/\/$/, "");
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const search = await fetch(
      `${base}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}&limit=5`,
    );
    const found = (await search.json()) as { messages?: { ID: string }[] };
    const id = found.messages?.[0]?.ID;
    if (id) {
      const message = (await (await fetch(`${base}/api/v1/message/${id}`)).json()) as {
        Text?: string;
        HTML?: string;
      };
      const body = `${message.Text ?? ""}\n${message.HTML ?? ""}`.replaceAll("&amp;", "&");
      const match = body.match(/activate-account\?[^"'\s<>]*?token=([^&"'\s<>]+)/);
      if (match?.[1]) {
        return decodeURIComponent(match[1]);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return "";
}

export type ApiResult = { status: number; body: Record<string, unknown> | null };

/** Same-origin Platform call from the page, with the antiforgery header the app itself sends. */
export async function platformCall(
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
      let parsed: Record<string, unknown> | null = null;
      try {
        parsed = text ? (JSON.parse(text) as Record<string, unknown>) : null;
      } catch {
        parsed = { raw: text.slice(0, 200) };
      }
      return { status: response.status, body: parsed };
    },
    { method, path, body },
  );
}

export async function meStatus(page: Page): Promise<number> {
  return page.evaluate(
    async () =>
      (await fetch("/platform-api/api/v1/platform/auth/me", { credentials: "include" })).status,
  );
}

export type LiveConsumer = { email: string; password: string; displayName: string };

/**
 * Registers and activates a fresh Personal account. The activation token comes from the disposable
 * API's debug token when exposed, otherwise from the disposable Mailpit inbox.
 */
export async function registerConsumer(page: Page, label: string): Promise<LiveConsumer> {
  const stamp = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const consumer = {
    email: `b45.${label}.${stamp}@example.test`,
    password: `B45-${label}-${stamp}!a`,
    displayName: `B45 ${label} ${stamp.slice(-5)}`,
  };
  await page.goto(`${LIVE_ENV.consumer}/sign-in`);
  const registered = await platformCall(page, "POST", "/api/v1/platform/auth/register", {
    displayName: consumer.displayName,
    email: consumer.email,
  });
  expect(registered.status, JSON.stringify(registered.body)).toBe(200);
  let activationToken = String(registered.body?.debugToken ?? "");
  if (!activationToken && LIVE_ENV.mailpit) {
    activationToken = await activationTokenFromMailpit(consumer.email);
  }
  expect(activationToken, "activation token from debug token or Mailpit").not.toBe("");
  const activated = await platformCall(page, "POST", "/api/v1/platform/auth/activate-account", {
    token: activationToken,
    password: consumer.password,
  });
  expect(activated.status, JSON.stringify(activated.body)).toBe(200);
  await page.context().clearCookies();
  return consumer;
}

export async function signInConsumer(page: Page, login: string, password: string): Promise<void> {
  await page.goto(`${LIVE_ENV.consumer}/sign-in`);
  await page.getByLabel("Email or staff login").fill(login);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByTestId("sign-in-submit").click();
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
}

/**
 * Signs in with the same login request the sign-in form sends, from a static page on the Consumer
 * host. Avoids the sign-in page's provider probe, which shares the per-IP authentication limit.
 */
export async function signInConsumerByApi(
  page: Page,
  login: string,
  password: string,
): Promise<void> {
  await page.goto(`${LIVE_ENV.consumer}/favicon.svg`);
  const status = await page.evaluate(
    async ({ login, password }) =>
      (
        await fetch("/platform-api/api/v1/platform/auth/login", {
          method: "POST",
          credentials: "include",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ usernameOrEmail: login, password }),
        })
      ).status,
    { login, password },
  );
  expect(status, "Consumer API sign-in").toBe(200);
  await page.goto(`${LIVE_ENV.consumer}/personal/home`);
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 30_000 });
}

/** Fills the Personal profile fields Platform requires for customer links and staff acceptance. */
export async function completeProfile(page: Page, consumer: LiveConsumer): Promise<void> {
  const [first, ...rest] = consumer.displayName.split(" ");
  const mobile = `0917${String(Date.now()).slice(-7)}`;
  const updated = await platformCall(page, "PUT", "/api/v1/personal/profile", {
    displayName: consumer.displayName,
    firstName: first,
    lastName: rest.join(" ") || "Live",
    phone: mobile,
    country: "Philippines",
    addressLine1: "1 Acceptance Street",
    barangay: "Poblacion",
    cityMunicipality: "Makati",
    province: "Metro Manila",
    region: "NCR",
    postalCode: "1200",
  });
  expect(updated.status, JSON.stringify(updated.body)).toBeLessThan(300);
}

export async function publicUserId(page: Page): Promise<string> {
  const profile = await platformCall(page, "GET", "/api/v1/personal/profile");
  const me = await platformCall(page, "GET", "/api/v1/platform/auth/me");
  const id = String(profile.body?.publicUserId ?? me.body?.publicUserId ?? "");
  expect(id, "consumer public ExItS ID").not.toBe("");
  return id;
}

export async function hasCookie(
  context: BrowserContext,
  origin: string,
  prefix: string,
): Promise<boolean> {
  return (await context.cookies(origin)).some((cookie) => cookie.name.startsWith(prefix));
}

/** True when the page body does not scroll sideways at this viewport. */
export async function hasNoHorizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  );
}

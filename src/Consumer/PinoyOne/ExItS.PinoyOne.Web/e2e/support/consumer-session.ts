import { expect, type Page, type Route } from "@playwright/test";

export const PERSONAL_USER_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
export const STAFF_USER_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
export const STAFF_HOME_ORG_ID = "11111111-1111-1111-1111-111111111111";
export const HANDOFF_TICKET = "e2e-handoff-ticket";

type AccountClass = "Personal" | "Organization";

export type HandoffRequest = {
  targetApp: string;
  organizationId: string | null;
  returnPath: string | null;
};

export function json(route: Route, body: unknown, status = 200) {
  return route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}

function sessionBody(accountClass: AccountClass) {
  return accountClass === "Personal"
    ? {
        sessionId: "22222222-2222-2222-2222-222222222222",
        userId: PERSONAL_USER_ID,
        username: "paul@gmail.com",
        displayName: "Paul Personal",
        email: "paul@gmail.com",
        accountClass,
        homeOrganizationId: null,
        organizationContextLocked: false,
      }
    : {
        sessionId: "33333333-3333-3333-3333-333333333333",
        userId: STAFF_USER_ID,
        username: "cashier@ORG000001",
        displayName: "Cashier One",
        email: "cashier@ORG000001",
        accountClass,
        homeOrganizationId: STAFF_HOME_ORG_ID,
        organizationContextLocked: true,
      };
}

/**
 * Synthetic Platform auth for one browser page. Every other Platform call returns 404 unless a
 * fixture route registered later answers it first.
 */
export async function mockPlatformSession(
  page: Page,
  accountClass: AccountClass,
  options: { signedIn?: boolean } = {},
): Promise<{ handoffRequests: HandoffRequest[] }> {
  let signedIn = options.signedIn ?? false;
  const session = sessionBody(accountClass);
  const handoffRequests: HandoffRequest[] = [];

  await page.route("**/platform-api/**", async (route) => {
    const request = route.request();
    const url = request.url();
    const method = request.method();

    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return json(route, { headerName: "X-XSRF-TOKEN", token: "e2e-csrf" });
    }
    if (url.includes("/api/v1/platform/auth/me") && method === "GET") {
      return signedIn ? json(route, session) : json(route, {}, 401);
    }
    if (url.includes("/api/v1/platform/auth/login") && method === "POST") {
      signedIn = true;
      return json(route, { ...session, sessionToken: "must-not-persist" });
    }
    if (url.includes("/api/v1/platform/auth/token") && method === "POST") {
      return json(route, { accessToken: "e2e-personal-buyer-token", productAccessAllowed: false });
    }
    if (url.includes("/api/v1/platform/auth/web-handoff") && method === "POST") {
      handoffRequests.push(request.postDataJSON() as HandoffRequest);
      return json(route, { ticket: HANDOFF_TICKET, expiresAtUtc: "2026-12-21T00:05:00Z" });
    }
    if (url.includes("/api/v1/platform/auth/organizations") && method === "GET") {
      return json(route, []);
    }
    if (url.includes("/api/v1/platform/auth/logout") && method === "POST") {
      if (!request.headers()["x-xsrf-token"]) {
        return json(route, { detail: "antiforgery token required" }, 400);
      }
      signedIn = false;
      return route.fulfill({ status: 204, body: "" });
    }
    return json(route, {}, 404);
  });

  return { handoffRequests };
}

export async function signInAsPersonal(page: Page) {
  await page.goto("/sign-in");
  await page.getByLabel("Email or staff login").fill("paul@gmail.com");
  await page.getByRole("textbox", { name: "Password" }).fill("secret");
  await page.getByTestId("sign-in-submit").click();
  await expect(page.getByTestId("personal-shell")).toBeVisible({ timeout: 25_000 });
}

/** Captures navigation to Pinoy Business without needing a Business server. */
export async function stubBusinessOrigin(page: Page, origin = "http://pos.exits.localhost:2031") {
  await page.route(`${origin}/**`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: '<!doctype html><title>Pinoy Business stub</title><p data-testid="business-stub">Business</p>',
    }),
  );
}

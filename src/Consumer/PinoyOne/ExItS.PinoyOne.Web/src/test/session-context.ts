/**
 * Canonical Organization / Personal test session factories.
 *
 * Rules:
 * - Organization tests must use createOrganization* helpers (accountClass=Organization).
 * - Personal tests must use createPersonal* helpers (accountClass=Personal).
 * - Never default ambiguously between classes.
 *
 * Platform HTTP reads bodies via response.text() (see platform-http.ts). Always use
 * jsonResponse() so both .text() and .json() return the same payload — empty text()
 * mocks silently drop accountClass and trip RequireAccountClass.
 */
import { vi } from "vitest";
import type { BrowserSessionSnapshot } from "@/api/platform/browser-session";

/** Platform HTTP parses via response.text(); keep text + json consistent. */
export function jsonResponse(status: number, body: unknown, delayMs = 0): Promise<Response> {
  const response = {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => (body === null || body === undefined ? "" : JSON.stringify(body)),
  } as Response;

  if (delayMs === 0) {
    return Promise.resolve(response);
  }

  return new Promise((resolve) => {
    window.setTimeout(() => resolve(response), delayMs);
  });
}

/** Distinct deterministic IDs — do not reuse across unrelated identities. */
export const TEST_ORG_A_ID = "11111111-1111-1111-1111-111111111111";
export const TEST_ORG_B_ID = "22222222-2222-2222-2222-222222222222";
export const TEST_BRANCH_A_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
export const TEST_BRANCH_B_ID = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";
export const TEST_ACTOR_ID = "dddddddd-dddd-dddd-dddd-dddddddddddd";
export const TEST_SESSION_ID = "11111111-1111-1111-1111-111111111111";
export const TEST_PERSONAL_USER_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
export const TEST_PERSONAL_SESSION_ID = "99999999-9999-4999-8999-999999999999";

export type OrganizationTestContextOptions = {
  organizationId?: string;
  organizationName?: string;
  branchId?: string | null;
  branchName?: string;
  actorId?: string;
  userId?: string;
  displayName?: string;
  username?: string;
  email?: string;
  role?: string;
  productAccessAllowed?: boolean;
  organizationContextLocked?: boolean;
};

export type PersonalTestContextOptions = {
  userId?: string;
  displayName?: string;
  username?: string;
  email?: string;
};

export function createOrganizationSessionSnapshot(
  options: OrganizationTestContextOptions = {},
): BrowserSessionSnapshot {
  const organizationId = options.organizationId ?? TEST_ORG_A_ID;
  return {
    sessionId: TEST_SESSION_ID,
    userId: options.userId ?? options.actorId ?? TEST_ACTOR_ID,
    username: options.username ?? "org-cashier",
    displayName: options.displayName ?? "Org Cashier",
    email: options.email ?? "cashier@ORG000001",
    selectedOrganizationId: organizationId,
    accountClass: "Organization",
    homeOrganizationId: organizationId,
    organizationContextLocked: options.organizationContextLocked ?? true,
  };
}

export function createPersonalSessionSnapshot(
  options: PersonalTestContextOptions = {},
): BrowserSessionSnapshot {
  return {
    sessionId: TEST_PERSONAL_SESSION_ID,
    userId: options.userId ?? TEST_PERSONAL_USER_ID,
    username: options.username ?? "personal.user",
    displayName: options.displayName ?? "Personal User",
    email: options.email ?? "personal@example.com",
    selectedOrganizationId: null,
    accountClass: "Personal",
    homeOrganizationId: null,
    organizationContextLocked: false,
  };
}

type FetchHandler = (
  url: string,
  method: string,
  init?: RequestInit,
) => Promise<Response | null> | Response | null;

/**
 * Minimal Organization Platform session: auth/me + antiforgery + orgs/branches/token.
 * Does not include Sell readiness (device/shift/catalog).
 */
export function createOrganizationPlatformFetch(
  options: OrganizationTestContextOptions = {},
  extra?: FetchHandler,
) {
  const organizationId = options.organizationId ?? TEST_ORG_A_ID;
  const branchId = options.branchId === undefined ? TEST_BRANCH_A_ID : options.branchId;
  const session = createOrganizationSessionSnapshot(options);
  const orgName = options.organizationName ?? "Kizy Store";
  const branchName = options.branchName ?? "Main Branch";
  const role = options.role ?? "Cashier";
  const productAccessAllowed = options.productAccessAllowed ?? true;

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";

    if (extra) {
      const handled = await extra(url, method, init);
      if (handled) {
        return handled;
      }
    }

    if (url.includes("/api/v1/platform/auth/me")) {
      return jsonResponse(200, session);
    }
    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }
    if (url.includes("/api/v1/platform/auth/organizations") && method === "GET") {
      return jsonResponse(200, [
        {
          organizationId,
          displayName: orgName,
          slug: "kizy-store",
        },
      ]);
    }
    if (url.includes(`/organizations/${organizationId}/branches`) && method === "GET") {
      if (!branchId) {
        return jsonResponse(200, []);
      }
      return jsonResponse(200, [
        {
          id: branchId,
          organizationId,
          code: "MAIN",
          name: branchName,
          isPrimary: true,
          status: "Active",
        },
      ]);
    }
    if (url.includes("/api/v1/platform/auth/organization-context") && method === "PUT") {
      return jsonResponse(204, null);
    }
    if (url.includes(`/organizations/${organizationId}/branch-context`) && method === "PUT") {
      return jsonResponse(204, null);
    }
    if (url.includes("/api/v1/platform/auth/token") && method === "POST") {
      return jsonResponse(200, {
        accessToken: "in-memory-only",
        productAccessAllowed,
        mappedPosRoleCode: role,
        productLocalRoleCode: role,
        membershipRole: "OrganizationMember",
      });
    }
    if (url.includes("/api/v1/platform/auth/logout") && method === "POST") {
      return jsonResponse(204, null);
    }

    return jsonResponse(404, { detail: "not mocked" });
  });
}

/** Personal Platform session fetch — never includes Organization accountClass. */
export function createPersonalPlatformFetch(
  options: PersonalTestContextOptions = {},
  extra?: FetchHandler,
) {
  const session = createPersonalSessionSnapshot(options);

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";

    if (extra) {
      const handled = await extra(url, method, init);
      if (handled) {
        return handled;
      }
    }

    if (url.includes("/api/v1/platform/auth/me")) {
      return jsonResponse(200, session);
    }
    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }
    if (url.includes("/api/v1/platform/auth/organizations") && method === "GET") {
      return jsonResponse(200, []);
    }
    if (url.includes("/api/v1/platform/auth/logout") && method === "POST") {
      return jsonResponse(204, null);
    }

    return jsonResponse(404, { detail: "not mocked" });
  });
}

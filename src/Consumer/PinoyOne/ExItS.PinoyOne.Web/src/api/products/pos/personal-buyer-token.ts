import { AUTH_TOKEN_PATH, POS_PRODUCT_CODE } from "@/api/platform/browser-session";
import {
  buyerAccessTokenGeneration,
  getBuyerAccessToken,
  setBuyerAccessToken,
} from "@/api/products/pos/buyer-access-token";
import { platformRequest, PlatformApiError } from "@/api/platform/platform-http";

type EnsureResult = { ok: true } | { ok: false; detail: string };

/**
 * Token grants share Platform's per-IP sign-in rate limit, so concurrent callers (storefront pages,
 * ordering probes, checkout) wait on one grant instead of each requesting their own.
 */
let pending: Promise<EnsureResult> | null = null;
/** Session generation the pending grant was requested for; a cleared session never shares it. */
let pendingGeneration = -1;

/**
 * Ensures a Bearer token for Personal buyer POS customer-order routes.
 * Prefer an existing bound-workspace token; otherwise issue a session grant
 * without product entry (UserId-only introspection for storefront / place / mine).
 */
export async function ensurePersonalBuyerPosToken(): Promise<EnsureResult> {
  if (getBuyerAccessToken()) {
    return { ok: true };
  }
  const generation = buyerAccessTokenGeneration();
  if (!pending || pendingGeneration !== generation) {
    const request = requestBuyerToken().finally(() => {
      if (pending === request) {
        pending = null;
      }
    });
    pending = request;
    pendingGeneration = generation;
  }
  return pending;
}

async function requestBuyerToken(): Promise<EnsureResult> {
  const startedFor = buyerAccessTokenGeneration();
  const keep = (token: string): EnsureResult => {
    if (buyerAccessTokenGeneration() !== startedFor) {
      return { ok: false, detail: "The session changed while signing in to the store." };
    }
    setBuyerAccessToken(token);
    return { ok: true };
  };

  try {
    const grant = await platformRequest<{ accessToken?: string; AccessToken?: string }>({
      method: "POST",
      path: AUTH_TOKEN_PATH,
      body: { grantType: "session" },
    });
    const token = grant.accessToken ?? grant.AccessToken;
    if (!token) {
      return { ok: false, detail: "Personal access token was empty." };
    }
    return keep(token);
  } catch (error) {
    // Fallback: some environments require product code without org when a single membership exists.
    try {
      const grant = await platformRequest<{ accessToken?: string; AccessToken?: string }>({
        method: "POST",
        path: AUTH_TOKEN_PATH,
        body: { grantType: "session", productCode: POS_PRODUCT_CODE },
      });
      const token = grant.accessToken ?? grant.AccessToken;
      if (!token) {
        return { ok: false, detail: "Personal access token was empty." };
      }
      return keep(token);
    } catch (inner) {
      const detail =
        inner instanceof PlatformApiError
          ? (inner.problem.detail ?? inner.message)
          : error instanceof PlatformApiError
            ? (error.problem.detail ?? error.message)
            : "Could not issue personal POS access token.";
      return { ok: false, detail };
    }
  }
}

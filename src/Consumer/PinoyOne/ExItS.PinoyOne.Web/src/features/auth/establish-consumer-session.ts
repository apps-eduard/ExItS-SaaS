import { logoutSession } from "@/api/platform/platform-auth-client";
import { AUTH_ME_PATH, platformApiUrl } from "@/api/platform/browser-session";
import {
  CONSUMER_HANDOFF_FALLBACK_PATH,
  resolveHandoffDestination,
} from "@/features/auth/session-establish-destination";

export const WEB_HANDOFF_REDEEM_PATH = "/api/v1/platform/auth/web-handoff/redeem";

export type EstablishFailure =
  "missing" | "expired" | "used" | "wrong-app" | "invalid" | "mismatch" | "no-session" | "network";

export type EstablishResult = { ok: true; path: string } | { ok: false; error: EstablishFailure };

const REDEEM_ERRORS: Record<string, EstablishFailure> = {
  "application.auth.web_handoff_expired": "expired",
  "application.auth.web_handoff_replay": "used",
  "application.auth.web_handoff_unauthorized": "wrong-app",
  "application.auth.web_handoff_invalid": "invalid",
};

type RedeemedWire = {
  sessionToken?: string;
  returnPath?: string;
  targetApp?: string;
  accountClass?: string;
};

async function readErrorCode(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { errorCode?: unknown };
    return typeof body.errorCode === "string" ? body.errorCode : null;
  } catch {
    return null;
  }
}

async function hasConsumerSession(fetchImpl: typeof fetch): Promise<boolean> {
  try {
    const me = await fetchImpl(platformApiUrl(AUTH_ME_PATH), {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    if (!me.ok) {
      return false;
    }
    const body = (await me.json()) as { accountClass?: unknown };
    return typeof body.accountClass === "string" && body.accountClass.toLowerCase() === "personal";
  } catch {
    return false;
  }
}

/**
 * Redeems a Pinoy One handoff ticket on the Consumer host. Platform binds each ticket to one
 * application and deletes it on first use; this side additionally refuses anything that is not a
 * Personal ticket for a Personal account, so an organization session is never adopted here.
 */
export async function establishConsumerSession(input: {
  ticket: string;
  queryReturnPath: string | null;
  fetchImpl?: typeof fetch;
  signOut?: () => Promise<unknown>;
}): Promise<EstablishResult> {
  const fetchImpl = input.fetchImpl ?? fetch;
  const signOut = input.signOut ?? logoutSession;
  const ticket = input.ticket.trim();

  if (ticket.length === 0) {
    // A reload after a completed handoff has no ticket left; an existing Consumer session continues.
    return (await hasConsumerSession(fetchImpl))
      ? { ok: true, path: CONSUMER_HANDOFF_FALLBACK_PATH }
      : { ok: false, error: "missing" };
  }

  let redeem: Response;
  try {
    redeem = await fetchImpl(platformApiUrl(WEB_HANDOFF_REDEEM_PATH), {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
    });
  } catch {
    return { ok: false, error: "network" };
  }
  if (!redeem.ok) {
    const code = await readErrorCode(redeem);
    return { ok: false, error: (code && REDEEM_ERRORS[code]) || "invalid" };
  }

  const body = (await redeem.json().catch(() => ({}))) as RedeemedWire;
  const destination = resolveHandoffDestination({
    targetApp: body.targetApp,
    accountClass: body.accountClass,
    queryReturnPath: input.queryReturnPath,
    serverReturnPath: body.returnPath,
  });
  if (!destination.ok) {
    // The redeem response may already have set a cookie; drop it rather than keep a foreign session.
    await signOut().catch(() => undefined);
    return { ok: false, error: "mismatch" };
  }

  const sessionToken = body.sessionToken?.trim() ?? "";
  if (sessionToken.length === 0) {
    return { ok: false, error: "no-session" };
  }

  try {
    const me = await fetchImpl(platformApiUrl(AUTH_ME_PATH), {
      credentials: "include",
      headers: { Accept: "application/json", "X-ExItS-Session-Token": sessionToken },
    });
    if (!me.ok) {
      return { ok: false, error: "no-session" };
    }
  } catch {
    return { ok: false, error: "network" };
  }
  return { ok: true, path: destination.path };
}

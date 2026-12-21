import { ensureAccountProfile, listAccountProfiles } from "@/api/platform/platform-auth-client";
import { PlatformApiError, platformRequest } from "@/api/platform/platform-http";

/** Published Platform contract (B3). The target host redeems the ticket at `/session/establish`. */
export const WEB_HANDOFF_PATH = "/api/v1/platform/auth/web-handoff";
export const PINOY_ONE_HANDOFF_TARGET = "personal";

type WebHandoffCreatedWire = {
  ticket: string;
  targetApp: string;
  returnPath: string;
  expiresAtUtc: string;
};

export type PinoyOneHandoffResult =
  | { ok: true; url: string }
  | { ok: false; reason: "not-configured" | "rejected" | "invalid-response"; status?: number };

/**
 * Pinoy One origin for authorized cross-application transitions (`VITE_PINOY_ONE_ORIGIN`).
 * Only a bare http(s) origin is accepted; anything else disables the transition.
 */
export function resolvePinoyOneOrigin(
  raw: string | undefined = import.meta.env.VITE_PINOY_ONE_ORIGIN,
): string | null {
  const value = raw?.trim() ?? "";
  if (value.length === 0) {
    return null;
  }
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    return null;
  }
  if (parsed.pathname !== "/" && parsed.pathname !== "") {
    return null;
  }
  return parsed.origin;
}

function safeConsumerReturnPath(path: string): string {
  const value = path.trim();
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://")
  ) {
    return "/";
  }
  return value;
}

function isActivePersonalProfile(profile: { accountClass: string; status: string }): boolean {
  const same = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
  return same(profile.accountClass, "Personal") && same(profile.status, "Active");
}

/**
 * Platform only issues a Pinoy One ticket for an identity that has a Personal profile. Owners created
 * before Start a Business may not have one yet; it is ensured (never selected), so the Business session
 * keeps its Organization binding.
 */
async function ensurePinoyOneProfile(): Promise<{ ok: true } | { ok: false; status: number }> {
  const listed = await listAccountProfiles();
  if (!listed.ok) {
    return { ok: false, status: listed.status };
  }
  if (listed.profiles.some(isActivePersonalProfile)) {
    return { ok: true };
  }
  const ensured = await ensureAccountProfile("Personal");
  return ensured.ok ? { ok: true } : { ok: false, status: ensured.status };
}

/**
 * Asks Platform for a one-time handoff ticket into Pinoy One. Platform binds the minted session to
 * the Consumer application, so the Business session is never shared or reused there.
 */
export async function createPinoyOneHandoff(
  returnPath = "/",
  origin: string | null = resolvePinoyOneOrigin(),
): Promise<PinoyOneHandoffResult> {
  if (!origin) {
    return { ok: false, reason: "not-configured" };
  }
  const profile = await ensurePinoyOneProfile();
  if (!profile.ok) {
    return { ok: false, reason: "rejected", status: profile.status };
  }
  let created: WebHandoffCreatedWire;
  try {
    created = await platformRequest<WebHandoffCreatedWire>({
      method: "POST",
      path: WEB_HANDOFF_PATH,
      body: { targetApp: PINOY_ONE_HANDOFF_TARGET, returnPath: safeConsumerReturnPath(returnPath) },
    });
  } catch (error) {
    if (error instanceof PlatformApiError) {
      return { ok: false, reason: "rejected", status: error.status };
    }
    throw error;
  }
  const ticket = created?.ticket?.trim() ?? "";
  if (ticket.length === 0 || created.targetApp !== PINOY_ONE_HANDOFF_TARGET) {
    return { ok: false, reason: "invalid-response" };
  }
  const url = new URL("/session/establish", origin);
  url.searchParams.set("ticket", ticket);
  return { ok: true, url: url.toString() };
}

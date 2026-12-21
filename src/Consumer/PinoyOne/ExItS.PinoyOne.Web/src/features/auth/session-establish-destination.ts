/** The only handoff target Pinoy One redeems. Organization tickets belong to Pinoy Business. */
export const CONSUMER_HANDOFF_TARGET = "personal";
const CONSUMER_ACCOUNT_CLASS = "personal";
export const CONSUMER_HANDOFF_FALLBACK_PATH = "/personal/home";

export type HandoffDestination =
  { ok: true; path: string } | { ok: false; reason: "wrong-target" | "class-mismatch" };

const PATH_BASE = "http://pinoy-one.invalid";

/**
 * Returns a same-origin path inside `/personal`, or null. Dot segments (including encoded ones) are
 * resolved first, so `/personal/../org` cannot leave the Consumer surface.
 */
function safePersonalPath(raw: string | null | undefined): string | null {
  const value = raw?.trim() ?? "";
  if (
    value.length === 0 ||
    value.length > 1024 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://") ||
    [...value].some((ch) => ch.charCodeAt(0) < 0x20 || ch.charCodeAt(0) === 0x7f)
  ) {
    return null;
  }
  let url: URL;
  try {
    url = new URL(value, PATH_BASE);
  } catch {
    return null;
  }
  if (url.origin !== PATH_BASE) {
    return null;
  }
  if (url.pathname !== "/personal" && !url.pathname.startsWith("/personal/")) {
    return null;
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

/**
 * Destination for a redeemed handoff ticket on the Consumer host. Only a Personal ticket for a
 * Personal account is accepted. The query return path wins only when it stays inside `/personal`;
 * otherwise the server path is used, then Personal home.
 */
export function resolveHandoffDestination(input: {
  targetApp?: string | null;
  accountClass?: string | null;
  queryReturnPath?: string | null;
  serverReturnPath?: string | null;
}): HandoffDestination {
  const target = input.targetApp?.trim().toLowerCase() ?? "";
  if (target !== CONSUMER_HANDOFF_TARGET) {
    return { ok: false, reason: "wrong-target" };
  }
  const account = input.accountClass?.trim().toLowerCase() ?? "";
  if (account !== CONSUMER_ACCOUNT_CLASS) {
    return { ok: false, reason: "class-mismatch" };
  }
  const path =
    safePersonalPath(input.queryReturnPath) ??
    safePersonalPath(input.serverReturnPath) ??
    CONSUMER_HANDOFF_FALLBACK_PATH;
  return { ok: true, path };
}

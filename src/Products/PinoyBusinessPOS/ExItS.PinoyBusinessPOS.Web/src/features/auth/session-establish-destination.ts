import { isConsumerPath } from "@/features/auth/business-continue-path";

export type HandoffDestination =
  | { ok: true; path: string }
  | { ok: false; reason: "wrong-target" | "class-mismatch" };

/** Platform's default Organization return path; Business has no such route. */
const PLATFORM_DEFAULT_ORGANIZATION_RETURN = "/overview";

function safeRelativePath(raw: string | null | undefined): string | null {
  if (!raw) {
    return null;
  }
  const value = raw.trim();
  if (
    value.length === 0 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://")
  ) {
    return null;
  }
  return value;
}

/**
 * Business redeems only Organization handoffs. Personal tickets belong to Pinoy One; the
 * Platform also refuses to redeem them on a Business host (B3 `WebHandoffUnauthorized`).
 * Destination comes from the redeemed server payload; query return paths must stay in Business.
 */
export function resolveHandoffDestination(input: {
  targetApp?: string | null;
  accountClass?: string | null;
  queryReturnPath?: string | null;
  serverReturnPath?: string | null;
}): HandoffDestination {
  const target = input.targetApp?.trim().toLowerCase() ?? "";
  const account = input.accountClass?.trim().toLowerCase() ?? "";
  if (target !== "organization") {
    return { ok: false, reason: "wrong-target" };
  }
  if (account !== target) {
    return { ok: false, reason: "class-mismatch" };
  }

  const candidate =
    safeRelativePath(input.queryReturnPath) ?? safeRelativePath(input.serverReturnPath);
  if (!candidate || candidate === PLATFORM_DEFAULT_ORGANIZATION_RETURN || isConsumerPath(candidate)) {
    return { ok: true, path: "/" };
  }
  return { ok: true, path: candidate };
}

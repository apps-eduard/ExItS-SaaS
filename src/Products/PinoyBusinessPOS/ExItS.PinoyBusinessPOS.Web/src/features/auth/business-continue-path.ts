/** Consumer-owned (Pinoy One) paths. Business never resumes into them after sign-in. */
export const CONSUMER_PATH_PREFIXES = [
  "/personal",
  "/store",
  "/connect",
  "/subscription-checkout",
] as const;

export { BUSINESS_EXTERNAL_AUTH_RETURN_PATH } from "@/api/platform/external-auth-flow";

function isUnderPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isConsumerPath(path: string): boolean {
  const [pathname = ""] = path.split(/[?#]/);
  const lower = pathname.toLowerCase();
  return CONSUMER_PATH_PREFIXES.some((prefix) => isUnderPrefix(lower, prefix));
}

/** Same-origin relative continue path inside Business; anything else is ignored. */
export function resolveBusinessContinuePath(raw: string | null | undefined): string | null {
  const value = raw?.trim() ?? "";
  if (
    value.length === 0 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    value.includes("://") ||
    value.toLowerCase().includes("javascript:")
  ) {
    return null;
  }
  if (isConsumerPath(value)) {
    return null;
  }
  return value;
}

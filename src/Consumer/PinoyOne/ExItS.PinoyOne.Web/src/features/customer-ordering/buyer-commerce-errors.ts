import { PosApiError } from "@/api/products/pos/pos-http";
import { PlatformApiError } from "@/api/platform/platform-http";
import type { MessageKey } from "@/i18n/messages";

/** A store's plan or product access can block buyer ordering; map those denials to copy. */
function mapStoreCommercialErrorKey(error: unknown): MessageKey | null {
  const signals = extractCommercialErrorSignals(error);
  if (!signals) {
    return null;
  }

  const { code, detail } = signals;

  if (
    code.includes("commercial.access_unknown") ||
    code === "pos.commercial.access_unknown" ||
    code.includes("development_headers.unavailable")
  ) {
    return "commercial.accessUnavailable";
  }

  if (
    detail.includes("suspended") ||
    code.includes("subscription_ineligible") ||
    (code.includes("capability_denied") && detail.includes("suspended"))
  ) {
    return "commercial.subscriptionSuspended";
  }

  if (
    code.includes("commercial.capability_denied") ||
    code === "pos.commercial.capability_denied"
  ) {
    return "commercial.notIncludedInPlan";
  }

  if (
    code.includes("product_access_denied") ||
    code.includes("product_access_inactive") ||
    code.includes("product_access_missing") ||
    code === "application.auth.product_access_denied"
  ) {
    return "commercial.productUnavailable";
  }

  return null;
}

/** Buyer-facing POS error copy: store commercial denials first, then the server detail. */
export function describePosApiError(
  error: unknown,
  t: (key: MessageKey) => string,
  fallbackKey: MessageKey = "error.detail",
): string {
  const commercial = mapStoreCommercialErrorKey(error);
  if (commercial) {
    return t(commercial);
  }

  if (error instanceof PosApiError || error instanceof PlatformApiError) {
    return error.problem.detail ?? error.message ?? t(fallbackKey);
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return t(fallbackKey);
}

function extractCommercialErrorSignals(
  error: unknown,
): { code: string; detail: string } | null {
  if (error instanceof PosApiError || error instanceof PlatformApiError) {
    return {
      code: (error.errorCode ?? "").toLowerCase(),
      detail: (error.problem.detail ?? error.message).toLowerCase(),
    };
  }
  return null;
}

import { PlatformApiError } from "@/api/platform/platform-http";
import type { MessageKey } from "@/i18n/messages";

export const PERSONAL_UTANG_PROPOSAL_ERROR_CODES = {
  pendingLimit: "application.personal.utang.pending_limit_reached",
  dailyLimit: "application.personal.utang.daily_limit_reached",
  duplicate: "application.personal.utang.duplicate_submission",
} as const;

/** Map create/record API errors by errorCode (not English detail strings). */
export function mapPersonalUtangMutationError(
  error: unknown,
  counterpartyName: string,
  t: (key: MessageKey) => string,
): string {
  if (!(error instanceof PlatformApiError)) {
    return t("personal.utang.genericError");
  }
  const code = error.errorCode ?? "";
  const name = counterpartyName.trim() || t("personal.utang.person");
  if (code === PERSONAL_UTANG_PROPOSAL_ERROR_CODES.pendingLimit) {
    return t("personal.utang.pendingLimitReached").replace("{name}", name);
  }
  if (code === PERSONAL_UTANG_PROPOSAL_ERROR_CODES.dailyLimit) {
    return t("personal.utang.dailyLimitReached").replace("{name}", name);
  }
  if (code === PERSONAL_UTANG_PROPOSAL_ERROR_CODES.duplicate) {
    return t("personal.utang.duplicateSubmission");
  }
  return error.message || t("personal.utang.genericError");
}
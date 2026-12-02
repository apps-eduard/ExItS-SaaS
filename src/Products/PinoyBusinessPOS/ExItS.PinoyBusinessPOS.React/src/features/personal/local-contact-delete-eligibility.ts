import type { PersonalDebtRelationshipSummaryDto } from "@/api/platform/personal-types";
import { PERSONAL_CONTACT_DELETE_API_SUPPORTED } from "@/api/platform/personal-utang-client";

export type LocalContactDeleteBlockReason = "outstanding_balance" | "api_unavailable";

export type LocalContactDeleteEligibility = {
  allowed: boolean;
  reason: LocalContactDeleteBlockReason | null;
};

const BALANCE_EPSILON = 0.000_001;

export function contactRelatedRelationships(
  contactId: string,
  linkedUserIdentityId: string | null | undefined,
  summaries: { lent: PersonalDebtRelationshipSummaryDto[]; borrowed: PersonalDebtRelationshipSummaryDto[] },
): PersonalDebtRelationshipSummaryDto[] {
  return [...summaries.lent, ...summaries.borrowed].filter(
    (rel) =>
      rel.creditorContactId === contactId ||
      rel.debtorContactId === contactId ||
      (linkedUserIdentityId &&
        (rel.creditorUserIdentityId === linkedUserIdentityId ||
          rel.debtorUserIdentityId === linkedUserIdentityId)),
  );
}

export function hasOutstandingUtangBalance(
  relationships: ReadonlyArray<PersonalDebtRelationshipSummaryDto>,
): boolean {
  return relationships.some(
    (rel) =>
      rel.status.toLowerCase() === "active" && Math.abs(rel.currentBalance) > BALANCE_EPSILON,
  );
}

/**
 * Client-side gate for local contact removal — server remains authoritative when API ships.
 */
export function assessLocalContactDeleteEligibility(
  relationships: ReadonlyArray<PersonalDebtRelationshipSummaryDto>,
): LocalContactDeleteEligibility {
  if (hasOutstandingUtangBalance(relationships)) {
    return { allowed: false, reason: "outstanding_balance" };
  }
  if (!PERSONAL_CONTACT_DELETE_API_SUPPORTED) {
    return { allowed: false, reason: "api_unavailable" };
  }
  return { allowed: true, reason: null };
}
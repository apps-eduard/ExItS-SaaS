import { describe, expect, it } from "vitest";
import type { PersonalDebtRelationshipSummaryDto } from "@/api/platform/personal-types";
import {
  assessLocalContactDeleteEligibility,
  hasOutstandingUtangBalance,
} from "@/features/personal/local-contact-delete-eligibility";

function rel(balance: number, status = "Active"): PersonalDebtRelationshipSummaryDto {
  return {
    id: "r1",
    perspective: "Lent",
    creditorUserIdentityId: null,
    creditorContactId: "c1",
    debtorUserIdentityId: null,
    debtorContactId: null,
    currencyCode: "PHP",
    currentBalance: balance,
    dueDateUtc: null,
    status,
    version: 1,
    updatedAtUtc: "2026-08-21T00:00:00Z",
    isSharedLedger: false,
    isPrivate: true,
    isLedgerOwner: true,
  };
}

describe("local contact delete eligibility", () => {
  it("blocks when active balance is outstanding", () => {
    expect(hasOutstandingUtangBalance([rel(250)])).toBe(true);
    expect(hasOutstandingUtangBalance([rel(0)])).toBe(false);
    expect(hasOutstandingUtangBalance([rel(0, "Settled")])).toBe(false);
  });

  it("allows delete when no outstanding balance and the API is supported", () => {
    const result = assessLocalContactDeleteEligibility([]);
    expect(result.allowed).toBe(true);
    expect(result.reason).toBeNull();
  });

  it("blocks outstanding balance before api gate", () => {
    const withBalance = assessLocalContactDeleteEligibility([rel(100)]);
    expect(withBalance.allowed).toBe(false);
    expect(withBalance.reason).toBe("outstanding_balance");
  });
});
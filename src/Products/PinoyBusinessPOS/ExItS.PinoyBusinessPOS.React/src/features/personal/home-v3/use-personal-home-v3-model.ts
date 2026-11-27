import { usePersonalHomeFintechModel } from "@/features/personal/home-fintech/use-personal-home-fintech-model";

/**
 * Home V3 dashboard model — reuses approved fintech aggregations
 * (My Records + Shared With Me monetary series; no double-count).
 */
export function usePersonalHomeV3Model() {
  return usePersonalHomeFintechModel();
}

export type PersonalHomeV3Financial = NonNullable<
  ReturnType<typeof usePersonalHomeFintechModel>["financial"]
>;

/** Pure helper for tests — same safe sum as the fintech model. */
export function buildHomeV3FinancialFromDashboard(dashboard: {
  totalLentBalance: number;
  totalBorrowedBalance: number;
  sharedWithMeLentBalance?: number;
  sharedWithMeBorrowedBalance?: number;
}): PersonalHomeV3Financial {
  const myLent = dashboard.totalLentBalance;
  const sharedLent = dashboard.sharedWithMeLentBalance ?? 0;
  const myOwe = dashboard.totalBorrowedBalance;
  const sharedOwe = dashboard.sharedWithMeBorrowedBalance ?? 0;
  return {
    lent: {
      myRecords: myLent,
      sharedWithMe: sharedLent,
      total: myLent + sharedLent,
    },
    owe: {
      myRecords: myOwe,
      sharedWithMe: sharedOwe,
      total: myOwe + sharedOwe,
    },
  };
}

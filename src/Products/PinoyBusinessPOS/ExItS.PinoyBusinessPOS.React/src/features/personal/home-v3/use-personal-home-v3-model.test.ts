import { describe, expect, it } from "vitest";
import { formatPeso } from "@/lib/format-money";
import { buildHomeV3FinancialFromDashboard } from "@/features/personal/home-v3/use-personal-home-v3-model";

describe("Home V3 financial breakdown", () => {
  it("sums My Records + Shared With Me without inventing counters", () => {
    const financial = buildHomeV3FinancialFromDashboard({
      totalLentBalance: 7_000_000,
      sharedWithMeLentBalance: 768_000,
      totalBorrowedBalance: 1_200.5,
      sharedWithMeBorrowedBalance: 99.5,
    });

    expect(financial.lent.myRecords).toBe(7_000_000);
    expect(financial.lent.sharedWithMe).toBe(768_000);
    expect(financial.lent.total).toBe(7_768_000);
    expect(financial.owe.myRecords).toBe(1_200.5);
    expect(financial.owe.sharedWithMe).toBe(99.5);
    expect(financial.owe.total).toBe(1_300);
  });

  it("defaults missing shared series to zero", () => {
    const financial = buildHomeV3FinancialFromDashboard({
      totalLentBalance: 100,
      totalBorrowedBalance: 50,
    });
    expect(financial.lent.sharedWithMe).toBe(0);
    expect(financial.lent.total).toBe(100);
    expect(financial.owe.total).toBe(50);
  });

  it("formats large peso amounts without truncation", () => {
    expect(formatPeso(7_768_000)).toMatch(/7,768,000\.00/);
    expect(formatPeso(7_768_000).length).toBeGreaterThan(10);
  });
});

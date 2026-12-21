import { describe, expect, it } from "vitest";
import {
  aggregateStoresToPayFinancial,
  computeUtilizationPercent,
  utilizationBarWidthPercent,
  utilizationPresentationBand,
} from "@/features/personal/stores-to-pay-financial";

describe("stores-to-pay-financial", () => {
  it("returns no-credit for empty statements", () => {
    const result = aggregateStoresToPayFinancial([]);
    expect(result.panel).toBe("no-credit");
    expect(result.totalOutstanding).toBe(0);
    expect(result.unpaidOrderCount).toBeNull();
    expect(result.utilizationPercent).toBeNull();
  });

  it("aggregates active credit without inventing unpaid order counts", () => {
    const result = aggregateStoresToPayFinancial([
      {
        outstandingBalance: 8450,
        currency: "PHP",
        creditStatus: "Available",
        creditLimit: 25000,
        availableCredit: 16550,
      },
    ]);
    expect(result.panel).toBe("consumed-credit");
    expect(result.totalOutstanding).toBe(8450);
    expect(result.totalActiveCreditLimit).toBe(25000);
    expect(result.creditUsed).toBe(8450);
    expect(result.availableCredit).toBe(16550);
    expect(result.utilizationPercent).toBeCloseTo(33.8, 5);
    expect(result.unpaidOrderCount).toBeNull();
  });

  it("sums multiple stores and does not average utilization", () => {
    const result = aggregateStoresToPayFinancial([
      {
        outstandingBalance: 1000,
        currency: "PHP",
        creditStatus: "Approved",
        creditLimit: 10000,
        availableCredit: 9000,
      },
      {
        outstandingBalance: 4000,
        currency: "PHP",
        creditStatus: "Available",
        creditLimit: 10000,
        availableCredit: 6000,
      },
    ]);
    expect(result.totalOutstanding).toBe(5000);
    expect(result.totalActiveCreditLimit).toBe(20000);
    expect(result.creditUsed).toBe(5000);
    expect(result.utilizationPercent).toBe(25);
  });

  it("treats debt without active credit as debt-without-credit", () => {
    const result = aggregateStoresToPayFinancial([
      {
        outstandingBalance: 8450,
        currency: "PHP",
        creditStatus: "Paused",
        creditLimit: 25000,
        availableCredit: 0,
      },
    ]);
    expect(result.panel).toBe("debt-without-credit");
    expect(result.totalActiveCreditLimit).toBe(0);
    expect(result.utilizationPercent).toBeNull();
    expect(result.hasDebtWithoutActiveCredit).toBe(true);
  });

  it("marks unused credit when limit exists and outstanding is zero", () => {
    const result = aggregateStoresToPayFinancial([
      {
        outstandingBalance: 0,
        currency: "PHP",
        creditStatus: "Available",
        creditLimit: 25000,
        availableCredit: 25000,
      },
    ]);
    expect(result.panel).toBe("unused-credit");
    expect(result.utilizationPercent).toBe(0);
  });

  it("refuses to sum mixed currencies", () => {
    const result = aggregateStoresToPayFinancial([
      {
        outstandingBalance: 100,
        currency: "PHP",
        creditStatus: "Available",
        creditLimit: 1000,
        availableCredit: 900,
      },
      {
        outstandingBalance: 50,
        currency: "USD",
        creditStatus: "Available",
        creditLimit: 500,
        availableCredit: 450,
      },
    ]);
    expect(result.currencyConsistent).toBe(false);
    expect(result.totalOutstanding).toBeNull();
    expect(result.panel).toBe("unavailable");
  });

  it("handles zero denominator and over-limit presentation", () => {
    expect(computeUtilizationPercent(10, 0)).toBeNull();
    expect(utilizationBarWidthPercent(150)).toBe(100);
    expect(utilizationPresentationBand(150)).toBe("exceeded");
    expect(utilizationPresentationBand(100)).toBe("full");
    expect(utilizationPresentationBand(95)).toBe("near");
    expect(utilizationPresentationBand(75)).toBe("approaching");
    expect(utilizationPresentationBand(10)).toBe("normal");
  });
});

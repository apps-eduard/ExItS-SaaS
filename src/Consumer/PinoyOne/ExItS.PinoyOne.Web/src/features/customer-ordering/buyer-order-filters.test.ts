import { describe, expect, it } from "vitest";
import {
  countBuyerOrderFilters,
  matchesBuyerOrderFilter,
} from "@/features/customer-ordering/buyer-order-filters";

describe("buyer-order-filters", () => {
  const samples = [
    { status: "Submitted" },
    { status: "Accepted" },
    { status: "Completed" },
    { status: "Rejected" },
    { status: "Cancelled" },
  ];

  it("buckets open / completed / issues", () => {
    expect(matchesBuyerOrderFilter(samples[0]!, "open")).toBe(true);
    expect(matchesBuyerOrderFilter(samples[2]!, "completed")).toBe(true);
    expect(matchesBuyerOrderFilter(samples[3]!, "issues")).toBe(true);
    expect(matchesBuyerOrderFilter(samples[4]!, "issues")).toBe(true);
    expect(matchesBuyerOrderFilter(samples[2]!, "open")).toBe(false);
  });

  it("counts filter tabs", () => {
    expect(countBuyerOrderFilters(samples)).toEqual({
      all: 5,
      open: 2,
      completed: 1,
      issues: 2,
    });
  });
});

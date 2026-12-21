import { describe, expect, it } from "vitest";
import {
  buildMyOrderSearchHaystack,
  formatMyOrdersListDate,
} from "@/features/customer-ordering/MyOrdersPage";

describe("MyOrdersPage Clean List helpers", () => {
  it("formats order dates as Month D, YYYY", () => {
    expect(formatMyOrdersListDate("2026-12-01")).toBe("Dec 1, 2026");
  });

  it("includes actual order numbers in search haystack", () => {
    const haystack = buildMyOrderSearchHaystack({
      storeTitle: "Sampaloc Sari-Sari",
      branchName: "Main Branch",
      orderNumber: "CO-2048",
      statusLabel: "Preparing",
      paymentStatus: "Unpaid",
      paymentMethod: "Cash",
      fulfillment: "Pickup",
      lineCount: 3,
    });
    expect(haystack.includes("co-2048")).toBe(true);
    expect(haystack.includes("#co-2048")).toBe(true);
    expect(haystack.includes("sampaloc")).toBe(true);
  });
});

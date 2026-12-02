import { describe, expect, it } from "vitest";
import { resolveBuyerOrderProgress } from "@/features/customer-ordering/buyer-order-progress";

describe("resolveBuyerOrderProgress", () => {
  it("maps pickup lifecycle steps", () => {
    const submitted = resolveBuyerOrderProgress({
      status: "Submitted",
      fulfillmentStatus: "Pending",
      fulfillmentType: "Pickup",
    });
    expect(submitted.activeIndex).toBe(0);
    expect(submitted.steps.map((s) => s.id)).toEqual([
      "submitted",
      "accepted",
      "preparing",
      "ready",
      "completed",
    ]);

    const ready = resolveBuyerOrderProgress({
      status: "Accepted",
      fulfillmentStatus: "ReadyForPickup",
      fulfillmentType: "Pickup",
    });
    expect(ready.activeIndex).toBe(3);
  });

  it("maps delivery out-for-delivery and terminal cancel", () => {
    const out = resolveBuyerOrderProgress({
      status: "Accepted",
      fulfillmentStatus: "OutForDelivery",
      fulfillmentType: "Delivery",
    });
    expect(out.isDelivery).toBe(true);
    expect(out.activeIndex).toBe(4);

    const cancelled = resolveBuyerOrderProgress({
      status: "Cancelled",
      fulfillmentStatus: "Pending",
      fulfillmentType: "Pickup",
    });
    expect(cancelled.terminal).toBe("cancelled");
    expect(cancelled.activeIndex).toBe(-1);
  });
});

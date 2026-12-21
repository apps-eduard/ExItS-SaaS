import { describe, expect, it } from "vitest";
import {
  resolveCheckoutSchedulePolicy,
  resolveShopCheckoutScheduleMode,
} from "@/features/customer-ordering/checkout-schedule-policy";
import type { CustomerStorefrontBranchDto } from "@/api/products/pos/pos-customer-orders-client";

function branch(partial: Partial<CustomerStorefrontBranchDto> = {}): CustomerStorefrontBranchDto {
  return {
    branchId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    name: "Main",
    pickupEnabled: true,
    deliveryEnabled: false,
    customerOrderingOperational: true,
    pickupOperational: true,
    deliveryOperational: false,
    onlineOrdersPaused: false,
    storeStatusMessage: null,
    deliveryServiceAreas: [],
    acceptScheduledOrdersWhileClosed: false,
    minPreparationLeadMinutes: 0,
    maxAdvanceScheduleDays: 0,
    ...partial,
  };
}

describe("checkout schedule policy", () => {
  it("does not show closed banner when the store can place immediately even with schedule=1", () => {
    const policy = resolveCheckoutSchedulePolicy({
      fulfillmentAvailability: "ready",
      selectedBranch: branch(),
      fulfillmentType: "Pickup",
      canCustomerDelivery: false,
      canPlace: true,
      scheduleCheckoutIntent: true,
    });
    expect(policy.mode).toBe("open");
    expect(policy.scheduleRequired).toBe(false);
    expect(policy.showClosedScheduleBanner).toBe(false);
  });

  it("requires schedule when availability is schedule-available", () => {
    const closed = branch({
      customerOrderingOperational: false,
      pickupOperational: false,
      acceptScheduledOrdersWhileClosed: true,
    });
    const policy = resolveCheckoutSchedulePolicy({
      fulfillmentAvailability: "schedule-available",
      selectedBranch: closed,
      fulfillmentType: "Pickup",
      canCustomerDelivery: false,
      canPlace: false,
    });
    expect(policy.mode).toBe("schedule");
    expect(policy.scheduleRequired).toBe(true);
    expect(policy.showClosedScheduleBanner).toBe(true);
  });

  it("blocks when store-closed without AcceptScheduledOrdersWhileClosed", () => {
    const closed = branch({
      customerOrderingOperational: false,
      pickupOperational: false,
      acceptScheduledOrdersWhileClosed: false,
    });
    const policy = resolveCheckoutSchedulePolicy({
      fulfillmentAvailability: "store-closed",
      selectedBranch: closed,
      fulfillmentType: "Pickup",
      canCustomerDelivery: false,
      canPlace: false,
    });
    expect(policy.mode).toBe("closed");
    expect(policy.schedulingDisabledWhileClosed).toBe(true);
    expect(policy.scheduleRequired).toBe(false);
    expect(resolveShopCheckoutScheduleMode([closed], false, "store-closed", closed)).toBe("closed");
  });

  it("lets pause override scheduling", () => {
    const paused = branch({
      onlineOrdersPaused: true,
      customerOrderingOperational: false,
      acceptScheduledOrdersWhileClosed: true,
    });
    const policy = resolveCheckoutSchedulePolicy({
      fulfillmentAvailability: "schedule-available",
      selectedBranch: paused,
      fulfillmentType: "Pickup",
      canCustomerDelivery: false,
      canPlace: false,
    });
    expect(policy.mode).toBe("paused");
    expect(policy.scheduleRequired).toBe(false);
  });
});

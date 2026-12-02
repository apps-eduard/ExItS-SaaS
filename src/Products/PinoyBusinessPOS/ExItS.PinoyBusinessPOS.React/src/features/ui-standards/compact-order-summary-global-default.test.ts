import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  COMPACT_ORDER_SUMMARY_AMOUNT_SIZE,
  COMPACT_ORDER_SUMMARY_GLOBAL_DEFAULT_COMMAND,
  COMPACT_ORDER_SUMMARY_NAME_SIZE,
  COMPACT_ORDER_SUMMARY_QTY_SIZE,
  COMPACT_ORDER_SUMMARY_ROW_MIN_PX,
  COMPACT_ORDER_SUMMARY_TOTAL_AMOUNT_SIZE,
  COMPACT_ORDER_SUMMARY_TOTAL_LABEL_WEIGHT,
} from "@/features/ui-standards/compact-order-summary-global-default";

const srcDir = resolve(__dirname, "../..");
const read = (rel: string) => readFileSync(resolve(srcDir, rel), "utf8");

describe("Compact order summary global default", () => {
  it("locks receipt typography tokens", () => {
    expect(COMPACT_ORDER_SUMMARY_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext compact-order-summary receipt global-default",
    );
    expect(COMPACT_ORDER_SUMMARY_QTY_SIZE).toBe("0.8125rem");
    expect(COMPACT_ORDER_SUMMARY_NAME_SIZE).toBe("0.875rem");
    expect(COMPACT_ORDER_SUMMARY_AMOUNT_SIZE).toBe("0.875rem");
    expect(COMPACT_ORDER_SUMMARY_ROW_MIN_PX).toBe(28);
    expect(COMPACT_ORDER_SUMMARY_TOTAL_AMOUNT_SIZE).toBe("1.25rem");
    expect(COMPACT_ORDER_SUMMARY_TOTAL_LABEL_WEIGHT).toBe(600);
  });

  it("wires shared component + checkout/order detail usage", () => {
    const component = read("components/exits/ExitsCompactOrderSummary.tsx");
    const css = read("components/exits/exits-compact-order-summary.css");
    const checkout = read("features/customer-ordering/MerchantCheckoutPage.tsx");
    const detail = read("features/customer-ordering/MyOrderDetailPage.tsx");
    expect(component).toContain("showTotal");
    expect(component).toContain("ExitsCardTitleIcon");
    expect(css).toContain("min-height: 1.75rem");
    expect(css).toContain("0.8125rem");
    expect(checkout).toContain("showTotal={false}");
    expect(checkout).toContain("ExitsCompactOrderSummary");
    expect(detail).toContain("ExitsCompactOrderSummary");
    expect(detail).toContain("showTotal");
  });
});

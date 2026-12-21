import type { LinkedCustomerSaleReceipt } from "@/api/products/pos/pos-linked-customers-client";
import { stripPersonalRunStamp } from "@/features/customer-ordering/format-personal-store-label";

export function formatPaymentMethodLabel(paymentMethod: string): string {
  if (paymentMethod === "ManualGCash") {
    return "GCash";
  }
  if (paymentMethod === "ManualMaya") {
    return "Maya";
  }
  if (paymentMethod === "BankTransfer") {
    return "Bank transfer";
  }
  return paymentMethod;
}

export function formatMoney(amount: number): string {
  return `₱${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Normalized sale facts for CustomerPurchaseSummaryDocument (presentation only). */
export type CustomerPurchaseSummaryLine = {
  lineNumber: number;
  name: string;
  sku?: string | null;
  unitOfMeasure: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  lineDiscountAmount?: number;
};

export type CustomerPurchaseSummaryView = {
  saleNumber: string;
  recordedAtUtc: string;
  status: string;
  paymentMethod: string;
  paymentLabel: string;
  customerDisplayName?: string | null;
  gCashReference?: string | null;
  subtotal: number;
  taxAmount: number;
  total: number;
  discountTotal: number;
  amountTendered?: number | null;
  changeAmount?: number | null;
  /** When set, prefer this for Utang / balance row. */
  utangBalance?: number | null;
  lines: CustomerPurchaseSummaryLine[];
};

export function customerPurchaseSummaryFromLinkedReceipt(
  receipt: LinkedCustomerSaleReceipt,
): CustomerPurchaseSummaryView {
  const paymentLabel = formatPaymentMethodLabel(receipt.paymentMethod);
  const discountTotal = receipt.discountAmount ?? 0;
  const isUtang =
    receipt.paymentMethod.trim().toLowerCase() === "utang" ||
    (receipt.utangAmount != null && receipt.utangAmount > 0);
  return {
    saleNumber: receipt.receiptNumber,
    recordedAtUtc: receipt.occurredAtUtc,
    status: receipt.status,
    paymentMethod: receipt.paymentMethod,
    paymentLabel,
    customerDisplayName: stripPersonalRunStamp(receipt.customerDisplayName ?? "") || null,
    subtotal: receipt.subtotal,
    taxAmount: receipt.taxAmount,
    total: receipt.total,
    discountTotal,
    amountTendered: isUtang ? null : receipt.paidAmount,
    changeAmount: isUtang ? null : (receipt.changeAmount ?? null),
    utangBalance: isUtang ? (receipt.utangAmount ?? receipt.total) : null,
    lines: receipt.lines.map((line) => ({
      lineNumber: line.lineNumber,
      name: line.productNameSnapshot,
      unitOfMeasure: line.unitOfMeasure,
      unitPrice: line.unitPriceSnapshot,
      quantity: line.quantity,
      lineTotal: line.lineTotal,
      lineDiscountAmount: line.lineDiscountAmount ?? 0,
    })),
  };
}

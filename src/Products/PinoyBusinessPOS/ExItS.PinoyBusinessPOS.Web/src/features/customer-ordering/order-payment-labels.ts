import type { MessageKey } from "@/i18n/messages";

export function paymentMethodLabel(code: string, t: (key: MessageKey) => string): string {
  if (code === "Cash") return t("orders.paymentCash");
  if (code === "ManualGCash") return t("orders.paymentGCashShort");
  return t("orders.paymentUtang");
}

/**
 * Display payment status. Utang uses the credit lifecycle labels:
 * On Credit | Partially Paid | Paid | Credit Pending | Credit Declined.
 */
export function paymentStatusLabel(
  status: string,
  t: (key: MessageKey) => string,
  paymentMethod?: string,
): string {
  if (paymentMethod === "Utang") {
    if (status === "Paid") return t("orders.paymentPaid");
    if (status === "PartiallyPaid") return t("orders.paymentPartiallyPaid");
    if (status === "Pending" || status === "CreditPending") {
      return t("orders.paymentCreditPending");
    }
    if (status === "Declined" || status === "CreditDeclined") {
      return t("orders.paymentCreditDeclined");
    }
    return t("orders.paymentOnCredit");
  }
  if (status === "Paid") return t("orders.paymentPaid");
  if (status === "Pending") return t("orders.paymentAwaitingVerification");
  return t("orders.paymentUnpaid");
}

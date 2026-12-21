export function normalizePaymentStatus(status: string): string {
  return status.trim().toLowerCase();
}

export function isPaidStatus(status: string): boolean {
  return normalizePaymentStatus(status) === "paid";
}

export function isFailedStatus(status: string): boolean {
  return normalizePaymentStatus(status) === "failed";
}

export function isProcessingStatus(status: string): boolean {
  return normalizePaymentStatus(status) === "processing";
}

export function isPendingStatus(status: string): boolean {
  return normalizePaymentStatus(status) === "pending";
}

export function isCancelledStatus(status: string): boolean {
  return normalizePaymentStatus(status) === "cancelled";
}

export function isExpiredStatus(status: string): boolean {
  return normalizePaymentStatus(status) === "expired";
}

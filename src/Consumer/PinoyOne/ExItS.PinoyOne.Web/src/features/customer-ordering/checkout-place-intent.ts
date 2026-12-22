import { createSecureMutationId } from "@/lib/secure-mutation-id";
import { consumerStorageKey, safeConsumerStorage } from "@/storage/consumer-storage";

export type CheckoutPlaceIntentStatus = "ready" | "submitting" | "uncertain" | "confirmed";

export type CheckoutPlaceIntentRecord = {
  clientOrderId: string;
  sellerOrganizationId: string;
  intentFingerprint: string;
  status: CheckoutPlaceIntentStatus;
  updatedAtUtc: string;
};

const STORAGE_PREFIX = consumerStorageKey("checkoutPlaceIntent");

export function checkoutPlaceIntentStorageKey(sellerOrganizationId: string): string {
  return `${STORAGE_PREFIX}${sellerOrganizationId}`;
}

/** Stable fingerprint of the place payload so a new cart/intent rotates the client order id. */
export function buildCheckoutIntentFingerprint(input: {
  sellerOrganizationId: string;
  fulfillmentType: string;
  fulfillmentBranchId: string | null;
  paymentMethod: string;
  lines: Array<{ productId: string; quantity: number }>;
  preferredFulfillmentDate: string | null;
  preferredFulfillmentPeriod: string | null;
  delivery: {
    deliveryServiceAreaId: string | null;
    recipientName: string;
    addressLine1: string;
    destinationLatitude: number | null;
    destinationLongitude: number | null;
  } | null;
}): string {
  const lines = [...input.lines]
    .map((line) => `${line.productId}:${Number(line.quantity)}`)
    .sort();
  const delivery = input.delivery
    ? [
        input.delivery.deliveryServiceAreaId ?? "",
        input.delivery.recipientName.trim(),
        input.delivery.addressLine1.trim(),
        input.delivery.destinationLatitude ?? "",
        input.delivery.destinationLongitude ?? "",
      ].join("|")
    : "";
  return [
    input.sellerOrganizationId,
    input.fulfillmentType,
    input.fulfillmentBranchId ?? "",
    input.paymentMethod,
    lines.join(","),
    input.preferredFulfillmentDate ?? "",
    input.preferredFulfillmentPeriod ?? "",
    delivery,
  ].join("::");
}

export function readCheckoutPlaceIntent(
  sellerOrganizationId: string,
  storage: Pick<Storage, "getItem"> = safeConsumerStorage("session"),
): CheckoutPlaceIntentRecord | null {
  try {
    const raw = storage.getItem(checkoutPlaceIntentStorageKey(sellerOrganizationId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckoutPlaceIntentRecord;
    if (
      !parsed
      || parsed.sellerOrganizationId !== sellerOrganizationId
      || typeof parsed.clientOrderId !== "string"
      || typeof parsed.intentFingerprint !== "string"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function writeCheckoutPlaceIntent(
  record: CheckoutPlaceIntentRecord,
  storage: Pick<Storage, "setItem"> = safeConsumerStorage("session"),
): void {
  storage.setItem(
    checkoutPlaceIntentStorageKey(record.sellerOrganizationId),
    JSON.stringify({ ...record, updatedAtUtc: new Date().toISOString() }),
  );
}

export function clearCheckoutPlaceIntent(
  sellerOrganizationId: string,
  storage: Pick<Storage, "removeItem"> = safeConsumerStorage("session"),
): void {
  storage.removeItem(checkoutPlaceIntentStorageKey(sellerOrganizationId));
}

/**
 * Reuse the same clientOrderId for retries of the same intent.
 * Rotate only when the fingerprint changes (new order intent).
 */
export function ensureCheckoutClientOrderId(input: {
  sellerOrganizationId: string;
  intentFingerprint: string;
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem">;
}): { ok: true; clientOrderId: string; reused: boolean } | { ok: false; reason: string } {
  const storage = input.storage ?? safeConsumerStorage("session");
  const existing = readCheckoutPlaceIntent(input.sellerOrganizationId, storage);
  if (
    existing
    && existing.intentFingerprint === input.intentFingerprint
    && existing.status !== "confirmed"
  ) {
    return { ok: true, clientOrderId: existing.clientOrderId, reused: true };
  }

  const generated = createSecureMutationId();
  if (!generated.ok) {
    return { ok: false, reason: generated.reason };
  }

  writeCheckoutPlaceIntent(
    {
      clientOrderId: generated.id,
      sellerOrganizationId: input.sellerOrganizationId,
      intentFingerprint: input.intentFingerprint,
      status: "ready",
      updatedAtUtc: new Date().toISOString(),
    },
    storage,
  );
  return { ok: true, clientOrderId: generated.id, reused: false };
}

export function markCheckoutPlaceIntentStatus(
  sellerOrganizationId: string,
  status: CheckoutPlaceIntentStatus,
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> = safeConsumerStorage("session"),
): void {
  const existing = readCheckoutPlaceIntent(sellerOrganizationId, storage);
  if (!existing) return;
  if (status === "confirmed") {
    clearCheckoutPlaceIntent(sellerOrganizationId, storage);
    return;
  }
  writeCheckoutPlaceIntent({ ...existing, status }, storage);
}

/** Network / 5xx style failures where the server may have accepted the order. */
export function isUncertainPlaceFailure(error: unknown): boolean {
  if (error == null) return false;
  if (typeof error === "object" && "name" in error) {
    const name = String((error as { name?: string }).name ?? "");
    if (name === "AbortError" || name === "TimeoutError") return true;
  }
  if (error instanceof TypeError) return true;
  if (typeof error === "object" && "status" in error) {
    const status = Number((error as { status?: number }).status);
    if (Number.isFinite(status) && status >= 500) return true;
    if (status === 0) return true;
  }
  const message = error instanceof Error ? error.message : String(error);
  return /network|fetch|timeout|failed to fetch/i.test(message);
}

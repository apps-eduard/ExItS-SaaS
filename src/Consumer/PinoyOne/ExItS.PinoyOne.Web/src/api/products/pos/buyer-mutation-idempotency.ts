/**
 * Buyer checkout idempotency headers. Matches the POS server contract used by
 * PosMutationIdempotencyHelper so a retried order placement is deduplicated.
 */

import { sha256 as nobleSha256 } from "@noble/hashes/sha256";
import { bytesToHex } from "@noble/hashes/utils";
import { isWebCryptoSubtleAvailable } from "@/lib/web-crypto-capability";

export const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";
export const PAYLOAD_HASH_HEADER = "X-Pos-Payload-Hash";
export const OPERATION_ID_HEADER = "X-Pos-Operation-Id";
export const OPERATION_TYPE_HEADER = "X-Pos-Operation-Type";

export const CUSTOMER_ORDER_PLACE_OPERATION = "customer_order.place";

function guidToN(guid: string): string {
  return guid.replace(/-/g, "").toLowerCase();
}

function guidToD(guid: string): string {
  return guid.toLowerCase();
}

function sha256HexFallback(payload: string): string {
  // Standards-correct SHA-256 for non-secure contexts (e.g. plain HTTP Tailscale LV)
  // where crypto.subtle is undefined. Must match Web Crypto output exactly.
  return bytesToHex(nobleSha256(new TextEncoder().encode(payload)));
}

export async function sha256Hex(payload: string): Promise<string> {
  if (isWebCryptoSubtleAvailable()) {
    const data = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return sha256HexFallback(payload);
}

/**
 * Idempotency key for an entity id, in the same `N` format the server matches.
 * Offline queued operations must reuse this so a replayed sale is deduplicated.
 */
export function posIdempotencyKeyForEntity(entityId: string): string {
  return guidToN(entityId);
}

/** Build idempotency headers matching MAUI PosMutationIdempotencyHelper.BuildHeaders(entityId, json, opType). */
export async function buildPosMutationIdempotencyHeaders(
  entityId: string,
  payloadJson: string,
  operationType: string,
): Promise<Record<string, string>> {
  const hash = await sha256Hex(payloadJson);
  return {
    [IDEMPOTENCY_KEY_HEADER]: guidToN(entityId),
    [PAYLOAD_HASH_HEADER]: hash,
    [OPERATION_ID_HEADER]: guidToD(entityId),
    [OPERATION_TYPE_HEADER]: operationType,
  };
}

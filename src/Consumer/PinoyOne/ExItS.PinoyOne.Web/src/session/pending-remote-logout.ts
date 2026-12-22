import {
  consumerStorageKey,
  readConsumerItem,
  removeConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";

/**
 * Non-secret marker: local sign-out completed but Platform logout could not be reached.
 * Prevents silent session restoration on reconnect until remote logout succeeds.
 */

export const PENDING_REMOTE_LOGOUT_STORE_KEY = consumerStorageKey("pendingRemoteLogout");

export type PendingRemoteLogoutMarker = {
  version: 1;
  markedAtUtc: string;
};

export function hasPendingRemoteLogout(): boolean {
  const raw = readConsumerItem("local", PENDING_REMOTE_LOGOUT_STORE_KEY);
  if (!raw) {
    return false;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<PendingRemoteLogoutMarker>;
    return parsed?.version === 1 && typeof parsed.markedAtUtc === "string";
  } catch {
    return false;
  }
}

export function markPendingRemoteLogout(now: Date = new Date()): void {
  const marker: PendingRemoteLogoutMarker = {
    version: 1,
    markedAtUtc: now.toISOString(),
  };
  writeConsumerItem("local", PENDING_REMOTE_LOGOUT_STORE_KEY, JSON.stringify(marker));
}

export function clearPendingRemoteLogout(): void {
  removeConsumerItem("local", PENDING_REMOTE_LOGOUT_STORE_KEY);
}

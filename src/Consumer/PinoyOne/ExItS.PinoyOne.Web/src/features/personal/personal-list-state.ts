import { consumerStorageKey, readConsumerItem, writeConsumerItem } from "@/storage/consumer-storage";

const STORAGE_PREFIX = consumerStorageKey("listState");

/** Restore list search / filters after leaving and returning to a Personal page. */
export function readPersonalListState<T extends Record<string, unknown>>(
  key: string,
): Partial<T> | null {
  try {
    const raw = readConsumerItem("session", `${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Partial<T>) : null;
  } catch {
    return null;
  }
}

export function writePersonalListState(key: string, value: Record<string, unknown>): void {
  try {
    writeConsumerItem("session", `${STORAGE_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    /* private mode / quota */
  }
}

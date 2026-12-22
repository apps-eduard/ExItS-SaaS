import {
  consumerStorage,
  consumerStorageKey,
  readConsumerItem,
  removeConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";
/**
 * Preserve Merchant Shop catalog UI (search · category · scroll) across Cart navigation.
 * Session-scoped per seller organization — never invent cart line data.
 */

export type MerchantShopUiState = {
  search: string;
  categoryId: string;
  scrollY: number;
};

const KEY_PREFIX = consumerStorageKey("merchantShopUi");

function storageKey(organizationId: string): string {
  return `${KEY_PREFIX}${organizationId}`;
}

export function writeMerchantShopUiState(
  organizationId: string,
  state: MerchantShopUiState,
): void {
  if (!organizationId || !consumerStorage("session")) return;
  try {
    writeConsumerItem("session", storageKey(organizationId), JSON.stringify(state));
  } catch {
    /* quota / private mode — ignore */
  }
}

export function readMerchantShopUiState(
  organizationId: string,
): MerchantShopUiState | null {
  if (!organizationId || !consumerStorage("session")) return null;
  try {
    const raw = readConsumerItem("session", storageKey(organizationId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MerchantShopUiState>;
    return {
      search: typeof parsed.search === "string" ? parsed.search : "",
      categoryId:
        typeof parsed.categoryId === "string" && parsed.categoryId
          ? parsed.categoryId
          : "all",
      scrollY:
        typeof parsed.scrollY === "number" && Number.isFinite(parsed.scrollY)
          ? Math.max(0, parsed.scrollY)
          : 0,
    };
  } catch {
    return null;
  }
}

export function clearMerchantShopUiState(organizationId: string): void {
  if (!organizationId || !consumerStorage("session")) return;
  try {
    removeConsumerItem("session", storageKey(organizationId));
  } catch {
    /* ignore */
  }
}

export function merchantShopCartPath(organizationId: string): string {
  return `/personal/linked-merchants/${organizationId}/shop/cart`;
}

export function merchantShopPath(organizationId: string): string {
  return `/personal/linked-merchants/${organizationId}/shop`;
}

import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  VisibilityState,
} from "@tanstack/react-table";
import {
  consumerStorageKey,
  readConsumerItem,
  removeConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";

export type EnterpriseTableLayoutPrefs = {
  columnVisibility?: VisibilityState;
  columnOrder?: ColumnOrderState;
  columnSizing?: ColumnSizingState;
  columnPinning?: ColumnPinningState;
};

const PREFIX = consumerStorageKey("tableLayout");

export function readEnterpriseTablePrefs(tableId: string): EnterpriseTableLayoutPrefs | null {
  if (typeof window === "undefined" || !tableId) return null;
  try {
    const raw = readConsumerItem("local", PREFIX + tableId);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EnterpriseTableLayoutPrefs;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function writeEnterpriseTablePrefs(
  tableId: string,
  prefs: EnterpriseTableLayoutPrefs,
): void {
  if (typeof window === "undefined" || !tableId) return;
  try {
    writeConsumerItem("local", PREFIX + tableId, JSON.stringify(prefs));
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearEnterpriseTablePrefs(tableId: string): void {
  if (typeof window === "undefined" || !tableId) return;
  try {
    removeConsumerItem("local", PREFIX + tableId);
  } catch {
    /* ignore */
  }
}

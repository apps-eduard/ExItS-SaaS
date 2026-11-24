import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  VisibilityState,
} from "@tanstack/react-table";

export type EnterpriseTableLayoutPrefs = {
  columnVisibility?: VisibilityState;
  columnOrder?: ColumnOrderState;
  columnSizing?: ColumnSizingState;
  columnPinning?: ColumnPinningState;
};

const PREFIX = "exits-ent-table-layout:";

export function readEnterpriseTablePrefs(tableId: string): EnterpriseTableLayoutPrefs | null {
  if (typeof window === "undefined" || !tableId) return null;
  try {
    const raw = window.localStorage.getItem(PREFIX + tableId);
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
    window.localStorage.setItem(PREFIX + tableId, JSON.stringify(prefs));
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearEnterpriseTablePrefs(tableId: string): void {
  if (typeof window === "undefined" || !tableId) return;
  try {
    window.localStorage.removeItem(PREFIX + tableId);
  } catch {
    /* ignore */
  }
}

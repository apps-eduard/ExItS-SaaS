/**
 * ExItS Enterprise Table — shared contracts (TanStack Table v8 + Query).
 * No backend endpoints invented here — adapters map real or fixture sources.
 */

export type EnterpriseSortDirection = "asc" | "desc";

export type EnterpriseSortDescriptor = {
  id: string;
  desc: boolean;
};

export type EnterpriseFilterDescriptor = {
  id: string;
  value: unknown;
};

/** Page-index contract (offset). Cursor contracts can extend later. */
export type EnterprisePageRequest = {
  pageIndex: number;
  pageSize: number;
  sorting: readonly EnterpriseSortDescriptor[];
  columnFilters: readonly EnterpriseFilterDescriptor[];
  globalFilter: string;
};

export type EnterprisePageResult<TData> = {
  rows: TData[];
  /** Total matching rows when the source can provide it. */
  totalRowCount: number;
};

export type EnterpriseServerQueryKey = readonly unknown[];

/**
 * Server-data adapter — feature code supplies a Query-backed implementation.
 * Must not silently sort/filter only the current page while claiming dataset-wide results.
 */
export type EnterpriseServerDataAdapter<TData> = {
  /** Stable query key factory for TanStack Query caching. */
  getQueryKey: (request: EnterprisePageRequest) => EnterpriseServerQueryKey;
  /** Fetch one page. AbortSignal cancels in-flight work. */
  fetchPage: (
    request: EnterprisePageRequest,
    signal: AbortSignal,
  ) => Promise<EnterprisePageResult<TData>>;
};

export type EnterpriseTableMode = "client" | "server";

export type EnterpriseTableStatus = "idle" | "loading" | "error" | "empty" | "ready";

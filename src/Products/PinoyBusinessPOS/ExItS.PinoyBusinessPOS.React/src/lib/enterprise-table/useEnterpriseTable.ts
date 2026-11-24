import { useEffect, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnOrderState,
  type ColumnPinningState,
  type ColumnSizingState,
  type OnChangeFn,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  type Table,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import type {
  EnterpriseServerDataAdapter,
  EnterpriseTableMode,
  EnterpriseTableStatus,
} from "@/lib/enterprise-table/types";
import {
  clearEnterpriseTablePrefs,
  readEnterpriseTablePrefs,
  writeEnterpriseTablePrefs,
} from "@/lib/enterprise-table/table-preferences";

export type UseEnterpriseTableOptions<TData> = {
  mode: EnterpriseTableMode;
  columns: ColumnDef<TData, unknown>[];
  /** Client mode: full in-memory dataset. Server mode: ignored for paging. */
  data?: TData[];
  getRowId: (row: TData) => string;
  serverAdapter?: EnterpriseServerDataAdapter<TData>;
  initialPageSize?: number;
  enableMultiSort?: boolean;
  enableColumnResizing?: boolean;
  enableColumnPinning?: boolean;
  /** Persist visibility/order/sizing/pinning under this key (layout only). */
  tableId?: string;
  /**
   * When false in server mode, TanStack pageCount is -1 (unknown total).
   * Footer must not invent last-page / total counts.
   */
  totalKnown?: boolean;
};

export type UseEnterpriseTableResult<TData> = {
  table: Table<TData>;
  mode: EnterpriseTableMode;
  status: EnterpriseTableStatus;
  error: Error | null;
  totalRowCount: number;
  totalKnown: boolean;
  globalFilter: string;
  setGlobalFilter: (value: string) => void;
  isFetching: boolean;
  resetColumnLayout: () => void;
};

export function useEnterpriseTable<TData>(
  options: UseEnterpriseTableOptions<TData>,
): UseEnterpriseTableResult<TData> {
  const {
    mode,
    columns,
    data = [],
    getRowId,
    serverAdapter,
    initialPageSize = 10,
    enableMultiSort = true,
    enableColumnResizing = true,
    enableColumnPinning = true,
    tableId,
    totalKnown = true,
  } = options;

  const stored = tableId ? readEnterpriseTablePrefs(tableId) : null;

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => stored?.columnVisibility ?? {},
  );
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    () => stored?.columnOrder ?? [],
  );
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(
    () => stored?.columnSizing ?? {},
  );
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(
    () => stored?.columnPinning ?? {},
  );

  const serverEnabled = mode === "server" && Boolean(serverAdapter);

  const serverRequest = useMemo(
    () => ({
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      sorting: sorting.map((s) => ({ id: s.id, desc: Boolean(s.desc) })),
      columnFilters: columnFilters.map((f) => ({ id: f.id, value: f.value })),
      globalFilter,
    }),
    [pagination.pageIndex, pagination.pageSize, sorting, columnFilters, globalFilter],
  );

  const serverQuery = useQuery({
    queryKey: serverAdapter?.getQueryKey(serverRequest) ?? ["enterprise-table-idle"],
    enabled: serverEnabled,
    queryFn: async ({ signal }) => {
      if (!serverAdapter) {
        throw new Error("Enterprise server adapter missing");
      }
      return serverAdapter.fetchPage(serverRequest, signal);
    },
    placeholderData: (previous) => previous,
  });

  const clientData = data;
  const serverRows = serverQuery.data?.rows ?? [];
  const tableData = serverEnabled ? serverRows : clientData;
  const serverTotal = serverQuery.data?.totalRowCount ?? 0;

  const onSortingChange: OnChangeFn<SortingState> = (updater) => {
    setSorting(updater);
    if (serverEnabled) {
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }
  };

  const onGlobalFilterChange: OnChangeFn<string> = (updater) => {
    const next = typeof updater === "function" ? updater(globalFilter) : updater;
    setGlobalFilter(next);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const table = useReactTable({
    data: tableData,
    columns,
    getRowId: (row) => getRowId(row),
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination,
      rowSelection,
      columnVisibility,
      columnOrder,
      columnSizing,
      columnPinning,
    },
    onSortingChange,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnOrderChange: setColumnOrder,
    onColumnSizingChange: setColumnSizing,
    onColumnPinningChange: setColumnPinning,
    enableMultiSort,
    enableColumnResizing,
    enableColumnPinning,
    columnResizeMode: "onChange",
    manualSorting: serverEnabled,
    manualFiltering: serverEnabled,
    manualPagination: serverEnabled,
    pageCount: serverEnabled
      ? totalKnown
        ? Math.max(1, Math.ceil(serverTotal / Math.max(pagination.pageSize, 1)))
        : -1
      : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: serverEnabled ? undefined : getSortedRowModel(),
    getFilteredRowModel: serverEnabled ? undefined : getFilteredRowModel(),
    getPaginationRowModel: serverEnabled ? undefined : getPaginationRowModel(),
  });

  useEffect(() => {
    if (!tableId) return;
    writeEnterpriseTablePrefs(tableId, {
      columnVisibility,
      columnOrder,
      columnSizing,
      columnPinning,
    });
  }, [tableId, columnVisibility, columnOrder, columnSizing, columnPinning]);

  const resetColumnLayout = () => {
    setColumnVisibility({});
    setColumnOrder([]);
    setColumnSizing({});
    setColumnPinning({});
    if (tableId) clearEnterpriseTablePrefs(tableId);
  };

  const totalRowCount = serverEnabled
    ? serverTotal
    : table.getFilteredRowModel().rows.length;

  let status: EnterpriseTableStatus = "ready";
  if (serverEnabled && serverQuery.isLoading && !serverQuery.data) {
    status = "loading";
  } else if (serverEnabled && serverQuery.isError) {
    status = "error";
  } else if (totalRowCount === 0 && !(serverEnabled && serverQuery.isFetching)) {
    status = "empty";
  }

  return {
    table,
    mode,
    status,
    error: serverEnabled && serverQuery.error instanceof Error ? serverQuery.error : null,
    totalRowCount,
    totalKnown,
    globalFilter,
    setGlobalFilter: (value: string) => onGlobalFilterChange(value),
    isFetching: serverEnabled ? serverQuery.isFetching : false,
    resetColumnLayout,
  };
}

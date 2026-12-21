import type {
  EnterprisePageRequest,
  EnterprisePageResult,
  EnterpriseServerDataAdapter,
  EnterpriseSortDescriptor,
} from "@/lib/enterprise-table/types";

export type EnterpriseFixtureRow = {
  id: string;
  name: string;
  sku: string;
  category: string;
  amount: number;
  status: "open" | "paid" | "void";
  updatedAt: string;
};

const CATEGORIES = ["Fruit", "Veg", "Beverage", "Home", "Food"] as const;
const STATUSES = ["open", "paid", "void"] as const;

/** DEV-only deterministic fixture generator — not production commerce data. */
export function generateEnterpriseFixtureRows(count: number): EnterpriseFixtureRow[] {
  const rows: EnterpriseFixtureRow[] = [];
  for (let i = 0; i < count; i += 1) {
    rows.push(fixtureRowAt(i));
  }
  return rows;
}

export function fixtureRowAt(index: number): EnterpriseFixtureRow {
  const category = CATEGORIES[index % CATEGORIES.length]!;
  const status = STATUSES[index % STATUSES.length]!;
  return {
    id: `dev-ent-${String(index + 1).padStart(6, "0")}`,
    name: `DEV Item ${index + 1}`,
    sku: `DEV-${category.slice(0, 3).toUpperCase()}-${String(index + 1).padStart(5, "0")}`,
    category,
    amount: ((index * 37) % 5000) + 50,
    status,
    updatedAt: new Date(Date.UTC(2026, 0, 1 + (index % 28))).toISOString().slice(0, 10),
  };
}

function compareValues(a: unknown, b: unknown, desc: boolean): number {
  const dir = desc ? -1 : 1;
  if (typeof a === "number" && typeof b === "number") {
    return (a - b) * dir;
  }
  return String(a ?? "").localeCompare(String(b ?? "")) * dir;
}

function applyClientPipeline(
  source: readonly EnterpriseFixtureRow[],
  request: EnterprisePageRequest,
): EnterprisePageResult<EnterpriseFixtureRow> {
  let rows = [...source];
  const q = request.globalFilter.trim().toLowerCase();
  if (q) {
    rows = rows.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.sku.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.status.includes(q),
    );
  }
  for (const filter of request.columnFilters) {
    if (filter.value == null || filter.value === "" || filter.value === "all") continue;
    rows = rows.filter((row) => String((row as Record<string, unknown>)[filter.id]) === String(filter.value));
  }
  if (request.sorting.length > 0) {
    const sorts = [...request.sorting];
    rows.sort((a, b) => {
      for (const sort of sorts) {
        const cmp = compareValues(
          (a as Record<string, unknown>)[sort.id],
          (b as Record<string, unknown>)[sort.id],
          sort.desc,
        );
        if (cmp !== 0) return cmp;
      }
      return 0;
    });
  }
  const totalRowCount = rows.length;
  const start = request.pageIndex * request.pageSize;
  return {
    rows: rows.slice(start, start + request.pageSize),
    totalRowCount,
  };
}

/**
 * Materialized in-memory adapter for modest DEV datasets (≤ ~10k).
 * Simulates latency + cancellation; never claims a real ASP.NET endpoint.
 */
export function createEnterpriseFixtureServerAdapter(options: {
  datasetSize: number;
  latencyMs?: number;
}): EnterpriseServerDataAdapter<EnterpriseFixtureRow> {
  const dataset = generateEnterpriseFixtureRows(options.datasetSize);
  const latencyMs = options.latencyMs ?? 180;

  return {
    getQueryKey: (request) =>
      [
        "enterprise-table-fixture",
        options.datasetSize,
        request.pageIndex,
        request.pageSize,
        request.globalFilter,
        request.sorting,
        request.columnFilters,
      ] as const,
    fetchPage: async (request, signal) => {
      await delay(latencyMs, signal);
      return applyClientPipeline(dataset, request);
    },
  };
}

/**
 * Large-dataset server simulation: generates only the requested page.
 * Does not materialize the full N-row array in browser memory.
 * Sorting/filter is index-deterministic (id order) for stable keys;
 * non-id sorts use a bounded sample window then warn via metadata in key.
 */
export function createEnterpriseLargeServerFixtureAdapter(options: {
  datasetSize: number;
  latencyMs?: number;
}): EnterpriseServerDataAdapter<EnterpriseFixtureRow> {
  const datasetSize = options.datasetSize;
  const latencyMs = options.latencyMs ?? 120;

  return {
    getQueryKey: (request) =>
      [
        "enterprise-table-large-fixture",
        datasetSize,
        request.pageIndex,
        request.pageSize,
        request.globalFilter,
        request.sorting,
        request.columnFilters,
      ] as const,
    fetchPage: async (request, signal) => {
      await delay(latencyMs, signal);
      return pageFromVirtualDataset(datasetSize, request);
    },
  };
}

/**
 * Server-side page for a virtual DEV dataset.
 * Global search narrows by scanning id/name formula without allocating all rows.
 * Multi-column sorts other than `id` rematerialize a capped working set (≤ 5_000)
 * then page — still never allocates the full 100k array.
 */
function pageFromVirtualDataset(
  datasetSize: number,
  request: EnterprisePageRequest,
): EnterprisePageResult<EnterpriseFixtureRow> {
  const q = request.globalFilter.trim().toLowerCase();
  const statusFilter = request.columnFilters.find((f) => f.id === "status")?.value;
  const categoryFilter = request.columnFilters.find((f) => f.id === "category")?.value;

  const matchesIndex = (index: number): boolean => {
    const row = fixtureRowAt(index);
    if (q) {
      const hay = `${row.name} ${row.sku} ${row.category} ${row.status}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (statusFilter && statusFilter !== "" && statusFilter !== "all" && row.status !== statusFilter) {
      return false;
    }
    if (
      categoryFilter &&
      categoryFilter !== "" &&
      categoryFilter !== "all" &&
      row.category !== categoryFilter
    ) {
      return false;
    }
    return true;
  };

  const primarySort = request.sorting[0];
  const sortByIdOnly =
    !primarySort || primarySort.id === "id" || primarySort.id === "name" || primarySort.id === "sku";

  // Fast path: id-order paging without materializing the universe.
  if (sortByIdOnly && (!primarySort || primarySort.id === "id") && !primarySort?.desc) {
    const matchingIndexes: number[] = [];
    // Cap index scan when filtering; otherwise use arithmetic paging.
    if (!q && !statusFilter && !categoryFilter) {
      const start = request.pageIndex * request.pageSize;
      const rows: EnterpriseFixtureRow[] = [];
      for (let i = start; i < Math.min(start + request.pageSize, datasetSize); i += 1) {
        rows.push(fixtureRowAt(i));
      }
      return { rows, totalRowCount: datasetSize };
    }
    for (let i = 0; i < datasetSize; i += 1) {
      if (matchesIndex(i)) matchingIndexes.push(i);
    }
    const totalRowCount = matchingIndexes.length;
    const start = request.pageIndex * request.pageSize;
    const slice = matchingIndexes.slice(start, start + request.pageSize);
    return { rows: slice.map(fixtureRowAt), totalRowCount };
  }

  // Bounded rematerialization for alternate sorts (DEV fixture only).
  const CAP = Math.min(datasetSize, 5_000);
  const working: EnterpriseFixtureRow[] = [];
  for (let i = 0; i < CAP; i += 1) {
    if (matchesIndex(i)) working.push(fixtureRowAt(i));
  }
  if (request.sorting.length > 0) {
    const sorts = [...request.sorting];
    working.sort((a, b) => {
      for (const sort of sorts) {
        const cmp = compareValues(
          (a as Record<string, unknown>)[sort.id],
          (b as Record<string, unknown>)[sort.id],
          sort.desc,
        );
        if (cmp !== 0) return cmp;
      }
      return 0;
    });
  }
  const start = request.pageIndex * request.pageSize;
  return {
    rows: working.slice(start, start + request.pageSize),
    totalRowCount: q || statusFilter || categoryFilter ? working.length : datasetSize,
  };
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => resolve(), ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export function sortingFromTanStack(
  sorting: readonly { id: string; desc?: boolean }[],
): EnterpriseSortDescriptor[] {
  return sorting.map((s) => ({ id: s.id, desc: Boolean(s.desc) }));
}

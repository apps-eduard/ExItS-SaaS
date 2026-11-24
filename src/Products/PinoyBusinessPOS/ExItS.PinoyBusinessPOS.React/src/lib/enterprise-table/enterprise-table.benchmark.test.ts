/**
 * Performance micro-benchmarks for enterprise table fixtures.
 * These measure Node/jsdom timings — not browser paint. Studio UI timings
 * are recorded separately via Playwright where available.
 */
import { describe, expect, it } from "vitest";
import {
  createEnterpriseLargeServerFixtureAdapter,
  generateEnterpriseFixtureRows,
} from "@/lib/enterprise-table/server-fixture-adapter";

type Bench = {
  label: string;
  rows: number;
  generateMs: number;
  sortMs: number;
  filterMs: number;
};

function now() {
  return performance.now();
}

function runClientBench(count: number): Bench {
  const t0 = now();
  const rows = generateEnterpriseFixtureRows(count);
  const generateMs = now() - t0;

  const t1 = now();
  [...rows].sort((a, b) => b.amount - a.amount);
  const sortMs = now() - t1;

  const t2 = now();
  rows.filter((r) => r.name.toLowerCase().includes("item 1"));
  const filterMs = now() - t2;

  return { label: `${count}-rows`, rows: count, generateMs, sortMs, filterMs };
}

describe("enterprise table benchmarks (fixture pipeline)", () => {
  it("measures 100 / 1_000 / 10_000 client fixture ops", () => {
    const results = [100, 1_000, 10_000].map(runClientBench);
    // Soft ceilings — catch pathological regressions, not claim UI FPS.
    expect(results[0]!.generateMs).toBeLessThan(50);
    expect(results[1]!.generateMs).toBeLessThan(200);
    expect(results[2]!.generateMs).toBeLessThan(2_000);
    expect(results[2]!.sortMs).toBeLessThan(200);
    // Expose for report capture
    // eslint-disable-next-line no-console
    console.log("[enterprise-bench]", JSON.stringify(results));
  });

  it("100k server simulation returns one page without allocating 100k rows", async () => {
    const adapter = createEnterpriseLargeServerFixtureAdapter({
      datasetSize: 100_000,
      latencyMs: 0,
    });
    const t0 = now();
    const page = await adapter.fetchPage(
      {
        pageIndex: 0,
        pageSize: 50,
        sorting: [{ id: "id", desc: false }],
        columnFilters: [],
        globalFilter: "",
      },
      new AbortController().signal,
    );
    const fetchMs = now() - t0;
    expect(page.rows).toHaveLength(50);
    expect(page.totalRowCount).toBe(100_000);
    expect(fetchMs).toBeLessThan(100);
    // eslint-disable-next-line no-console
    console.log(
      "[enterprise-bench-100k]",
      JSON.stringify({ fetchMs, returnedRows: page.rows.length, totalRowCount: page.totalRowCount }),
    );
  });
});

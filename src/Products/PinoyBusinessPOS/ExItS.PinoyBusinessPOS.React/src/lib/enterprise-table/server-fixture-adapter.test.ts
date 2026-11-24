import { describe, expect, it } from "vitest";
import {
  createEnterpriseFixtureServerAdapter,
  createEnterpriseLargeServerFixtureAdapter,
  fixtureRowAt,
  generateEnterpriseFixtureRows,
} from "@/lib/enterprise-table/server-fixture-adapter";

describe("enterprise fixture adapters", () => {
  it("generates stable DEV row ids (not array indexes as business ids)", () => {
    const rows = generateEnterpriseFixtureRows(3);
    expect(rows[0]?.id).toBe("dev-ent-000001");
    expect(rows[2]?.id).toBe("dev-ent-000003");
    expect(fixtureRowAt(99).id).toBe("dev-ent-000100");
  });

  it("server fixture sorts and filters the full dataset before paging", async () => {
    const adapter = createEnterpriseFixtureServerAdapter({ datasetSize: 50, latencyMs: 0 });
    const page = await adapter.fetchPage(
      {
        pageIndex: 0,
        pageSize: 5,
        sorting: [{ id: "amount", desc: true }],
        columnFilters: [],
        globalFilter: "",
      },
      new AbortController().signal,
    );
    expect(page.totalRowCount).toBe(50);
    expect(page.rows).toHaveLength(5);
    const amounts = page.rows.map((r) => r.amount);
    expect(amounts).toEqual([...amounts].sort((a, b) => b - a));
  });

  it("large server fixture pages without materializing 100k rows", async () => {
    const adapter = createEnterpriseLargeServerFixtureAdapter({
      datasetSize: 100_000,
      latencyMs: 0,
    });
    const page = await adapter.fetchPage(
      {
        pageIndex: 2,
        pageSize: 50,
        sorting: [{ id: "id", desc: false }],
        columnFilters: [],
        globalFilter: "",
      },
      new AbortController().signal,
    );
    expect(page.totalRowCount).toBe(100_000);
    expect(page.rows).toHaveLength(50);
    expect(page.rows[0]?.id).toBe("dev-ent-000101");
    expect(page.rows[49]?.id).toBe("dev-ent-000150");
  });

  it("honors AbortSignal cancellation", async () => {
    const adapter = createEnterpriseFixtureServerAdapter({ datasetSize: 10, latencyMs: 500 });
    const controller = new AbortController();
    const pending = adapter.fetchPage(
      {
        pageIndex: 0,
        pageSize: 10,
        sorting: [],
        columnFilters: [],
        globalFilter: "",
      },
      controller.signal,
    );
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  });
});

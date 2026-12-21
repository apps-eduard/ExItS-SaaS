import { afterEach, describe, expect, it } from "vitest";
import {
  clearEnterpriseTablePrefs,
  readEnterpriseTablePrefs,
  writeEnterpriseTablePrefs,
} from "@/lib/enterprise-table/table-preferences";

describe("enterprise table layout preferences", () => {
  afterEach(() => {
    clearEnterpriseTablePrefs("test-table");
  });

  it("persists visibility/order only (no row data)", () => {
    writeEnterpriseTablePrefs("test-table", {
      columnVisibility: { sku: false },
      columnOrder: ["name", "sku"],
    });
    const prefs = readEnterpriseTablePrefs("test-table");
    expect(prefs?.columnVisibility).toEqual({ sku: false });
    expect(prefs?.columnOrder).toEqual(["name", "sku"]);
    expect(JSON.stringify(prefs)).not.toContain("DEV Item");
  });
});

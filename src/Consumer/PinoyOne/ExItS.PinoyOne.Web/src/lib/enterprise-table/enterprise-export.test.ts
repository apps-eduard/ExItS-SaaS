import { describe, expect, it } from "vitest";
import {
  buildEnterpriseExportModel,
  filteredScopeAvailability,
  sanitizeEnterpriseFilenameBase,
} from "@/lib/enterprise-table/enterprise-export";

describe("enterprise-export", () => {
  it("sanitizes filename bases", () => {
    expect(sanitizeEnterpriseFilenameBase("DEV Fixture / Table")).toBe("dev-fixture-table");
  });

  it("builds model from getValue (not React cells)", () => {
    const model = buildEnterpriseExportModel(
      {
        title: "DEV Fixture",
        columns: [
          { id: "name", header: "Name", getValue: (r: { name: string }) => r.name },
          {
            id: "amount",
            header: "Amount",
            align: "end",
            getValue: (r: { amount: number }) => r.amount,
          },
        ],
      },
      [{ name: "=HACK", amount: 12.5 }],
      "Current page",
    );
    expect(model.headers).toEqual(["Name", "Amount"]);
    expect(model.rows[0]?.[0]).toBe("=HACK");
    expect(model.rows[0]?.[1]).toBe(12.5);
    expect(model.aligns[1]).toBe("end");
  });

  it("disables filtered scope on server without adapter", () => {
    expect(
      filteredScopeAvailability({
        title: "T",
        columns: [],
        mode: "server",
      }).enabled,
    ).toBe(false);
    expect(
      filteredScopeAvailability({
        title: "T",
        columns: [],
        mode: "client",
      }).enabled,
    ).toBe(true);
  });
});

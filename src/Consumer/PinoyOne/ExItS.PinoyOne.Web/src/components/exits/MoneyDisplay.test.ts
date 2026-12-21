import { describe, expect, it } from "vitest";
import { formatPeso } from "@/lib/format-money";

describe("MoneyDisplay currency formatting (shared rules)", () => {
  it("formats zero, negative, decimal, and large PHP amounts", () => {
    expect(formatPeso(0)).toMatch(/₱?\s?0\.00|PHP\s?0\.00/);
    expect(formatPeso(-12.5)).toContain("12.50");
    expect(formatPeso(1124)).toMatch(/1,124\.00/);
    expect(formatPeso(1_000_000.99)).toMatch(/1,000,000\.99/);
  });
});

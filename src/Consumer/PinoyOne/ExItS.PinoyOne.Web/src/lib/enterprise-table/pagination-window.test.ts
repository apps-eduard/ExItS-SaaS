import { describe, expect, it } from "vitest";
import {
  buildEnterprisePageItems,
  formatEnterpriseCount,
} from "@/lib/enterprise-table/pagination-window";

describe("buildEnterprisePageItems", () => {
  it("returns empty for invalid page counts", () => {
    expect(buildEnterprisePageItems(0, 0)).toEqual([]);
    expect(buildEnterprisePageItems(0, -1)).toEqual([]);
  });

  it("lists every page when count is small (≤5)", () => {
    expect(buildEnterprisePageItems(0, 1)).toEqual([0]);
    expect(buildEnterprisePageItems(1, 2)).toEqual([0, 1]);
    expect(buildEnterprisePageItems(2, 3)).toEqual([0, 1, 2]);
    expect(buildEnterprisePageItems(2, 4)).toEqual([0, 1, 2, 3]);
    expect(buildEnterprisePageItems(2, 5)).toEqual([0, 1, 2, 3, 4]);
  });

  it("shows 1 2 3 … last on first pages (12-page book)", () => {
    expect(buildEnterprisePageItems(0, 12)).toEqual([0, 1, 2, "ellipsis", 11]);
    expect(buildEnterprisePageItems(1, 12)).toEqual([0, 1, 2, "ellipsis", 11]);
  });

  it("shows first … window … last in the middle", () => {
    expect(buildEnterprisePageItems(5, 12)).toEqual([
      0,
      "ellipsis",
      4,
      5,
      6,
      "ellipsis",
      11,
    ]);
  });

  it("shows first … last-cluster near the end", () => {
    expect(buildEnterprisePageItems(11, 12)).toEqual([0, "ellipsis", 9, 10, 11]);
    expect(buildEnterprisePageItems(10, 12)).toEqual([0, "ellipsis", 9, 10, 11]);
  });

  it("never duplicates pages or stacks redundant ellipses", () => {
    for (let page = 0; page < 12; page += 1) {
      const items = buildEnterprisePageItems(page, 12);
      const numbers = items.filter((item): item is number => item !== "ellipsis");
      expect(new Set(numbers).size).toBe(numbers.length);
      for (let i = 1; i < items.length; i += 1) {
        expect(items[i - 1] === "ellipsis" && items[i] === "ellipsis").toBe(false);
      }
    }
  });

  it("never emits more than a small control set", () => {
    const items = buildEnterprisePageItems(50, 10_000);
    const numbers = items.filter((item): item is number => item !== "ellipsis");
    expect(numbers.length).toBeLessThanOrEqual(7);
    expect(items.includes("ellipsis")).toBe(true);
    expect(numbers[0]).toBe(0);
    expect(numbers.at(-1)).toBe(9999);
  });
});

describe("formatEnterpriseCount", () => {
  it("formats with grouping", () => {
    expect(formatEnterpriseCount(15420)).toMatch(/15[,.]420/);
  });
});

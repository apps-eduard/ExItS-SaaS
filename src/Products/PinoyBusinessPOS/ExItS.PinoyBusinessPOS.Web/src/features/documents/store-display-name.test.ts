import { describe, expect, it } from "vitest";
import { storeDisplayName } from "@/features/documents/store-display-name";
import { stripLocalValidationRunStamp } from "@/lib/local-validation-run-stamp";

describe("stripLocalValidationRunStamp on document names", () => {
  it("removes compact datetime run stamps", () => {
    expect(stripLocalValidationRunStamp("Kizy Store 20260826225642")).toBe("Kizy Store");
    expect(stripLocalValidationRunStamp("Mica Linked 20260826230121")).toBe("Mica Linked");
    expect(stripLocalValidationRunStamp("Mica Org 20260826225701571")).toBe("Mica Org");
  });

  it("keeps ordinary names and short numbers", () => {
    expect(stripLocalValidationRunStamp("Kizy Store")).toBe("Kizy Store");
    expect(stripLocalValidationRunStamp("Store 2024")).toBe("Store 2024");
    expect(stripLocalValidationRunStamp("Room 101")).toBe("Room 101");
  });
});

describe("storeDisplayName", () => {
  it("strips the run stamp from the store name", () => {
    expect(storeDisplayName("Kizy Store 20260826225642")).toBe("Kizy Store");
  });

  it("returns empty for blank names", () => {
    expect(storeDisplayName("   ")).toBe("");
    expect(storeDisplayName(null)).toBe("");
  });
});

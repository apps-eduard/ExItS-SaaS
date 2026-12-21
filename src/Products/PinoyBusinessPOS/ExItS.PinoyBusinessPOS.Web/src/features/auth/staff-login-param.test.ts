import { describe, expect, it } from "vitest";
import { readStaffLoginParam } from "@/features/auth/staff-login-param";

describe("readStaffLoginParam", () => {
  it("accepts a generated staff login", () => {
    expect(readStaffLoginParam("?login=paul%40ORG000111")).toBe("paul@ORG000111");
    expect(readStaffLoginParam(new URLSearchParams({ login: "  anacruz2@org123456 " }))).toBe(
      "anacruz2@org123456",
    );
  });

  it("rejects emails, free text, malformed org codes and oversized values", () => {
    for (const value of [
      "",
      "owner@example.com",
      "paul@ORG12345",
      "paul@ORG1234567",
      "paul smith@ORG000111",
      "ana.cruz@ORG000111",
      "<script>@ORG000111",
      `${"a".repeat(41)}@ORG000111`,
    ]) {
      expect(readStaffLoginParam(new URLSearchParams({ login: value })), value).toBeNull();
    }
    expect(readStaffLoginParam("?username=paul%40ORG000111")).toBeNull();
  });
});

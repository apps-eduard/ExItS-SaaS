import { describe, expect, it } from "vitest";
import {
  BUSINESS_EXTERNAL_AUTH_RETURN_PATH,
  isConsumerPath,
  resolveBusinessContinuePath,
} from "@/features/auth/business-continue-path";

describe("isConsumerPath", () => {
  it.each([
    "/personal",
    "/personal/utang",
    "/PERSONAL/people?x=1",
    "/store/acme",
    "/connect/EX-1234",
    "/subscription-checkout/pay-1",
  ])("treats %s as Pinoy One", (path) => {
    expect(isConsumerPath(path)).toBe(true);
  });

  it.each(["/", "/sell", "/orders/abc", "/org/subscription", "/personalized", "/stores-report"])(
    "keeps %s in Business",
    (path) => {
      expect(isConsumerPath(path)).toBe(false);
    },
  );
});

describe("resolveBusinessContinuePath", () => {
  it("keeps safe Business paths", () => {
    expect(resolveBusinessContinuePath("/sell")).toBe("/sell");
    expect(resolveBusinessContinuePath(" /orders/1?tab=items ")).toBe("/orders/1?tab=items");
  });

  it.each([
    null,
    undefined,
    "",
    "sell",
    "//evil.example.com",
    "https://evil.example.com",
    "/\\evil",
    "/x?next=javascript:alert(1)",
    "/personal",
    "/store/acme",
    "/connect",
  ])("ignores %s", (raw) => {
    expect(resolveBusinessContinuePath(raw)).toBeNull();
  });

  it("returns Google sign-in to the Business callback", () => {
    expect(BUSINESS_EXTERNAL_AUTH_RETURN_PATH).toBe("/external-login-callback");
  });
});

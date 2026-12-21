import { describe, expect, it } from "vitest";
import {
  PINOY_ONE_DEV_HOST,
  PINOY_ONE_DEV_PORT,
  resolvePinoyOneAllowedHosts,
} from "./vite.pinoy-one-host";

describe("Pinoy One dev host", () => {
  it("serves one.exits.localhost on 2130, never the protected 2030/5177/5178 ports", () => {
    expect(PINOY_ONE_DEV_HOST).toBe("one.exits.localhost");
    expect(PINOY_ONE_DEV_PORT).toBe(2130);
    expect([2030, 5177, 5178]).not.toContain(PINOY_ONE_DEV_PORT);
  });

  it("allows loopback, the Pinoy One host and configured isolated application hosts", () => {
    expect(resolvePinoyOneAllowedHosts(["one.exits.localhost", "pos.exits.localhost"], "")).toEqual([
      "127.0.0.1",
      "localhost",
      "one.exits.localhost",
      "pos.exits.localhost",
    ]);
  });

  it("adds an explicit public development host", () => {
    expect(resolvePinoyOneAllowedHosts([], " 100.64.0.5 ")).toContain("100.64.0.5");
  });
});

import { describe, expect, it } from "vitest";
import { FAST_LOCAL_DEV_PORTS, isFastLocalDevPort } from "@/lib/dev-ports";

describe("fast local dev ports", () => {
  it("includes 5178 and the shadcn worktree port 2030", () => {
    expect(FAST_LOCAL_DEV_PORTS).toEqual([5178, 2030]);
    expect(isFastLocalDevPort(5178)).toBe(true);
    expect(isFastLocalDevPort(2030)).toBe(true);
    expect(isFastLocalDevPort("2030")).toBe(true);
    expect(isFastLocalDevPort(5177)).toBe(false);
    expect(isFastLocalDevPort(undefined)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { resolvePersonalPageTransition } from "@/features/personal/personal-page-transitions";

describe("resolvePersonalPageTransition", () => {
  it("skips query-only and reduced motion", () => {
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/utang",
        toPath: "/personal/utang",
        navigationType: "PUSH",
      }),
    ).toBe("none");
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/home",
        toPath: "/personal/utang",
        navigationType: "PUSH",
        reduceMotion: true,
      }),
    ).toBe("none");
  });

  it("fades between primary destinations", () => {
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/home",
        toPath: "/personal/utang",
        navigationType: "PUSH",
      }),
    ).toBe("fade");
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/todo",
        toPath: "/personal/orders",
        navigationType: "PUSH",
      }),
    ).toBe("fade");
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/more",
        toPath: "/personal/home",
        navigationType: "POP",
      }),
    ).toBe("fade");
  });

  it("uses forward/back for nested detail", () => {
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/utang",
        toPath: "/personal/utang/lent",
        navigationType: "PUSH",
      }),
    ).toBe("forward");
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/utang/lent",
        toPath: "/personal/utang",
        navigationType: "POP",
      }),
    ).toBe("back");
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/todo",
        toPath: "/personal/todo/abc",
        navigationType: "PUSH",
      }),
    ).toBe("forward");
  });

  it("uses form entrance for full-screen workspaces", () => {
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/more",
        toPath: "/personal/start-business",
        navigationType: "PUSH",
      }),
    ).toBe("form");
    expect(
      resolvePersonalPageTransition({
        fromPath: "/personal/people",
        toPath: "/personal/people/new",
        navigationType: "PUSH",
      }),
    ).toBe("form");
  });
});

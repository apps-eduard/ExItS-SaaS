import { describe, expect, it } from "vitest";
import { resolveHandoffDestination } from "@/features/auth/session-establish-destination";

const personal = { targetApp: "personal", accountClass: "Personal" } as const;

describe("resolveHandoffDestination", () => {
  it("sends a Personal ticket to /personal/home when no return path", () => {
    expect(resolveHandoffDestination(personal)).toEqual({ ok: true, path: "/personal/home" });
  });

  it("keeps an explicit Personal return path, including its query", () => {
    expect(resolveHandoffDestination({ ...personal, serverReturnPath: "/personal" })).toEqual({
      ok: true,
      path: "/personal",
    });
    expect(
      resolveHandoffDestination({ ...personal, queryReturnPath: "/personal/orders?tab=open" }),
    ).toEqual({ ok: true, path: "/personal/orders?tab=open" });
  });

  it("maps the Business default return path '/' to Personal home", () => {
    expect(resolveHandoffDestination({ ...personal, serverReturnPath: "/" })).toEqual({
      ok: true,
      path: "/personal/home",
    });
  });

  it("rejects an organization ticket even when the account class matches it", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Organization",
        serverReturnPath: "/",
      }),
    ).toEqual({ ok: false, reason: "wrong-target" });
  });

  it("rejects a platform or unknown target before a session is adopted", () => {
    for (const targetApp of ["platform", "", null, undefined, "pos", "Personal-admin"]) {
      expect(
        resolveHandoffDestination({
          targetApp,
          accountClass: "Personal",
          queryReturnPath: "/personal",
        }),
      ).toEqual({ ok: false, reason: "wrong-target" });
    }
  });

  it("rejects a Personal ticket that carries a non-Personal account class", () => {
    for (const accountClass of ["Organization", "Platform", "", null]) {
      expect(
        resolveHandoffDestination({
          targetApp: "personal",
          accountClass,
          queryReturnPath: "/personal",
        }),
      ).toEqual({ ok: false, reason: "class-mismatch" });
    }
  });

  it("drops unsafe or non-Personal return paths", () => {
    const unsafe = [
      "https://evil.example/personal",
      "//evil.example/personal",
      "/\\evil.example",
      "/personal/../org/essentials",
      "/personal/%2e%2e/sell",
      "/sell",
      "/org",
      "/personalx",
      "personal/home",
      "/personal/\u0000home",
    ];
    for (const queryReturnPath of unsafe) {
      expect(resolveHandoffDestination({ ...personal, queryReturnPath })).toEqual({
        ok: true,
        path: "/personal/home",
      });
    }
  });

  it("falls back to the server path when the query path is unsafe", () => {
    expect(
      resolveHandoffDestination({
        ...personal,
        queryReturnPath: "https://evil.example/personal",
        serverReturnPath: "/personal/todo",
      }),
    ).toEqual({ ok: true, path: "/personal/todo" });
  });
});

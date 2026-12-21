import { describe, expect, it } from "vitest";
import { resolveHandoffDestination } from "@/features/auth/session-establish-destination";

describe("resolveHandoffDestination (Business)", () => {
  it("sends an Organization ticket to the organization return path", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Organization",
        serverReturnPath: "/sell",
      }),
    ).toEqual({ ok: true, path: "/sell" });
  });

  it("maps the Platform default Organization return path to the Business root", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Organization",
        serverReturnPath: "/overview",
      }),
    ).toEqual({ ok: true, path: "/" });
  });

  it("rejects a Personal ticket; Pinoy One owns Personal handoffs", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "personal",
        accountClass: "Personal",
        serverReturnPath: "/personal",
      }),
    ).toEqual({ ok: false, reason: "wrong-target" });
  });

  it("rejects a platform or unknown target before a session is adopted", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "platform",
        accountClass: "Platform",
        queryReturnPath: "/",
      }),
    ).toEqual({ ok: false, reason: "wrong-target" });
  });

  it("rejects a target that does not match the server account class", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Personal",
        queryReturnPath: "/",
      }),
    ).toEqual({ ok: false, reason: "class-mismatch" });
  });

  it("drops an unsafe or Consumer return path", () => {
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Organization",
        queryReturnPath: "https://evil.example/sell",
        serverReturnPath: "/inventory",
      }),
    ).toEqual({ ok: true, path: "/inventory" });
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Organization",
        queryReturnPath: "/personal",
      }),
    ).toEqual({ ok: true, path: "/" });
    expect(
      resolveHandoffDestination({
        targetApp: "organization",
        accountClass: "Organization",
        queryReturnPath: "//evil.example",
      }),
    ).toEqual({ ok: true, path: "/" });
  });
});

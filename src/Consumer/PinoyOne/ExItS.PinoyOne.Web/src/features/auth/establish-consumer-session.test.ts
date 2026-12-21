import { describe, expect, it, vi } from "vitest";
import { establishConsumerSession } from "@/features/auth/establish-consumer-session";

type Reply = { status: number; body?: unknown };

function fetchSequence(routes: Record<string, Reply | Reply[]>) {
  const queues = new Map(
    Object.entries(routes).map(([key, value]) => [
      key,
      Array.isArray(value) ? [...value] : [value],
    ]),
  );
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const key = Object.keys(routes).find((path) => url.endsWith(path));
    if (!key) {
      throw new Error(`unexpected ${init?.method ?? "GET"} ${url}`);
    }
    const queue = queues.get(key)!;
    const reply = queue.length > 1 ? queue.shift()! : queue[0];
    return new Response(reply.body === undefined ? null : JSON.stringify(reply.body), {
      status: reply.status,
      headers: { "Content-Type": "application/json" },
    });
  });
}

const REDEEM = "/auth/web-handoff/redeem";
const ME = "/auth/me";

const personalTicket = {
  sessionToken: "consumer.session-token",
  targetApp: "personal",
  returnPath: "/",
  accountClass: "Personal",
};

describe("establishConsumerSession", () => {
  it("redeems a Personal ticket once and lands on Personal home", async () => {
    const fetchImpl = fetchSequence({
      [REDEEM]: { status: 200, body: personalTicket },
      [ME]: { status: 200, body: { accountClass: "Personal" } },
    });
    const result = await establishConsumerSession({
      ticket: " t1 ",
      queryReturnPath: null,
      fetchImpl,
    });
    expect(result).toEqual({ ok: true, path: "/personal/home" });
    const redeemCalls = fetchImpl.mock.calls.filter(([url]) => String(url).endsWith(REDEEM));
    expect(redeemCalls).toHaveLength(1);
    expect(JSON.parse(String(redeemCalls[0][1]?.body))).toEqual({ ticket: "t1" });
    expect(redeemCalls[0][1]?.credentials).toBe("include");
  });

  it("honours a safe Personal return path from the link", async () => {
    const fetchImpl = fetchSequence({
      [REDEEM]: { status: 200, body: personalTicket },
      [ME]: { status: 200, body: { accountClass: "Personal" } },
    });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: "/personal/orders", fetchImpl }),
    ).resolves.toEqual({ ok: true, path: "/personal/orders" });
  });

  it.each([
    ["application.auth.web_handoff_expired", "expired"],
    ["application.auth.web_handoff_replay", "used"],
    ["application.auth.web_handoff_unauthorized", "wrong-app"],
    ["application.auth.web_handoff_invalid", "invalid"],
    ["application.something_else", "invalid"],
  ])("maps redeem error %s to %s", async (errorCode, error) => {
    const fetchImpl = fetchSequence({ [REDEEM]: { status: 400, body: { errorCode } } });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: null, fetchImpl }),
    ).resolves.toEqual({ ok: false, error });
  });

  it("treats a non-JSON redeem failure as invalid", async () => {
    const fetchImpl = vi.fn(async () => new Response("bad gateway", { status: 502 }));
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: null, fetchImpl }),
    ).resolves.toEqual({ ok: false, error: "invalid" });
  });

  it("reports a network failure", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: null, fetchImpl }),
    ).resolves.toEqual({ ok: false, error: "network" });
  });

  it("signs out and refuses an organization ticket that was redeemed here", async () => {
    const signOut = vi.fn(async () => "logged_out");
    const fetchImpl = fetchSequence({
      [REDEEM]: {
        status: 200,
        body: { ...personalTicket, targetApp: "organization", accountClass: "Organization" },
      },
    });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: "/personal", fetchImpl, signOut }),
    ).resolves.toEqual({ ok: false, error: "mismatch" });
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls.some(([url]) => String(url).endsWith(ME))).toBe(false);
  });

  it("refuses a Personal ticket carrying a non-Personal account", async () => {
    const signOut = vi.fn(async () => "logged_out");
    const fetchImpl = fetchSequence({
      [REDEEM]: { status: 200, body: { ...personalTicket, accountClass: "Organization" } },
    });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: null, fetchImpl, signOut }),
    ).resolves.toEqual({ ok: false, error: "mismatch" });
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("fails when the redeemed session cannot be confirmed", async () => {
    const fetchImpl = fetchSequence({
      [REDEEM]: { status: 200, body: personalTicket },
      [ME]: { status: 401, body: { errorCode: "application.auth.session_invalid" } },
    });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: null, fetchImpl }),
    ).resolves.toEqual({ ok: false, error: "no-session" });
  });

  it("fails when the redeem response has no session token", async () => {
    const fetchImpl = fetchSequence({
      [REDEEM]: { status: 200, body: { ...personalTicket, sessionToken: "" } },
    });
    await expect(
      establishConsumerSession({ ticket: "t1", queryReturnPath: null, fetchImpl }),
    ).resolves.toEqual({ ok: false, error: "no-session" });
  });

  it("continues an existing Consumer session on reload without a ticket", async () => {
    const fetchImpl = fetchSequence({ [ME]: { status: 200, body: { accountClass: "Personal" } } });
    await expect(
      establishConsumerSession({ ticket: "", queryReturnPath: null, fetchImpl }),
    ).resolves.toEqual({ ok: true, path: "/personal/home" });
    expect(fetchImpl.mock.calls.some(([url]) => String(url).endsWith(REDEEM))).toBe(false);
  });

  it("asks to sign in on reload without a ticket or with a non-Consumer session", async () => {
    for (const reply of [
      { status: 401, body: {} },
      { status: 200, body: { accountClass: "Organization" } },
    ]) {
      const fetchImpl = fetchSequence({ [ME]: reply });
      await expect(
        establishConsumerSession({ ticket: "  ", queryReturnPath: null, fetchImpl }),
      ).resolves.toEqual({ ok: false, error: "missing" });
    }
  });
});

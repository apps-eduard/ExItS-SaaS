import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearBuyerAccessToken,
  getBuyerAccessToken,
  setBuyerAccessToken,
} from "@/api/products/pos/buyer-access-token";
import { ensurePersonalBuyerPosToken } from "@/api/products/pos/personal-buyer-token";

function tokenGrant(token: string): Response {
  return new Response(JSON.stringify({ accessToken: token, tokenType: "Bearer" }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

function antiforgery(): Response {
  return new Response(JSON.stringify({ headerName: "X-XSRF-TOKEN", token: "csrf" }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

describe("ensurePersonalBuyerPosToken", () => {
  let grants: Array<(response: Response) => void>;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    clearBuyerAccessToken();
    grants = [];
    fetchMock = vi.fn((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("/antiforgery/token")) {
        return Promise.resolve(antiforgery());
      }
      return new Promise<Response>((resolve) => grants.push(resolve));
    });
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearBuyerAccessToken();
  });

  const tokenCalls = () =>
    fetchMock.mock.calls.filter(([input]) => String(input).includes("/api/v1/platform/auth/token"));

  it("shares one grant between concurrent callers", async () => {
    const first = ensurePersonalBuyerPosToken();
    const second = ensurePersonalBuyerPosToken();
    const third = ensurePersonalBuyerPosToken();
    await vi.waitFor(() => expect(grants).toHaveLength(1));
    grants[0]!(tokenGrant("buyer-token"));

    await expect(Promise.all([first, second, third])).resolves.toEqual([
      { ok: true },
      { ok: true },
      { ok: true },
    ]);
    expect(tokenCalls()).toHaveLength(1);
    expect(getBuyerAccessToken()).toBe("buyer-token");
  });

  it("does not request a grant while a token is held", async () => {
    setBuyerAccessToken("held");
    await expect(ensurePersonalBuyerPosToken()).resolves.toEqual({ ok: true });
    expect(tokenCalls()).toHaveLength(0);
  });

  it("drops a grant that finishes after the session was cleared", async () => {
    const pending = ensurePersonalBuyerPosToken();
    await vi.waitFor(() => expect(grants).toHaveLength(1));
    clearBuyerAccessToken();
    grants[0]!(tokenGrant("stale-token"));

    const result = await pending;
    expect(result.ok).toBe(false);
    expect(getBuyerAccessToken()).toBeNull();
  });

  it("requests a new grant after the previous one settled", async () => {
    const first = ensurePersonalBuyerPosToken();
    await vi.waitFor(() => expect(grants).toHaveLength(1));
    grants[0]!(tokenGrant("one"));
    await first;
    clearBuyerAccessToken();

    const second = ensurePersonalBuyerPosToken();
    await vi.waitFor(() => expect(grants).toHaveLength(2));
    grants[1]!(tokenGrant("two"));
    await expect(second).resolves.toEqual({ ok: true });
    expect(getBuyerAccessToken()).toBe("two");
  });

  it("never hands the previous account's in-flight grant to a caller after sign-out", async () => {
    const before = ensurePersonalBuyerPosToken();
    await vi.waitFor(() => expect(grants).toHaveLength(1));
    clearBuyerAccessToken();

    const after = ensurePersonalBuyerPosToken();
    await vi.waitFor(() => expect(grants).toHaveLength(2));
    grants[0]!(tokenGrant("previous-account"));
    expect((await before).ok).toBe(false);
    expect(getBuyerAccessToken()).toBeNull();

    grants[1]!(tokenGrant("next-account"));
    await expect(after).resolves.toEqual({ ok: true });
    expect(getBuyerAccessToken()).toBe("next-account");
  });
});

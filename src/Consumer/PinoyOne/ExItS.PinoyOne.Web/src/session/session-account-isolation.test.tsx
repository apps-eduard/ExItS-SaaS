import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { jsonResponse } from "@/test/session-context";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import { getBuyerAccessToken, setBuyerAccessToken } from "@/api/products/pos/buyer-access-token";
import { SessionProvider, useSession } from "@/session/SessionProvider";
import { consumerStorageKey } from "@/storage/consumer-storage";

const broadcast = vi.hoisted(() => ({
  announced: [] as string[],
  listener: null as ((signal: "signed-in" | "signed-out") => void) | null,
}));

vi.mock("@/session/session-broadcast", () => ({
  announceConsumerSessionChange: (signal: string) => {
    broadcast.announced.push(signal);
  },
  listenForConsumerSessionChanges: (listener: (signal: "signed-in" | "signed-out") => void) => {
    broadcast.listener = listener;
    return () => {
      broadcast.listener = null;
    };
  },
}));

type Account = { userId: string; username: string };
const ANA: Account = {
  userId: "aaaaaaaa-0000-4000-8000-000000000001",
  username: "ana@example.com",
};
const BEN: Account = {
  userId: "bbbbbbbb-0000-4000-8000-000000000002",
  username: "ben@example.com",
};

let current: Account | null = ANA;

function sessionFetch() {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }
    if (url.includes("/api/v1/platform/auth/me") && method === "GET") {
      return current
        ? jsonResponse(200, {
            sessionId: `session-${current.userId}`,
            userId: current.userId,
            username: current.username,
            displayName: current.username,
            email: current.username,
            accountClass: "Personal",
            homeOrganizationId: null,
            organizationContextLocked: false,
          })
        : jsonResponse(401, { errorCode: "application.auth.session_invalid" });
    }
    if (url.includes("/api/v1/platform/auth/logout") && method === "POST") {
      current = null;
      return jsonResponse(204, null);
    }
    return jsonResponse(404, { detail: "not mocked" });
  });
}

function Probe() {
  const { status, session, signOut } = useSession();
  return (
    <div>
      <p data-testid="status">{status}</p>
      <p data-testid="user">{session?.username ?? "none"}</p>
      <button type="button" onClick={() => void signOut()}>
        Sign out
      </button>
    </div>
  );
}

function renderWithCache() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <SessionProvider>
        <Probe />
      </SessionProvider>
    </QueryClientProvider>,
  );
  return client;
}

const TAB_KEYS = [
  consumerStorageKey("checkoutPlaceIntent", "org-1"),
  consumerStorageKey("smartBack", "/personal/utang"),
  consumerStorageKey("merchantShopUi", "org-1"),
  consumerStorageKey("notificationsReturn"),
];
const FOREIGN_KEYS = ["exits.pos-client.offline-operating-grants.v1", "pinoy-business.outbox.v1"];

function seedTabAndForeignState() {
  for (const key of TAB_KEYS) window.sessionStorage.setItem(key, "ana");
  for (const key of FOREIGN_KEYS) {
    window.localStorage.setItem(key, "foreign");
    window.sessionStorage.setItem(key, "foreign");
  }
}

function expectTabStateCleared() {
  for (const key of TAB_KEYS) expect(window.sessionStorage.getItem(key)).toBeNull();
}

function expectForeignIntact() {
  for (const key of FOREIGN_KEYS) {
    expect(window.localStorage.getItem(key)).toBe("foreign");
    expect(window.sessionStorage.getItem(key)).toBe("foreign");
  }
}

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  current = ANA;
  broadcast.announced = [];
  broadcast.listener = null;
  clearPlatformAntiforgeryToken();
  vi.stubGlobal("fetch", sessionFetch());
});

afterEach(() => {
  vi.unstubAllGlobals();
  setBuyerAccessToken(null);
});

describe("Pinoy One account isolation", () => {
  it("sign-out drops cached data, the buyer token and this tab's private storage, and tells other tabs", async () => {
    const client = renderWithCache();
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent(ANA.username));
    client.setQueryData(["personal", "utang", "lent"], [{ id: "ana-loan" }]);
    setBuyerAccessToken("ana-buyer-token");
    seedTabAndForeignState();
    window.localStorage.setItem(consumerStorageKey("cart", ANA.userId), '{"version":1}');

    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated"));
    expect(client.getQueryData(["personal", "utang", "lent"])).toBeUndefined();
    expect(getBuyerAccessToken()).toBeNull();
    expectTabStateCleared();
    expect(window.sessionStorage.getItem(consumerStorageKey("sessionAccount"))).toBeNull();
    expect(window.localStorage.getItem(consumerStorageKey("cart", ANA.userId))).toBe(
      '{"version":1}',
    );
    expectForeignIntact();
    await waitFor(() => expect(broadcast.announced).toContain("signed-out"));
  });

  it("a sign-out in another tab signs this tab out and clears its data", async () => {
    const client = renderWithCache();
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent(ANA.username));
    client.setQueryData(["personal", "todos"], [{ id: "ana-todo" }]);
    seedTabAndForeignState();

    current = null;
    await act(async () => {
      broadcast.listener?.("signed-out");
    });

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated"));
    expect(client.getQueryData(["personal", "todos"])).toBeUndefined();
    expectTabStateCleared();
    expectForeignIntact();
  });

  it("another account signing in elsewhere never shows the previous account's data here", async () => {
    const client = renderWithCache();
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent(ANA.username));
    client.setQueryData(["personal", "dashboard"], { owner: "ana" });
    setBuyerAccessToken("ana-buyer-token");
    seedTabAndForeignState();

    current = BEN;
    await act(async () => {
      broadcast.listener?.("signed-in");
    });

    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent(BEN.username));
    expect(client.getQueryData(["personal", "dashboard"])).toBeUndefined();
    expect(getBuyerAccessToken()).toBeNull();
    expectTabStateCleared();
    expect(window.sessionStorage.getItem(consumerStorageKey("sessionAccount"))).toBe(BEN.userId);
    expectForeignIntact();
  });

  it("the same account refreshing keeps its cached data and tab state", async () => {
    const client = renderWithCache();
    await waitFor(() => expect(screen.getByTestId("user")).toHaveTextContent(ANA.username));
    client.setQueryData(["personal", "dashboard"], { owner: "ana" });
    window.sessionStorage.setItem(TAB_KEYS[0], "ana");

    await act(async () => {
      broadcast.listener?.("signed-in");
    });

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("authenticated"));
    expect(client.getQueryData(["personal", "dashboard"])).toEqual({ owner: "ana" });
    expect(window.sessionStorage.getItem(TAB_KEYS[0])).toBe("ana");
  });

  it("a reload after the session expired drops the previous account's tab state", async () => {
    current = null;
    window.sessionStorage.setItem(consumerStorageKey("sessionAccount"), ANA.userId);
    seedTabAndForeignState();

    renderWithCache();

    await waitFor(() => expect(screen.getByTestId("status")).not.toHaveTextContent("loading"));
    expectTabStateCleared();
    expect(window.sessionStorage.getItem(consumerStorageKey("sessionAccount"))).toBeNull();
    expectForeignIntact();
  });

  it("a signed-out visitor keeps pre-sign-in intents when the session is re-checked", async () => {
    current = null;
    renderWithCache();
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated"));
    window.sessionStorage.setItem(consumerStorageKey("pendingSubscriptionCheckout"), "{}");
    window.localStorage.setItem(consumerStorageKey("connectIntentLocal"), "{}");

    await act(async () => {
      broadcast.listener?.("signed-out");
    });

    expect(window.sessionStorage.getItem(consumerStorageKey("pendingSubscriptionCheckout"))).toBe(
      "{}",
    );
    expect(window.localStorage.getItem(consumerStorageKey("connectIntentLocal"))).toBe("{}");
  });
});

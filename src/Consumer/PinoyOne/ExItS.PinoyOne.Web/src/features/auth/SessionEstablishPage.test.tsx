import { StrictMode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { SessionEstablishPage } from "@/features/auth/SessionEstablishPage";

function renderStrict() {
  return render(
    <StrictMode>
      <AppProviders>
        <MemoryRouter>
          <SessionEstablishPage />
        </MemoryRouter>
      </AppProviders>
    </StrictMode>,
  );
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("SessionEstablishPage", () => {
  const replace = vi.fn();

  beforeEach(() => {
    window.history.replaceState(null, "", "/session/establish?ticket=one-time-ticket");
    vi.stubGlobal("location", {
      ...window.location,
      replace,
      search: window.location.search,
      pathname: "/session/establish",
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    replace.mockReset();
  });

  it("redeems the ticket exactly once under StrictMode and removes it from the address", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/auth/web-handoff/redeem")) {
        return json(200, {
          sessionToken: "consumer.token",
          targetApp: "personal",
          returnPath: "/",
          accountClass: "Personal",
        });
      }
      if (url.endsWith("/auth/me")) {
        return json(200, { accountClass: "Personal" });
      }
      return json(404, { detail: "not mocked" });
    });
    vi.stubGlobal("fetch", fetchMock);

    renderStrict();

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/personal/home"));
    const redeems = fetchMock.mock.calls.filter(([url]) =>
      String(url).endsWith("/web-handoff/redeem"),
    );
    expect(redeems).toHaveLength(1);
    expect(window.history.state).toBeNull();
    expect(screen.queryByTestId("session-establish-error")).not.toBeInTheDocument();
  });

  it("shows the already-used message and a sign-in link for a replayed ticket", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).endsWith("/auth/web-handoff/redeem")
          ? json(400, { errorCode: "application.auth.web_handoff_replay" })
          : json(401, { errorCode: "application.auth.session_invalid" }),
      ),
    );

    renderStrict();

    const alert = await screen.findByTestId("session-establish-error");
    expect(alert).toHaveAttribute("data-error", "used");
    expect(alert).toHaveTextContent("already used");
    expect(screen.getByRole("link", { name: "Go to sign in" })).toHaveAttribute("href", "/sign-in");
    expect(replace).not.toHaveBeenCalled();
  });
});

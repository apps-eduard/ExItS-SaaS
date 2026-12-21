import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AllowInvitationAccept, RequirePersonalSession } from "@/session/SessionGuards";
import type { BrowserSessionSnapshot } from "@/api/platform/browser-session";

const sessionState = vi.hoisted(() => ({
  status: "authenticated" as "loading" | "authenticated" | "unauthenticated" | "expired",
  session: null as BrowserSessionSnapshot | null,
}));

vi.mock("@/session/SessionProvider", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/session/SessionProvider")>();
  return {
    ...actual,
    useSession: () => ({
      status: sessionState.status,
      session: sessionState.session,
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
    }),
  };
});

vi.mock("@/i18n/I18nProvider", () => ({
  useI18n: () => ({
    t: (key: string) => key,
    locale: "en",
    setLocale: vi.fn(),
  }),
}));

function renderPersonalProbe(session: BrowserSessionSnapshot, path = "/probe") {
  sessionState.status = "authenticated";
  sessionState.session = session;

  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<div data-testid="root-entry" />} />
        <Route
          path={path}
          element={
            <RequirePersonalSession>
              <div data-testid="personal-ok">personal-ok</div>
            </RequirePersonalSession>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

function renderInvitationAccept(session: BrowserSessionSnapshot) {
  sessionState.status = "authenticated";
  sessionState.session = session;
  return render(
    <MemoryRouter initialEntries={["/invite"]}>
      <Routes>
        <Route
          path="/invite"
          element={
            <AllowInvitationAccept>
              <div data-testid="invite-ok">invite-ok</div>
            </AllowInvitationAccept>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("SessionGuards AccountClass", () => {
  it("allows Personal session on Personal-only surface", () => {
    renderPersonalProbe({ accountClass: "Personal", email: "paul@gmail.com" });
    expect(screen.getByTestId("personal-ok")).toBeInTheDocument();
  });

  it("denies Organization session on Personal-only surface", () => {
    renderPersonalProbe({
      accountClass: "Organization",
      email: "paul@ORG907757",
      organizationContextLocked: true,
    });
    const denied = screen.getByTestId("account-class-denied");
    expect(denied).toBeInTheDocument();
    expect(denied.className).toContain("justify-center");
    expect(screen.queryByTestId("personal-ok")).not.toBeInTheDocument();
  });

  it("sends Organization staff to Pinoy Business instead of an in-app organization entry", () => {
    renderPersonalProbe(
      { accountClass: "Organization", organizationContextLocked: true },
      "/personal",
    );
    expect(screen.queryByTestId("root-entry")).not.toBeInTheDocument();
    expect(screen.getByTestId("account-class-denied")).toBeInTheDocument();
    expect(screen.getByTestId("account-class-denied-business-link")).toHaveAttribute(
      "href",
      "http://pos.exits.localhost:2031/sign-in",
    );
  });

  it("denies Platform session without a Business link", () => {
    renderPersonalProbe({ accountClass: "Platform", email: "admin@exits" });
    expect(screen.getByTestId("account-class-denied")).toBeInTheDocument();
    expect(screen.queryByTestId("account-class-denied-business-link")).not.toBeInTheDocument();
  });

  it("never infers AccountClass from email when server omits class", () => {
    renderPersonalProbe({ email: "paul@gmail.com" });
    expect(screen.getByTestId("account-class-denied")).toBeInTheDocument();
  });

  it("lets Personal sessions accept staff invitations and denies staff sessions", () => {
    const { unmount } = renderInvitationAccept({ accountClass: "Personal", email: "paul@gmail.com" });
    expect(screen.getByTestId("invite-ok")).toBeInTheDocument();
    unmount();

    renderInvitationAccept({
      accountClass: "Organization",
      email: "paul@ORG907757",
      organizationContextLocked: true,
    });
    expect(screen.getByTestId("account-class-denied")).toBeInTheDocument();
    expect(screen.queryByTestId("invite-ok")).not.toBeInTheDocument();
  });
});

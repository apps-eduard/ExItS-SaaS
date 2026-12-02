import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvitationsPage } from "@/features/personal/InvitationsPage";
import { PersonalPageChromeProvider } from "@/features/personal/personal-page-chrome";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

vi.mock("@/features/personal/people-queries", () => ({
  usePersonalConnectionRequestsQuery: () => ({
    data: [],
    isLoading: false,
    isFetching: false,
    error: null,
  }),
  usePersonalContactsQuery: () => ({
    data: [],
    isFetching: false,
  }),
  useAcceptConnectionMutation: () => ({
    isPending: false,
    variables: null,
    mutateAsync: vi.fn(),
  }),
  useDeclineConnectionMutation: () => ({
    isPending: false,
    variables: null,
    mutateAsync: vi.fn(),
  }),
  useRevokeConnectionMutation: () => ({
    isPending: false,
    variables: null,
    mutateAsync: vi.fn(),
  }),
}));

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <MemoryRouter initialEntries={["/personal/invitations"]}>
            <PersonalPageChromeProvider>
              <InvitationsPage />
            </PersonalPageChromeProvider>
          </MemoryRouter>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("InvitationsPage (connection requests)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses Solid Pill segments, Soft Primary empty, and Utang footer nav", async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByTestId("invitations-page")).toHaveAttribute(
      "data-migrated-route",
      "personal-connection-requests",
    );
    expect(screen.getByTestId("invitations-tabs")).toBeInTheDocument();
    expect(screen.getByTestId("invitations-tab-incoming")).toBeInTheDocument();
    expect(screen.getByTestId("invitations-tab-outgoing")).toBeInTheDocument();
    expect(screen.getByTestId("invitations-received-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("invitations-top")).not.toBeInTheDocument();

    const utang = screen.getByTestId("invitations-open-utang");
    expect(utang).toHaveAttribute("href", "/personal/utang/invitations");
    expect(utang.className).toContain("connection-requests__footer-link");

    await user.click(screen.getByTestId("invitations-tab-outgoing"));
    expect(await screen.findByTestId("invitations-sent-empty")).toBeInTheDocument();
  });
});

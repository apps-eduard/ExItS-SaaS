import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PersonalInvitationsPage } from "@/features/personal/social/PersonalSocialPages";
import { PersonalPageChromeProvider } from "@/features/personal/personal-page-chrome";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

vi.mock("@/api/platform/personal-social-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/platform/personal-social-client")>();
  return {
    ...actual,
    listPersonalUtangInvitations: vi.fn(async () => []),
    acceptPersonalUtangInvitationById: vi.fn(),
    declinePersonalUtangInvitationById: vi.fn(),
    resendPersonalUtangInvitation: vi.fn(),
    revokePersonalUtangInvitation: vi.fn(),
  };
});

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({ session: { userId: "user-1" } }),
}));

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <MemoryRouter initialEntries={["/personal/utang/invitations"]}>
            <PersonalPageChromeProvider>
              <PersonalInvitationsPage />
            </PersonalPageChromeProvider>
          </MemoryRouter>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("PersonalInvitationsPage (Utang invitations)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses Solid Pill Received/Sent segments and Soft Primary empties", async () => {
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByTestId("personal-invitations-page")).toHaveAttribute(
      "data-migrated-route",
      "personal-utang-invitations",
    );
    await waitFor(() => {
      expect(screen.getByTestId("utang-invitations-tabs")).toBeInTheDocument();
    });
    expect(screen.getByTestId("utang-invitations-tab-received")).toBeInTheDocument();
    expect(screen.getByTestId("utang-invitations-tab-sent")).toBeInTheDocument();
    expect(screen.getByTestId("utang-invitations-received-empty")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /^Received$/i })).not.toBeInTheDocument();

    await user.click(screen.getByTestId("utang-invitations-tab-sent"));
    expect(await screen.findByTestId("utang-invitations-sent-empty")).toBeInTheDocument();
  });
});

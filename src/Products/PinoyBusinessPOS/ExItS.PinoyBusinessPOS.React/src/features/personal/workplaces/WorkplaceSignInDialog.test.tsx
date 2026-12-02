import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import type { PersonalWorkplaceWire } from "@/api/platform/personal-workplaces-client";
import { WorkplaceSignInDialog } from "@/features/personal/workplaces/WorkplaceSignInDialog";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

vi.mock("@/connectivity/browser-online", () => ({
  useBrowserOnline: () => true,
}));

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({
    signIn: vi.fn(async () => ({ ok: true as const })),
  }),
}));

vi.mock("@/api/platform/personal-workplaces-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/platform/personal-workplaces-client")>();
  return {
    ...actual,
    requestWorkplacePasswordReset: vi.fn(async () => ({ ok: true })),
  };
});

const workplace: PersonalWorkplaceWire = {
  organizationId: "33333333-3333-4333-8333-333333333333",
  organizationDisplayName: "Mica Store",
  publicOrganizationId: "ORG012345",
  staffUserId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  staffLogin: "kizy@ORG012345",
  membershipId: "11111111-1111-4111-8111-111111111111",
  membershipRole: "OrganizationMember",
  membershipRoleDisplay: "Staff",
  membershipStatus: "Active",
  productRole: "Cashier",
  productRoleDisplay: "Cashier",
  branches: [
    {
      branchId: "44444444-4444-4444-8444-444444444444",
      name: "Kalibo Branch",
      code: "KALIBO",
      isPrimary: true,
    },
  ],
};

function renderDialog() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <MemoryRouter>
            <WorkplaceSignInDialog
              workplace={workplace}
              open
              onClose={vi.fn()}
              returnPath="/personal/workplaces"
            />
          </MemoryRouter>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("WorkplaceSignInDialog", () => {
  it("uses ExitsFormSheet with identity, shared inputs, and equal footer actions", async () => {
    const user = userEvent.setup();
    renderDialog();

    expect(screen.getByTestId("workplace-sign-in-dialog")).toBeInTheDocument();
    expect(screen.getByTestId("workplace-sign-in-dialog-header")).toHaveTextContent(
      "Workplace sign-in",
    );
    expect(screen.getByTestId("workplace-sign-in-hero")).toHaveTextContent("Mica Store");
    expect(screen.getByText(/Cashier · Kalibo Branch/)).toBeInTheDocument();
    expect(screen.getByTestId("workplace-sign-in-status")).toHaveTextContent("Active staff");
    expect(screen.getByTestId("workplace-sign-in-username")).toHaveValue("kizy@ORG012345");
    expect(screen.getByTestId("workplace-sign-in-username")).not.toHaveAttribute("readonly");

    const password = screen.getByTestId("workplace-sign-in-password");
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByTestId("workplace-sign-in-toggle-password"));
    expect(password).toHaveAttribute("type", "text");

    expect(screen.getByTestId("workplace-sign-in-forgot")).toHaveTextContent("Forgot password?");
    expect(screen.getByTestId("workplace-sign-in-cancel")).toBeInTheDocument();
    expect(screen.getByTestId("workplace-sign-in-submit")).toBeInTheDocument();
    expect(screen.queryByText(/org-ehg|exits-btn--glossy|ExitsOutline/i)).not.toBeInTheDocument();
  });
});

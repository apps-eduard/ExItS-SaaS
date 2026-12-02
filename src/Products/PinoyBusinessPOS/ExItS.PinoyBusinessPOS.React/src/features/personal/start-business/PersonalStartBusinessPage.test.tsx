import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import * as commercialPlans from "@/api/platform/commercial-plans-client";
import * as startBusinessClient from "@/api/platform/start-business-client";
import { PersonalStartBusinessPage } from "@/features/personal/start-business/PersonalStartBusinessPage";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

vi.mock("@/api/platform/commercial-plans-client", async (importOriginal) => {
  const actual = await importOriginal<typeof commercialPlans>();
  return {
    ...actual,
    listCommercialPlans: vi.fn(),
    findCommercialPlan: actual.findCommercialPlan,
  };
});

vi.mock("@/api/platform/start-business-client", async (importOriginal) => {
  const actual = await importOriginal<typeof startBusinessClient>();
  return {
    ...actual,
    listOnboardingBusinessTypes: vi.fn(),
    getPersonalProfile: vi.fn(),
    startBusiness: vi.fn(),
  };
});

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({
    refreshSession: vi.fn(async () => "authenticated"),
  }),
}));

vi.mock("@/workspace/WorkspaceProvider", () => ({
  useWorkspace: () => ({
    clearBoundWorkspace: vi.fn(),
    refreshWorkspaces: vi.fn(async () => undefined),
    bindDestination: vi.fn(async () => true),
  }),
}));

function renderAt(path: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <PreferencesProvider>
          <I18nProvider>
            <MemoryRouter initialEntries={[path]}>
              <Routes>
                <Route path="/personal/start-business" element={children} />
                <Route
                  path="/personal/explore-pos"
                  element={<div data-testid="explore-pos-target">explore</div>}
                />
              </Routes>
            </MemoryRouter>
          </I18nProvider>
        </PreferencesProvider>
      </QueryClientProvider>
    );
  }
  return render(<PersonalStartBusinessPage />, { wrapper: Wrapper });
}

describe("PersonalStartBusinessPage", () => {
  beforeEach(() => {
    vi.mocked(commercialPlans.listCommercialPlans).mockReset();
    vi.mocked(startBusinessClient.listOnboardingBusinessTypes).mockReset();
    vi.mocked(startBusinessClient.getPersonalProfile).mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("replace-redirects to Explore POS when planKey is missing", async () => {
    renderAt("/personal/start-business");

    expect(await screen.findByTestId("explore-pos-target")).toBeInTheDocument();
    expect(screen.queryByTestId("personal-start-business-no-plan")).not.toBeInTheDocument();
    expect(screen.queryByText("Choose a plan first")).not.toBeInTheDocument();
  });

  it("renders contextual registration with plan summary when planKey is valid", async () => {
    const plan = {
      id: "11111111-1111-4111-8111-111111111111",
      productCode: "pinoy-business-pos",
      code: "starter",
      displayName: "Starter",
      status: "Active",
      createdAtUtc: "2026-01-01T00:00:00Z",
      updatedAtUtc: "2026-01-01T00:00:00Z",
      productId: null,
      productDisplayName: null,
      planKey: "starter",
      description: null,
      maxBranches: 1,
      maxActiveStaff: 3,
      maxActivePosDevices: 1,
      maxActiveBusinessTypes: 1,
      customerCreditEnabled: false,
      advancedReportsEnabled: false,
      exportEnabled: false,
      trialAllowed: true,
      defaultTrialDays: 14,
      sortOrder: 1,
      monthlyPrice: 499,
      annualPrice: 4990,
      currencyCode: "PHP",
      maxAreas: 0,
      billingQuotes: [],
    } satisfies commercialPlans.CommercialPlanDto;
    vi.mocked(commercialPlans.listCommercialPlans).mockResolvedValue([plan]);
    vi.mocked(startBusinessClient.listOnboardingBusinessTypes).mockResolvedValue([
      {
        id: "22222222-2222-4222-8222-222222222222",
        code: "sari-sari",
        name: "Sari-sari",
        description: "Neighborhood store",
        sortOrder: 1,
        isActive: true,
      },
    ] as Awaited<ReturnType<typeof startBusinessClient.listOnboardingBusinessTypes>>);
    vi.mocked(startBusinessClient.getPersonalProfile).mockResolvedValue({
      email: "edcel@gmail.com",
      phone: "09171234567",
    } as Awaited<ReturnType<typeof startBusinessClient.getPersonalProfile>>);

    renderAt("/personal/start-business?planKey=starter&trial=1&billing=Monthly");

    expect(await screen.findByTestId("personal-start-business-page")).toBeInTheDocument();
    expect(screen.getByTestId("personal-start-business-page")).toHaveAttribute(
      "data-design",
      "premium-balanced",
    );
    expect(screen.getByTestId("personal-start-business-title")).toHaveTextContent(
      "Start a Business",
    );
    expect(screen.getByTestId("page-header-back-start-business")).toBeInTheDocument();
    expect(screen.getByTestId("page-header-info-toggle")).toBeInTheDocument();
    expect(screen.getByTestId("start-business-plan-summary")).toHaveTextContent("Starter");
    expect(screen.getByTestId("start-business-display-name")).toBeInTheDocument();
    expect(screen.getByTestId("start-business-submit")).toBeInTheDocument();
    expect(screen.getByTestId("start-business-type-sari-sari")).toBeInTheDocument();
  });

  it("keeps invalid-plan error screen with Explore recovery", async () => {
    vi.mocked(commercialPlans.listCommercialPlans).mockResolvedValue([]);
    vi.mocked(startBusinessClient.listOnboardingBusinessTypes).mockResolvedValue([]);
    vi.mocked(startBusinessClient.getPersonalProfile).mockResolvedValue({
      email: "edcel@gmail.com",
      phone: null,
    } as Awaited<ReturnType<typeof startBusinessClient.getPersonalProfile>>);

    renderAt("/personal/start-business?planKey=missing-plan&trial=1&billing=Monthly");

    expect(await screen.findByTestId("personal-start-business-plan-error")).toBeInTheDocument();
    expect(screen.getByText("Plan could not be loaded")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Explore/i })).toBeInTheDocument();
    });
  });
});

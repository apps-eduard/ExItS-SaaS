import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SignInPage } from "@/features/auth/SignInPage";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";
import { SessionProvider } from "@/session/SessionProvider";
import { ToastProvider } from "@/components/exits/ToastProvider";
import { probeExternalAuthProvider, registerPersonalAccount } from "@/api/platform/platform-auth-client";
import { persistRememberedUsername } from "@/features/auth/remember-me";

vi.mock("@/api/platform/platform-auth-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/platform/platform-auth-client")>();
  return {
    ...actual,
    probeExternalAuthProvider: vi.fn(async () => "disabled" as const),
    registerPersonalAccount: vi.fn(async () => ({ ok: true as const })),
  };
});

vi.mock("@/offline/offline-pin-login-offer", () => ({
  evaluateOfflinePinLoginOffer: vi.fn(async () => ({
    canOfferPinUnlock: true,
    grantExpired: false,
    noEnrollment: false,
  })),
}));

const signInMock = vi.fn<() => Promise<{ ok: true } | { ok: false; failure: Record<string, unknown> }>>(
  async () => ({ ok: true }),
);

vi.mock("@/session/SessionProvider", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/session/SessionProvider")>();
  return {
    ...actual,
    useSession: () => ({
      signIn: signInMock,
      status: "unauthenticated" as const,
      coldStartDenial: null,
    }),
  };
});

function renderSignInPage(initialEntry = "/sign-in") {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <ToastProvider>
            <SessionProvider>
              <MemoryRouter initialEntries={[initialEntry]}>
                <Routes>
                  <Route path="/sign-in" element={<SignInPage />} />
                  <Route path="/connect/:publicUserId" element={<div data-testid="connect-resumed" />} />
                  <Route path="/" element={<div data-testid="home-landed" />} />
                  <Route path="/personal" element={<div data-testid="personal-landed" />} />
                  <Route path="/orders/:orderId" element={<div data-testid="business-resumed" />} />
                </Routes>
              </MemoryRouter>
            </SessionProvider>
          </ToastProvider>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("SignInPage LOGIN-UX-01", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Object.defineProperty(window.navigator, "onLine", { configurable: true, value: true });
    signInMock.mockClear();
    vi.mocked(probeExternalAuthProvider).mockClear();
  });

  it("explains a failed Google return", () => {
    renderSignInPage("/sign-in?external=failed");
    expect(screen.getByTestId("auth-error")).toHaveTextContent(
      "Google sign-in did not finish. Try again.",
    );
  });

  it("prefills a generated staff login from ?login= without signing in", async () => {
    renderSignInPage(`/sign-in?login=${encodeURIComponent("paul@ORG000111")}`);
    expect(screen.getByLabelText("Email or staff login")).toHaveValue("paul@ORG000111");
    expect(screen.getByLabelText("Password")).toHaveValue("");
    await waitFor(() => expect(screen.getByText(/^Staff login detected\./)).toBeInTheDocument());
    expect(signInMock).not.toHaveBeenCalled();
  });

  it("ignores a ?login= value that is not a generated staff login", () => {
    persistRememberedUsername("owner@example.com", true);
    renderSignInPage(`/sign-in?login=${encodeURIComponent("victim@example.com")}`);
    expect(screen.getByLabelText("Email or staff login")).toHaveValue("owner@example.com");
    expect(signInMock).not.toHaveBeenCalled();
  });

  it("defaults to Sign In tab with active indicator", () => {
    renderSignInPage();
    expect(screen.getByTestId("auth-tab-sign-in")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("auth-tab-sign-up")).toHaveAttribute("aria-selected", "false");
  });

  it("switches to Sign Up tab", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    await user.click(screen.getByTestId("auth-tab-sign-up"));
    expect(screen.getByTestId("auth-tab-sign-up")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "Create Personal account" })).toBeInTheDocument();
  });

  it("toggles password visibility without clearing value", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    const password = screen.getByLabelText("Password");
    await user.type(password, "secret123");
    await user.click(screen.getByRole("button", { name: "Toggle visibility" }));
    expect(password).toHaveAttribute("type", "text");
    expect(password).toHaveValue("secret123");
  });

  it("holds Google and Facebook login UI while keeping offline PIN alternative", () => {
    renderSignInPage();
    expect(screen.queryByRole("button", { name: "Continue with Facebook" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Continue with Google" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("auth-facebook-button")).not.toBeInTheDocument();
    expect(screen.queryByTestId("auth-google-button")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Use Offline PIN" })).toBeInTheDocument();
  });

  it("probes Google when online and shows Continue with Google only when available", async () => {
    vi.mocked(probeExternalAuthProvider).mockResolvedValueOnce("available");
    renderSignInPage();
    await waitFor(() => {
      expect(probeExternalAuthProvider).toHaveBeenCalledWith("google");
    });
    const googleButton = await screen.findByTestId("auth-google-button");
    expect(googleButton).toHaveAccessibleName("Continue with Google");
    expect(googleButton.querySelector("[data-testid='auth-google-mark']")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Continue with Facebook" })).not.toBeInTheDocument();
  });

  it("does not offer Google while offline", async () => {
    Object.defineProperty(window.navigator, "onLine", { configurable: true, value: false });
    renderSignInPage();
    expect(screen.queryByTestId("auth-google-button")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(probeExternalAuthProvider).not.toHaveBeenCalled();
    });
    expect(screen.getByRole("button", { name: "Use Offline PIN" })).toBeInTheDocument();
  });

  it("submits username and password sign-in", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByTestId("sign-in-submit"));
    await waitFor(() => {
      expect(signInMock).toHaveBeenCalledWith("owner@example.com", "secret123");
    });
  });

  it("shows inline credential error without diagnostics for invalid login", async () => {
    signInMock.mockResolvedValueOnce({
      ok: false,
      failure: {
        failureStage: "platform.auth.login",
        httpMethod: "POST",
        path: "/api/v1/platform/auth/login",
        status: 404,
        errorCode: "application.user.not_found",
        detail: "No account found for that email or username.",
      },
    });
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "missing@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByTestId("sign-in-submit"));
    await waitFor(() => {
      expect(screen.getByTestId("auth-error")).toBeInTheDocument();
    });
    expect(screen.getByText(/couldn't find an account/i)).toBeInTheDocument();
    expect(screen.queryByTestId("error-state")).not.toBeInTheDocument();
    expect(screen.queryByTestId("copy-error-details")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toHaveValue("");
  });

  it("shows inline password error without diagnostics for wrong password", async () => {
    signInMock.mockResolvedValueOnce({
      ok: false,
      failure: {
        failureStage: "platform.auth.login",
        httpMethod: "POST",
        path: "/api/v1/platform/auth/login",
        status: 401,
        errorCode: "application.credential.password_invalid",
        detail: "Incorrect password.",
      },
    });
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByTestId("sign-in-submit"));
    await waitFor(() => {
      expect(screen.getByTestId("auth-error")).toBeInTheDocument();
    });
    expect(screen.getByText(/password isn't correct/i)).toBeInTheDocument();
    expect(screen.queryByTestId("error-state")).not.toBeInTheDocument();
  });

  it("shows sign-in ErrorState with diagnostics for upstream failures", async () => {
    signInMock.mockResolvedValueOnce({
      ok: false,
      failure: {
        failureStage: "platform.auth.login",
        httpMethod: "POST",
        path: "/api/v1/platform/auth/login",
        status: 502,
        errorCode: "application.upstream_error",
        detail: "Platform API gateway timeout.",
        traceId: "trace-sign-in-502",
        requestCorrelationId: "corr-sign-in-502",
      },
    });
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "kizy@gmail.com");
    await user.type(screen.getByLabelText("Password"), "1");
    await user.click(screen.getByTestId("sign-in-submit"));
    await waitFor(() => {
      expect(screen.getByTestId("error-state")).toBeInTheDocument();
    });
    expect(screen.getByText("Sign in failed.")).toBeInTheDocument();
    expect(screen.getByText("Platform API gateway timeout.")).toBeInTheDocument();
    expect(screen.getByTestId("copy-error-details")).toBeInTheDocument();
    expect(screen.queryByText(/couldn't find an account/i)).not.toBeInTheDocument();
  });

  it("shows sign-in ErrorState with diagnostics for network failures", async () => {
    signInMock.mockResolvedValueOnce({
      ok: false,
      failure: {
        failureStage: "platform.auth.login",
        httpMethod: "POST",
        path: "/api/v1/platform/auth/login",
        detail: "Failed to fetch",
      },
    });
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByTestId("sign-in-submit"));
    await waitFor(() => {
      expect(screen.getByTestId("error-state")).toBeInTheDocument();
    });
    expect(screen.getByTestId("copy-error-details")).toBeInTheDocument();
    expect(screen.queryByTestId("auth-error")).not.toBeInTheDocument();
  });

  it("routes to offline PIN unlock from the alternate sign-in action", async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <PreferencesProvider>
          <I18nProvider>
            <ToastProvider>
              <SessionProvider>
                <MemoryRouter initialEntries={["/sign-in"]}>
                  <Routes>
                    <Route path="/sign-in" element={<SignInPage />} />
                    <Route path="/offline-pin" element={<div data-testid="offline-pin-page" />} />
                  </Routes>
                </MemoryRouter>
              </SessionProvider>
            </ToastProvider>
          </I18nProvider>
        </PreferencesProvider>
      </QueryClientProvider>,
    );
    await user.click(screen.getByTestId("auth-pin-button"));
    expect(screen.getByTestId("offline-pin-page")).toBeInTheDocument();
  });

  it("toggles username help from the info icon", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    expect(screen.queryByTestId("sign-in-username-hint")).not.toBeInTheDocument();
    await user.click(screen.getByTestId("sign-in-username-hint-toggle"));
    expect(screen.getByTestId("sign-in-username-hint")).toBeInTheDocument();
    await user.click(screen.getByTestId("sign-in-username-hint-toggle"));
    // It closes in place, so it leaves the page a moment later.
    await waitFor(() => {
      expect(screen.queryByTestId("sign-in-username-hint")).not.toBeInTheDocument();
    });
  });

  it("shows staff login hint for org-scoped aliases", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "cashier@ORG123456");
    expect(screen.getByTestId("staff-login-hint")).toBeInTheDocument();
  });

  it("does not persist plaintext password in localStorage", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByRole("checkbox", { name: "Remember Me" }));
    await user.click(screen.getByTestId("sign-in-submit"));
    expect(JSON.stringify(window.localStorage)).not.toContain("secret123");
  });

  it("keeps offline PIN action enabled when PIN unlock is offered", () => {
    renderSignInPage();
    expect(screen.getByTestId("auth-pin-button")).toBeEnabled();
  });

  it("blocks password submit while offline", async () => {
    Object.defineProperty(window.navigator, "onLine", { configurable: true, value: false });
    renderSignInPage();
    fireEvent(window, new Event("offline"));
    expect(screen.getByTestId("sign-in-offline-banner")).toBeInTheDocument();
    expect(screen.getByTestId("sign-in-submit")).toBeDisabled();
  });

  it("does not render dev test user selector in production builds", () => {
    vi.stubEnv("MODE", "production");
    renderSignInPage("/sign-in?devtools=1");
    expect(screen.queryByText(/Development Test User/i)).not.toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it("shows the development tools only when asked for", () => {
    const page = renderSignInPage();
    expect(screen.queryByText(/Development Test User/i)).not.toBeInTheDocument();
    expect(screen.queryByTestId("auth-experience-aside")).not.toBeInTheDocument();
    page.unmount();
    renderSignInPage("/sign-in?devtools=1");
    expect(screen.getByTestId("auth-experience-aside")).toBeInTheDocument();
  });

  it("resumes a Business continue path after password sign-in", async () => {
    const user = userEvent.setup();
    renderSignInPage(`/sign-in?continue=${encodeURIComponent("/orders/ord-1")}`);
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByTestId("sign-in-submit"));
    expect(await screen.findByTestId("business-resumed")).toBeInTheDocument();
  });

  it("never resumes a Consumer connect route; Pinoy One owns it", async () => {
    const user = userEvent.setup();
    renderSignInPage(`/sign-in?continue=${encodeURIComponent("/connect/EX-4827-1936")}`);
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByTestId("sign-in-submit"));
    expect(await screen.findByTestId("home-landed")).toBeInTheDocument();
    expect(screen.queryByTestId("connect-resumed")).not.toBeInTheDocument();
  });

  it("does not follow an unsafe continue path", async () => {
    const user = userEvent.setup();
    renderSignInPage(`/sign-in?continue=${encodeURIComponent("https://evil.example/connect/EX-4827-1936")}`);
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByTestId("sign-in-submit"));
    expect(await screen.findByTestId("home-landed")).toBeInTheDocument();
    expect(screen.queryByTestId("connect-resumed")).not.toBeInTheDocument();
    expect(screen.queryByTestId("personal-landed")).not.toBeInTheDocument();
  });

  it("names the product and the company, and keeps the parts of the page", () => {
    renderSignInPage();
    expect(screen.getByText("Excellence IT Solutions")).toBeInTheDocument();
    expect(screen.getByText("Pinoy Business POS")).toBeInTheDocument();
    expect(screen.getByTestId("auth-experience-hero")).toBeInTheDocument();
    expect(screen.getByTestId("auth-experience-sheet")).toBeInTheDocument();
    expect(screen.getByText("Built for Filipino businesses.")).toBeInTheDocument();
    expect(screen.getByText("Sell anywhere. Manage everything.")).toBeInTheDocument();
    expect(screen.getByTestId("auth-experience-main")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Pinoy Business POS");
  });

  it("marks required fields, says what is missing under the field, and does not send", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    const username = screen.getByLabelText("Email or staff login");
    expect(username).toBeRequired();
    expect(screen.getByLabelText("Password")).toBeRequired();
    await user.click(screen.getByTestId("sign-in-submit"));
    expect(signInMock).not.toHaveBeenCalled();
    expect(username).toBeInvalid();
    expect(username).toHaveAccessibleDescription("This field is required.");
    expect(username).toHaveFocus();
    await user.type(username, "owner@example.com");
    expect(username).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
  });

  it("checks the email of a new account before sending", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    vi.mocked(registerPersonalAccount).mockClear();
    await user.click(screen.getByTestId("auth-tab-sign-up"));
    await user.type(screen.getByLabelText("Display name"), "Ana");
    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Create Personal account" }));
    expect(registerPersonalAccount).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("sends once while the server is answering, and keeps what was typed", async () => {
    const user = userEvent.setup();
    let answer: (value: { ok: true }) => void = () => {};
    signInMock.mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    renderSignInPage();
    await user.type(screen.getByLabelText("Email or staff login"), "owner@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123{Enter}{Enter}");
    const submit = screen.getByTestId("sign-in-submit");
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute("aria-busy", "true");
    expect(screen.getByLabelText("Password")).toHaveValue("secret123");
    expect(signInMock).toHaveBeenCalledTimes(1);
    answer({ ok: true });
    expect(await screen.findByTestId("home-landed")).toBeInTheDocument();
  });

  it("follows the chosen appearance", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    await user.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    await user.click(screen.getByRole("radio", { name: "System" }));
    expect(document.documentElement.dataset.theme).toBe("system");
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    renderSignInPage();
    screen.getByTestId("auth-tab-sign-in").focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByTestId("auth-tab-sign-up")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("auth-tab-sign-up")).toHaveFocus();
  });
});

import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "@/i18n/I18nProvider";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { ToastProvider } from "@/components/exits/ToastProvider";
import { PersonalPageChromeProvider } from "@/features/personal/personal-page-chrome";
import { PersonalMyQrPage } from "@/features/personal/social/PersonalMyQrPage";

vi.mock("@/api/platform/public-identity-client", () => ({
  getMyPublicIdentity: vi.fn(async () => ({
    publicUserId: "EX-4827-1936",
    qrPayload: "exits://qr/v1/personal/EX-4827-1936",
    displayName: "Ada Owner",
    status: "Active",
  })),
}));

vi.mock("@/features/qr/QrCodeImage", () => ({
  QrCodeImage: ({
    payload,
    className,
    maxPx,
  }: {
    payload: string;
    className?: string;
    maxPx?: number;
  }) => (
    <img
      data-testid="personal-my-qr-image"
      alt="qr"
      data-payload={payload}
      data-max={maxPx}
      className={className}
    />
  ),
}));

vi.mock("@/features/qr/download-qr-png", () => ({
  downloadQrPng: vi.fn(async () => undefined),
  buildQrPngFile: vi.fn(async () => new File(["qr"], "ExItS-EX-4827-1936.png", { type: "image/png" })),
}));

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={["/personal/my-qr"]}>
              <PersonalPageChromeProvider>
                <PersonalMyQrPage />
              </PersonalPageChromeProvider>
            </MemoryRouter>
          </ToastProvider>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("PersonalMyQrPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads public identity with Premium card, focused chrome hooks, and no secrets", async () => {
    renderPage();
    expect(await screen.findByTestId("personal-public-id")).toHaveTextContent("EX-4827-1936");
    expect(screen.getByTestId("personal-qr-display-name")).toHaveTextContent("Ada Owner");
    expect(screen.getByTestId("personal-qr-subtitle")).toHaveTextContent("ExItS Personal");
    expect(screen.getByTestId("personal-my-qr-card")).toHaveAttribute("data-shell", "premium");
    expect(screen.getByTestId("personal-my-qr-page")).toHaveAttribute(
      "data-design",
      "premium-balanced",
    );
    expect(screen.getByTestId("personal-my-qr-avatar")).toBeInTheDocument();
    expect(screen.getByTestId("personal-my-qr-privacy")).toBeInTheDocument();
    const img = screen.getByTestId("personal-my-qr-image");
    expect(img).toHaveAttribute(
      "data-payload",
      "https://my.exitsapps.com/connect/EX-4827-1936",
    );
    expect(img).toHaveAttribute("data-max", "210");
    expect(img.className).toContain("personal-my-qr-card__qr-image");
    const payload = img.getAttribute("data-payload") ?? "";
    expect(payload).not.toMatch(/@|token|session/i);
    expect(screen.getByTestId("personal-my-qr-page").textContent).not.toMatch(/@/);
    await waitFor(() => expect(screen.getByTestId("personal-qr-copy")).toBeVisible());
    expect(screen.getByTestId("personal-qr-download")).toHaveTextContent("Save QR");
    expect(screen.getByTestId("personal-qr-actions").className).toContain("personal-my-qr-actions");
    expect(screen.getByTestId("personal-my-qr-page")).toHaveAttribute(
      "data-migrated-route",
      "personal-my-qr",
    );
  });

  it("copies the public ID and shares link plus QR picture", async () => {
    const writeText = vi.fn(async () => undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const share = vi.fn(async () => undefined);
    Object.assign(navigator, {
      share,
      canShare: vi.fn(() => true),
    });
    renderPage();
    await screen.findByTestId("personal-qr-copy");
    screen.getByTestId("personal-qr-copy").click();
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("EX-4827-1936"));

    screen.getByTestId("personal-qr-share-link").click();
    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({
        title: "Connect with me on ExItS",
        text: "Connect with me on ExItS",
        url: "https://my.exitsapps.com/connect/EX-4827-1936",
      }),
    );

    share.mockClear();
    screen.getByTestId("personal-qr-share-picture").click();
    await waitFor(() =>
      expect(share).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Connect with me on ExItS",
          text: "Connect with me on ExItS",
          files: [expect.any(File)],
        }),
      ),
    );
  });
});

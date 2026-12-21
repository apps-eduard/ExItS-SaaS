import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppProviders } from "@/app/providers";
import { UtangAccountHeroMeta } from "@/features/personal/utang/UtangListMeta";

function wrap(ui: ReactNode) {
  return render(<AppProviders>{ui}</AppProviders>);
}

describe("UtangAccountHeroMeta", () => {
  it("shows Transaction · date when transactionDate is set", () => {
    wrap(
      <UtangAccountHeroMeta
        transactionDate="2026-10-17"
        createdAtUtc="2026-08-01T00:00:00Z"
        dueDateUtc={null}
      />,
    );
    expect(screen.getByTestId("utang-detail-hero-meta")).toHaveTextContent(
      "Transaction · 17 Oct 2026",
    );
    expect(screen.queryByTestId("utang-detail-due")).not.toBeInTheDocument();
  });

  it("falls back to Created when no transaction date", () => {
    wrap(
      <UtangAccountHeroMeta
        transactionDate={null}
        createdAtUtc="2026-10-17T12:00:00Z"
        dueDateUtc={null}
      />,
    );
    expect(screen.getByTestId("utang-detail-hero-meta")).toHaveTextContent(
      "Created 17 Oct 2026",
    );
  });

  it("combines record date and overdue due on one row", () => {
    wrap(
      <UtangAccountHeroMeta
        createdAtUtc="2026-10-17T00:00:00Z"
        dueDateUtc="2025-10-21T00:00:00Z"
      />,
    );
    const meta = screen.getByTestId("utang-detail-hero-meta");
    expect(meta).toHaveTextContent("Created 17 Oct 2026");
    expect(screen.getByTestId("utang-detail-due")).toHaveClass(
      "utang-account-details__hero-meta-due--overdue",
    );
  });

  it("renders nothing when no dates", () => {
    wrap(<UtangAccountHeroMeta />);
    expect(screen.queryByTestId("utang-detail-hero-meta")).not.toBeInTheDocument();
  });
});
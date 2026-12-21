import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UtangAccountCard } from "@/features/personal/utang/UtangAccountCard";
import type { UtangAccountRow } from "@/features/personal/utang/utang-workspace";
import { MemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import "@/features/personal/utang/personal-utang-hub.css";

function baseRow(overrides: Partial<UtangAccountRow> = {}): UtangAccountRow {
  return {
    relationshipId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    perspective: "lent",
    displayName: "Ana dela Cruz",
    currentBalance: 1_234_567.89,
    dueDateUtc: null,
    transactionDate: "2026-11-19",
    createdAtUtc: "2026-08-20T00:00:00Z",
    listRecordDate: "2026-11-19",
    listRecordDateKind: "transaction",
    updatedAtUtc: "2026-11-20T00:00:00Z",
    isSharedLedger: false,
    isLedgerOwner: true,
    status: "Active",
    dueKind: "none",
    ...overrides,
  };
}

describe("UtangAccountCard", () => {
  it("renders transaction date and keeps amount on shared MoneyDisplay", () => {
    render(
      <AppProviders>
        <MemoryRouter>
          <UtangAccountCard row={baseRow()} />
        </MemoryRouter>
      </AppProviders>,
    );

    const amount = screen.getByTestId("utang-account-balance-bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    expect(amount).toHaveAttribute("data-slot", "money-display");
    expect(amount).toHaveAttribute("data-variant", "list");
    expect(amount.textContent).toMatch(/1,234,567\.89/);

    const recorded = screen.getByTestId("utang-account-recorded-bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    expect(recorded).toHaveAttribute("data-date-kind", "transaction");
    expect(recorded.textContent).toContain("19 Nov 2026");
  });

  it("labels created fallback when transaction date is absent", () => {
    render(
      <AppProviders>
        <MemoryRouter>
          <UtangAccountCard
            row={baseRow({
              transactionDate: null,
              listRecordDate: "2026-08-20T00:00:00Z",
              listRecordDateKind: "created",
            })}
          />
        </MemoryRouter>
      </AppProviders>,
    );

    const recorded = screen.getByTestId("utang-account-recorded-bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    expect(recorded).toHaveAttribute("data-date-kind", "created");
    expect(recorded.textContent).toMatch(/^Created /);
  });
});
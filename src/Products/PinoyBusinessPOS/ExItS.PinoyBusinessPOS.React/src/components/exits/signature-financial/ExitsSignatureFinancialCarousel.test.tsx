import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ExitsSignatureFinancialCarousel,
  SIGNATURE_FIN_FIXTURE_LARGE,
  SIGNATURE_FIN_FIXTURE_REFERENCE,
  SIGNATURE_FIN_FIXTURE_ZERO,
} from "@/components/exits/signature-financial";

describe("ExitsSignatureFinancialCarousel", () => {
  it("renders three Signature Gradient cards with live amounts", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
        owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
        store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
        testId="sig"
      />,
    );

    expect(screen.getByTestId("sig")).toHaveAttribute("data-side", "lent");
    expect(screen.getByTestId("sig-lent-total")).toHaveTextContent("7,768,000");
    expect(screen.getByTestId("sig-lent-my")).toHaveTextContent("7,765,000");
    expect(screen.getByTestId("sig-owe-total")).toHaveTextContent("75,000");
    expect(screen.getByTestId("sig-store-total")).toHaveTextContent("8,450");
    expect(screen.getByTestId("sig-store-utilization")).toHaveTextContent("33.8%");
    expect(screen.getByTestId("sig-lent").querySelector("svg.exits-sig-fin__contours")).toBeTruthy();
    expect(screen.getByTestId("sig-store")).toHaveClass("exits-sig-fin__card--store");
    const pager = screen.getByTestId("sig-pager");
    expect(pager.querySelectorAll(".exits-sig-fin__pager-line")).toHaveLength(2);
    expect(pager.querySelectorAll(".exits-sig-fin__dot-btn")).toHaveLength(3);
    expect(screen.queryByTestId("sig-privacy")).toBeNull();
  });

  it("uses compact SM Solid Pill segmented control (not Checkout MD 40px)", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
        owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
        store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
        testId="sig"
      />,
    );

    const track = screen.getByRole("radiogroup");
    expect(track).toHaveAttribute("data-size", "sm");
    expect(track).toHaveAttribute("data-shape", "pill");
    expect(track).toHaveAttribute("data-appearance", "solid");
  });

  it("switches side via segmented control and pagination including Store", async () => {
    const user = userEvent.setup();
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
        owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
        store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
        testId="sig"
      />,
    );

    await user.click(screen.getByRole("radio", { name: "Store" }));
    expect(screen.getByTestId("sig")).toHaveAttribute("data-side", "store");

    await user.click(screen.getByTestId("sig-dot-owe"));
    expect(screen.getByTestId("sig")).toHaveAttribute("data-side", "owe");

    await user.click(screen.getByTestId("sig-dot-lent"));
    expect(screen.getByTestId("sig")).toHaveAttribute("data-side", "lent");
  });

  it("respects controlled amountsHidden without a heading eye toggle", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_REFERENCE.lent}
        owe={SIGNATURE_FIN_FIXTURE_REFERENCE.owe}
        store={SIGNATURE_FIN_FIXTURE_REFERENCE.store}
        amountsHidden
        testId="sig"
      />,
    );

    expect(screen.getByTestId("sig")).toHaveAttribute("data-amounts-hidden", "true");
    expect(screen.getByTestId("sig-lent-total")).toHaveTextContent("••••••••");
  });

  it("shows empty panels for zero lent/owe and no-credit store", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
        owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
        store={SIGNATURE_FIN_FIXTURE_ZERO.store}
        testId="sig"
      />,
    );
    expect(screen.getByTestId("sig-lent-empty")).toBeTruthy();
    expect(screen.getByTestId("sig-owe-empty")).toBeTruthy();
    expect(screen.getByTestId("sig-store-no-credit")).toBeTruthy();
    expect(screen.getByTestId("sig-lent-total")).toHaveTextContent("0.00");
  });

  it("handles large fixtures without inventing amounts", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_LARGE.lent}
        owe={SIGNATURE_FIN_FIXTURE_LARGE.owe}
        store={SIGNATURE_FIN_FIXTURE_LARGE.store}
        testId="sig"
      />,
    );
    expect(screen.getByTestId("sig-lent-total")).toHaveTextContent("999,999,999.99");
  });

  it("shows loading skeletons", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={SIGNATURE_FIN_FIXTURE_ZERO.lent}
        owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
        store={SIGNATURE_FIN_FIXTURE_ZERO.store}
        loading
        testId="sig"
      />,
    );
    expect(screen.getByTestId("sig-lent-total")).toHaveClass("exits-sig-fin__skeleton");
  });

  it("keeps breakdown when only one lent category is zero", () => {
    render(
      <ExitsSignatureFinancialCarousel
        lent={{ total: 3_000, myRecords: 0, sharedWithMe: 3_000 }}
        owe={SIGNATURE_FIN_FIXTURE_ZERO.owe}
        store={SIGNATURE_FIN_FIXTURE_ZERO.store}
        testId="sig"
      />,
    );
    expect(screen.queryByTestId("sig-lent-empty")).toBeNull();
    expect(screen.getByTestId("sig-lent-my")).toHaveTextContent("0.00");
    expect(screen.getByTestId("sig-lent-shared")).toHaveTextContent("3,000");
  });
});

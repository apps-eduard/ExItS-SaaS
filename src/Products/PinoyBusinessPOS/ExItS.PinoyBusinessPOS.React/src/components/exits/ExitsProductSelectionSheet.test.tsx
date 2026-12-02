import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ExitsProductSelectionSheet } from "@/components/exits/ExitsProductSelectionSheet";

const product = {
  name: "Fresh Tilapia",
  unitPrice: 180,
  unitSuffix: "kg",
  availabilityLabel: "5 kg available",
  unitOfMeasure: "kg",
  sellingMode: "ByWeight",
};

describe("ExitsProductSelectionSheet", () => {
  it("renders product summary, calc total, and confirms valid weight", () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <ExitsProductSelectionSheet
        open
        onOpenChange={onOpenChange}
        kind="weight"
        product={product}
        initialValue={1}
        max={5}
        title="Add weight"
        cancelLabel="Cancel"
        confirmLabel="Add to cart"
        priceRowLabel="Price"
        quantityRowLabel="Weight"
        totalRowLabel="Total"
        priceUnitLabel="/ kg"
        onConfirm={onConfirm}
        testId="sel"
      />,
    );

    expect(screen.getByText("Fresh Tilapia")).toBeInTheDocument();
    expect(screen.getByText("5 kg available")).toBeInTheDocument();
    expect(screen.getByTestId("sel-calc")).toBeInTheDocument();
    expect(screen.getByTestId("sel-confirm")).not.toBeDisabled();
    fireEvent.click(screen.getByTestId("sel-confirm"));
    expect(onConfirm).toHaveBeenCalledWith(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("disables confirm when empty", () => {
    render(
      <ExitsProductSelectionSheet
        open
        onOpenChange={() => undefined}
        kind="quantity"
        product={{
          name: "Soy Sauce",
          unitPrice: 65,
          unitSuffix: "bottle",
          sellingMode: "PerItem",
          unitOfMeasure: "Piece",
        }}
        initialValue={null}
        title="Add quantity"
        confirmLabel="Add to cart"
        priceRowLabel="Price"
        quantityRowLabel="Quantity"
        totalRowLabel="Total"
        onConfirm={() => undefined}
        testId="sel"
      />,
    );

    expect(screen.getByTestId("sel-confirm")).toBeDisabled();
  });
});

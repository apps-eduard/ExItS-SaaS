import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ExitsPillStepper } from "@/components/exits/ExitsPillStepper";

describe("ExitsPillStepper", () => {
  it("renders Full Soft Neutral track and fires ±", () => {
    const onDecrement = vi.fn();
    const onIncrement = vi.fn();
    render(
      <ExitsPillStepper
        size="full"
        value={1.2}
        decreaseLabel="Decrease"
        increaseLabel="Increase"
        onDecrement={onDecrement}
        onIncrement={onIncrement}
        testId="pill"
      />,
    );
    expect(screen.getByTestId("pill")).toHaveAttribute("data-size", "full");
    expect(screen.getByTestId("pill")).toHaveAttribute("data-shape", "pill");
    fireEvent.click(screen.getByTestId("pill-increment"));
    fireEvent.click(screen.getByTestId("pill-decrement"));
    expect(onIncrement).toHaveBeenCalledTimes(1);
    expect(onDecrement).toHaveBeenCalledTimes(1);
  });

  it("supports Compact size and value click", () => {
    const onValueClick = vi.fn();
    render(
      <ExitsPillStepper
        size="compact"
        value="3"
        decreaseLabel="Decrease"
        increaseLabel="Increase"
        onDecrement={() => undefined}
        onIncrement={() => undefined}
        onValueClick={onValueClick}
        valueClickLabel="Edit"
        testId="pill"
      />,
    );
    expect(screen.getByTestId("pill")).toHaveAttribute("data-size", "compact");
    fireEvent.click(screen.getByTestId("pill-value-btn"));
    expect(onValueClick).toHaveBeenCalledTimes(1);
  });
});

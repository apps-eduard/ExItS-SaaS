import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  acceptQuantityWeightEnterRaw,
  ExitsQuantityWeightInput,
} from "@/components/exits/ExitsQuantityWeightInput";

describe("acceptQuantityWeightEnterRaw", () => {
  it("allows empty, intermediate decimals, and valid weight precision", () => {
    expect(acceptQuantityWeightEnterRaw("", 2)).toBe("");
    expect(acceptQuantityWeightEnterRaw(".", 2)).toBe(".");
    expect(acceptQuantityWeightEnterRaw("1.", 2)).toBe("1.");
    expect(acceptQuantityWeightEnterRaw("1.25", 2)).toBe("1.25");
  });

  it("rejects letters, signs, sci-notation, excess decimals, and qty fractions", () => {
    expect(acceptQuantityWeightEnterRaw("1a", 2)).toBeNull();
    expect(acceptQuantityWeightEnterRaw("-1", 2)).toBeNull();
    expect(acceptQuantityWeightEnterRaw("1e2", 2)).toBeNull();
    expect(acceptQuantityWeightEnterRaw("1.234", 2)).toBeNull();
    expect(acceptQuantityWeightEnterRaw("1.5", 0)).toBeNull();
  });
});

describe("ExitsQuantityWeightInput", () => {
  it("defaults to Enter mode and reports typed values", () => {
    const onValueChange = vi.fn();
    render(
      <ExitsQuantityWeightInput
        value={null}
        onValueChange={onValueChange}
        unitSuffix="pcs"
        precision={0}
        testId="qw"
      />,
    );

    expect(screen.getByTestId("qw")).toHaveAttribute("data-mode", "enter");
    const input = screen.getByTestId("qw-enter");
    fireEvent.change(input, { target: { value: "3" } });
    expect(onValueChange).toHaveBeenCalledWith(3, "3");
  });

  it("rejects invalid typing and keeps prior raw", () => {
    const onValueChange = vi.fn();
    render(
      <ExitsQuantityWeightInput
        value={1.2}
        onValueChange={onValueChange}
        unitSuffix="kg"
        precision={2}
        testId="qw"
      />,
    );
    const input = screen.getByTestId("qw-enter");
    expect(input).toHaveValue("1.2");
    fireEvent.change(input, { target: { value: "1.2a" } });
    expect(input).toHaveValue("1.2");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("allows intermediate decimal draft without committing a value", () => {
    const onValueChange = vi.fn();
    render(
      <ExitsQuantityWeightInput
        value={null}
        onValueChange={onValueChange}
        unitSuffix="kg"
        precision={2}
        testId="qw"
      />,
    );
    fireEvent.change(screen.getByTestId("qw-enter"), { target: { value: "1." } });
    expect(screen.getByTestId("qw-enter")).toHaveValue("1.");
    expect(onValueChange).toHaveBeenCalledWith(null, "1.");
  });

  it("does not round valid weight precision when committing", () => {
    const onValueChange = vi.fn();
    render(
      <ExitsQuantityWeightInput
        value={null}
        onValueChange={onValueChange}
        unitSuffix="kg"
        precision={2}
        testId="qw"
      />,
    );
    fireEvent.change(screen.getByTestId("qw-enter"), { target: { value: "1.25" } });
    expect(onValueChange).toHaveBeenCalledWith(1.25, "1.25");
  });

  it("preserves value when switching Enter → Stepper and steps by 0.1 kg", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <ExitsQuantityWeightInput
        value={1.2}
        onValueChange={onValueChange}
        unitSuffix="kg"
        precision={2}
        mode="enter"
        testId="qw"
      />,
    );

    expect(screen.getByTestId("qw-enter")).toHaveValue("1.2");

    rerender(
      <ExitsQuantityWeightInput
        value={1.2}
        onValueChange={onValueChange}
        unitSuffix="kg"
        precision={2}
        mode="stepper"
        testId="qw"
      />,
    );

    expect(screen.getByTestId("qw")).toHaveAttribute("data-mode", "stepper");
    expect(screen.getByTestId("qw-value")).toHaveTextContent("1.2");
    fireEvent.click(screen.getByTestId("qw-increment"));
    expect(onValueChange).toHaveBeenCalledWith(1.3, "1.3");
  });

  it("disables minus at empty and clamps to max", () => {
    const onValueChange = vi.fn();
    render(
      <ExitsQuantityWeightInput
        value={null}
        onValueChange={onValueChange}
        unitSuffix="pcs"
        precision={0}
        mode="stepper"
        max={2}
        testId="qw"
      />,
    );

    expect(screen.getByTestId("qw-decrement")).toBeDisabled();
    fireEvent.click(screen.getByTestId("qw-increment"));
    expect(onValueChange).toHaveBeenCalledWith(1, "1");
  });
});

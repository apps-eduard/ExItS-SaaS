import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExitsEmbeddedSearchInput } from "@/components/exits/ExitsEmbeddedSearchInput";

describe("ExitsEmbeddedSearchInput", () => {
  it("renders 36px minimal search without Signature Accent Edge", () => {
    render(
      <ExitsEmbeddedSearchInput
        placeholder="Search…"
        aria-label="Filter"
        data-testid="menu-search"
      />,
    );
    const root = screen.getByTestId("menu-search");
    expect(root).toHaveAttribute("data-slot", "exits-embedded-search");
    const input = screen.getByTestId("menu-search-input");
    expect(input).toHaveAttribute("data-focus-motion", "none");
    expect(input).toHaveAttribute("data-size", "sm");
  });

  it("filters via onChange and clears search text only", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onClear = vi.fn();
    render(
      <ExitsEmbeddedSearchInput
        value="ab"
        onChange={onChange}
        onClear={onClear}
        data-testid="menu-search"
      />,
    );
    const input = screen.getByTestId("menu-search-input");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("inputMode", "search");
    expect(input).toHaveAttribute("role", "searchbox");
    await user.type(input, "c");
    expect(onChange).toHaveBeenCalled();
    expect(screen.getAllByRole("button", { name: "Clear search" })).toHaveLength(
      1,
    );
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onChange).toHaveBeenCalledWith("");
    expect(onClear).toHaveBeenCalled();
  });

  it("hides clear when search is empty", () => {
    render(
      <ExitsEmbeddedSearchInput value="" data-testid="menu-search" />,
    );
    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();
  });
});

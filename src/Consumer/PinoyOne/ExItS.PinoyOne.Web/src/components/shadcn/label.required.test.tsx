import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  ExitsRequiredMark,
  LABEL_REQUIRED_GAP_PX,
  LABEL_REQUIRED_MARK_SIZE_PX,
  Label,
} from "@/components/shadcn/label";

describe("Label required mark (LOCKED)", () => {
  it("locks gap 3px, mark 12px, semantic red, baseline inline", () => {
    expect(LABEL_REQUIRED_GAP_PX).toBe(3);
    expect(LABEL_REQUIRED_MARK_SIZE_PX).toBe(12);

    render(
      <Label required htmlFor="field">
        Display name
      </Label>,
    );
    const label = screen.getByText("Display name").closest("[data-slot=label]");
    expect(label).toHaveAttribute("data-required", "true");
    expect(label).toHaveClass("items-baseline");
    expect(label).toHaveClass("gap-[3px]");

    const mark = label?.querySelector('[data-slot="required-mark"]');
    expect(mark).toBeTruthy();
    expect(mark).toHaveTextContent("*");
    expect(mark).toHaveClass("text-[12px]");
    expect(mark).toHaveClass("text-destructive");
    expect(mark).toHaveAttribute("aria-hidden");
  });

  it("omits the mark when required is false", () => {
    render(<Label htmlFor="field">Display name</Label>);
    expect(
      document.querySelector('[data-slot="required-mark"]'),
    ).toBeNull();
  });

  it("exports ExitsRequiredMark for custom layouts", () => {
    render(
      <span>
        Name
        <ExitsRequiredMark data-testid="mark" />
      </span>,
    );
    expect(screen.getByTestId("mark")).toHaveTextContent("*");
    expect(screen.getByTestId("mark")).toHaveClass("text-destructive");
  });
});

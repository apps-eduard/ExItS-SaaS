import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "@/components/shadcn/switch";

vi.stubGlobal(
  "matchMedia",
  vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
);

function Harness({ size = "default" as "sm" | "default" }) {
  const [checked, setChecked] = useState(false);
  return (
    <Switch
      checked={checked}
      onCheckedChange={setChecked}
      size={size}
      data-testid="geometry-switch"
    />
  );
}

describe("Switch geometry", () => {
  it("locks default track width and travels to the end when checked", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const root = screen.getByTestId("geometry-switch");
    expect(root).toHaveAttribute("data-size", "default");
    expect(root.className).toMatch(/w-11/);
    expect(root.className).toMatch(/max-w-11/);
    expect(root.className).toMatch(/min-w-11/);

    await user.click(root);
    expect(root).toHaveAttribute("data-state", "checked");
    const thumb = root.querySelector('[data-slot="switch-thumb"]');
    expect(thumb?.className).toMatch(/translate-x-5/);
  });

  it("locks sm track width and uses matching thumb travel", async () => {
    const user = userEvent.setup();
    render(<Harness size="sm" />);
    const root = screen.getByTestId("geometry-switch");
    expect(root).toHaveAttribute("data-size", "sm");
    expect(root.className).toMatch(/w-9/);
    expect(root.className).toMatch(/max-w-9/);

    await user.click(root);
    const thumb = root.querySelector('[data-slot="switch-thumb"]');
    expect(thumb?.className).toMatch(/translate-x-4/);
  });
});

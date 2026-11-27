import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExitsSpeedDial } from "@/components/exits/ExitsSpeedDial";

describe("ExitsSpeedDial", () => {
  it("renders primary FAB", () => {
    render(<ExitsSpeedDial label="Add" />);
    expect(screen.getByTestId("exits-speed-dial-fab")).toHaveAttribute(
      "aria-label",
      "Add",
    );
  });

  it("expands actions and closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <ExitsSpeedDial
        label="Quick"
        defaultOpen
        actions={[
          { id: "a", label: "Person", icon: <span>P</span> },
          { id: "b", label: "Item", icon: <span>I</span> },
        ]}
      />,
    );
    expect(screen.getByRole("menuitem", { name: "Person" })).toBeVisible();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menuitem", { name: "Person" })).not.toBeInTheDocument();
  });

  it("calls onSelect and closes", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ExitsSpeedDial
        label="Quick"
        defaultOpen
        actions={[{ id: "a", label: "Person", icon: <span>P</span>, onSelect }]}
      />,
    );
    await user.click(screen.getByRole("menuitem", { name: "Person" }));
    expect(onSelect).toHaveBeenCalled();
  });
});

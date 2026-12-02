import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/shadcn/accordion";
import { Progress } from "@/components/shadcn/progress";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import { Textarea } from "@/components/shadcn/textarea";
import { ExitsCombobox } from "@/components/exits/ExitsCombobox";
import { ExitsConfirmDialog } from "@/components/exits/ExitsConfirmDialog";
import { ExitsChartFrame } from "@/components/exits/charts/ExitsChartFrame";
import { ExitsKpiCard } from "@/components/exits/ExitsKpiCard";
import { ExitsMultiSelectField } from "@/components/exits/ExitsMultiSelectField";
import { ExitsSearchInput } from "@/components/exits/ExitsSearchInput";
import { ExitsSegmentedControl } from "@/components/exits/ExitsSegmentedControl";

describe("ExItS 2030 new primitives", () => {
  it("renders Textarea with size variants", () => {
    render(<Textarea aria-label="Notes" size="lg" defaultValue="hello" />);
    expect(screen.getByLabelText("Notes")).toHaveValue("hello");
  });

  it("renders RadioGroup options", async () => {
    const user = userEvent.setup();
    render(
      <RadioGroup defaultValue="a" aria-label="Choice">
        <RadioGroupItem value="a" aria-label="A" />
        <RadioGroupItem value="b" aria-label="B" />
      </RadioGroup>,
    );
    await user.click(screen.getByLabelText("B"));
    expect(screen.getByLabelText("B")).toHaveAttribute("data-state", "checked");
  });

  it("clamps Progress value", () => {
    const { container } = render(<Progress value={150} />);
    const indicator = container.querySelector('[data-slot="progress-indicator"]');
    expect(indicator).toHaveStyle({ transform: "translateX(-0%)" });
  });

  it("expands Accordion content", async () => {
    const user = userEvent.setup();
    render(
      <Accordion type="single" collapsible>
        <AccordionItem value="one">
          <AccordionTrigger>Details</AccordionTrigger>
          <AccordionContent>Body copy</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByText("Body copy")).toBeVisible();
  });

  it("switches ExitsSegmentedControl", async () => {
    const user = userEvent.setup();
    let value = "a";
    const { rerender } = render(
      <ExitsSegmentedControl
        label="Mode"
        value={value as "a" | "b"}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
        onChange={(next) => {
          value = next;
        }}
      />,
    );
    await user.click(screen.getByRole("radio", { name: "B" }));
    rerender(
      <ExitsSegmentedControl
        label="Mode"
        value={value as "a" | "b"}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
        onChange={(next) => {
          value = next;
        }}
      />,
    );
    expect(screen.getByRole("radio", { name: "B" })).toHaveAttribute("aria-checked", "true");
  });

  it("clears ExitsSearchInput when clearable", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<ExitsSearchInput aria-label="Search" defaultValue="paul" onClear={onClear} />);
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onClear).toHaveBeenCalled();
  });

  it("renders ExitsKpiCard amount", () => {
    render(<ExitsKpiCard title="I lent" amount={1000} />);
    expect(screen.getByTestId("exits-kpi-card")).toBeInTheDocument();
    expect(screen.getByText("I lent")).toBeInTheDocument();
  });

  it("opens ExitsConfirmDialog", () => {
    const onConfirm = vi.fn();
    render(
      <ExitsConfirmDialog
        open
        onOpenChange={() => {}}
        title="Delete?"
        description="Cannot undo."
        onConfirm={onConfirm}
      />,
    );
    expect(screen.getByTestId("exits-confirm-dialog")).toBeInTheDocument();
    expect(screen.getByText("Delete?")).toBeInTheDocument();
    const footer = document.querySelector(".exits-confirm-dialog__footer");
    expect(footer).toBeTruthy();
    expect(footer?.className).toContain("exits-confirm-dialog__footer");
    const buttons = footer?.querySelectorAll("[data-slot='alert-dialog-cancel'], [data-slot='alert-dialog-action']");
    expect(buttons?.length).toBe(2);
    expect(buttons?.[0]?.getAttribute("data-slot")).toBe("alert-dialog-cancel");
    expect(buttons?.[1]?.getAttribute("data-slot")).toBe("alert-dialog-action");
  });

  it("renders ExitsMultiSelectField trigger", () => {
    render(
      <ExitsMultiSelectField
        aria-label="Tags"
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );
    expect(screen.getByTestId("exits-multi-select")).toBeInTheDocument();
  });

  it("renders ExitsCombobox trigger", () => {
    render(
      <ExitsCombobox
        aria-label="Person"
        options={[{ value: "ana", label: "Ana" }]}
      />,
    );
    expect(screen.getByTestId("exits-combobox")).toBeInTheDocument();
  });

  it("renders ExitsChartFrame empty state", () => {
    render(
      <ExitsChartFrame ariaLabel="Trend" summary="Empty trend" empty>
        <div>chart</div>
      </ExitsChartFrame>,
    );
    expect(screen.getByTestId("exits-chart-frame")).toHaveAttribute("data-empty", "true");
  });
});

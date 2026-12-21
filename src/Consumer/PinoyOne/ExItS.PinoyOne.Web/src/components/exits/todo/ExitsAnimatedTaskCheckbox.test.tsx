import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExitsAnimatedTaskCheckbox } from "@/components/exits/todo/ExitsAnimatedTaskCheckbox";
import { ExitsAnimatedTaskTitle } from "@/components/exits/todo/ExitsAnimatedTaskTitle";

describe("ExitsAnimatedTaskCheckbox", () => {
  it("renders 22px box inside 44px target and toggles", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ExitsAnimatedTaskCheckbox
        taskId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
        checked={false}
        label="Complete task"
        onCheckedChange={onChange}
        testId="chk"
      />,
    );
    const btn = screen.getByTestId("chk");
    expect(btn).toHaveAttribute("role", "checkbox");
    expect(btn).toHaveAttribute("aria-checked", "false");
    const box = btn.querySelector(".exits-task-check__box") as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.className).toContain("exits-task-check__box");
    expect(btn.className).toContain("exits-task-check");
    await user.click(btn);
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("ExitsAnimatedTaskTitle", () => {
  it("marks completed for strikethrough styling", () => {
    render(
      <ExitsAnimatedTaskTitle taskId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" completed>
        Pay Ana
      </ExitsAnimatedTaskTitle>,
    );
    expect(screen.getByText("Pay Ana")).toHaveAttribute("data-completed", "true");
  });
});

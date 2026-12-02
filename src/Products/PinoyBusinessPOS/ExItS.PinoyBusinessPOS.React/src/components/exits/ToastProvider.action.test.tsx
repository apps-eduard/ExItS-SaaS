import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { ToastNavigateBridge } from "@/components/exits/ToastNavigateBridge";
import {
  ToastProvider,
  toastHasProtectedUndo,
  useToast,
} from "@/components/exits/ToastProvider";
import { setToastNavigate } from "@/components/exits/toast-navigation";

function ToastActionProbe() {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      data-testid="show-action-toast"
      onClick={() =>
        showToast({
          title: "No warehouse",
          description: "Configure branches",
          tone: "error",
          action: { label: "Open branches", href: "/org/branches" },
        })
      }
    >
      Show
    </button>
  );
}

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function ToastUndoProbe() {
  const { showToast } = useToast();
  return (
    <button
      type="button"
      data-testid="show-undo-toast"
      onClick={() =>
        showToast({
          title: "Task completed",
          tone: "success",
          durationMs: 5000,
          action: {
            label: "Undo",
            onClick: () => {
              showToast({ title: "Undone", tone: "info" });
            },
          },
        })
      }
    >
      Show undo
    </button>
  );
}

describe("ToastProvider action links", () => {
  it("renders toast action without Router context (no Link crash)", async () => {
    const user = userEvent.setup();
    setToastNavigate(null);

    render(
      <ToastProvider>
        <ToastActionProbe />
      </ToastProvider>,
    );

    await user.click(screen.getByTestId("show-action-toast"));

    const action = await screen.findByTestId("exits-toast-action");
    expect(action).toHaveAttribute("href", "/org/branches");
    expect(action.tagName).toBe("A");
    expect(screen.getByTestId("exits-toast")).toHaveTextContent("No warehouse");
    expect(screen.getByTestId("exits-toast-close")).toBeInTheDocument();
  });

  it("dismisses toast when close is clicked", async () => {
    const user = userEvent.setup();
    setToastNavigate(null);

    render(
      <ToastProvider>
        <ToastActionProbe />
      </ToastProvider>,
    );

    await user.click(screen.getByTestId("show-action-toast"));
    expect(await screen.findByTestId("exits-toast")).toBeInTheDocument();
    await user.click(screen.getByTestId("exits-toast-close"));
    await waitFor(() => {
      expect(screen.queryByTestId("exits-toast")).not.toBeInTheDocument();
    });
  });

  it("SPA-navigates toast action when ToastNavigateBridge is mounted", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/role/manager"]}>
        <ToastProvider>
          <ToastNavigateBridge />
          <Routes>
            <Route
              path="*"
              element={
                <>
                  <LocationProbe />
                  <ToastActionProbe />
                </>
              }
            />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId("location")).toHaveTextContent("/role/manager");
    await user.click(screen.getByTestId("show-action-toast"));
    await user.click(await screen.findByTestId("exits-toast-action"));
    expect(screen.getByTestId("location")).toHaveTextContent("/org/branches");
  });

  it("runs Undo onClick and dismisses the toast", async () => {
    const user = userEvent.setup();
    setToastNavigate(null);

    render(
      <ToastProvider>
        <ToastUndoProbe />
      </ToastProvider>,
    );

    await user.click(screen.getByTestId("show-undo-toast"));
    const action = await screen.findByTestId("exits-toast-action");
    expect(action.tagName).toBe("BUTTON");
    expect(action).toHaveTextContent("Undo");
    const toast = screen.getByTestId("exits-toast");
    expect(toast).toHaveAttribute("data-undo-protected", "true");
    expect(toast).toHaveAttribute("data-progress", "gradient-fuse");
    expect(screen.queryByTestId("exits-toast-close")).not.toBeInTheDocument();
    await user.click(action);
    expect(await screen.findByText("Undone")).toBeInTheDocument();
  });

  it("fires Undo only once when clicked rapidly", async () => {
    const user = userEvent.setup();
    setToastNavigate(null);
    const undo = vi.fn();

    function DoubleUndoProbe() {
      const { showToast } = useToast();
      return (
        <button
          type="button"
          data-testid="show-double-undo"
          onClick={() =>
            showToast({
              title: "Deleted",
              tone: "success",
              durationMs: 5000,
              action: { label: "Undo", onClick: undo },
            })
          }
        >
          Show
        </button>
      );
    }

    render(
      <ToastProvider>
        <DoubleUndoProbe />
      </ToastProvider>,
    );

    await user.click(screen.getByTestId("show-double-undo"));
    const action = await screen.findByTestId("exits-toast-action");
    await user.click(action);
    await user.click(action);
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it("detects protected Undo from callback actions only", () => {
    expect(toastHasProtectedUndo({ label: "Undo", onClick: () => undefined })).toBe(
      true,
    );
    expect(toastHasProtectedUndo({ label: "Open", href: "/x" })).toBe(false);
    expect(toastHasProtectedUndo(undefined)).toBe(false);
  });
});

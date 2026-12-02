import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/app/providers";
import { EditLocalContactDialog } from "@/features/personal/EditLocalContactDialog";

const mutate = vi.fn();

vi.mock("@/features/personal/people-queries", () => ({
  useUpdatePersonalContactMutation: () => ({
    isPending: false,
    mutate,
  }),
}));

function renderSheet(open = true) {
  const onOpenChange = vi.fn();
  render(
    <AppProviders>
      <EditLocalContactDialog
        open={open}
        contact={{ id: "c1", displayName: "Walk-in Ana", phone: "0917", email: "a@example.com" }}
        onOpenChange={onOpenChange}
      />
    </AppProviders>,
  );
  return { onOpenChange };
}

describe("EditLocalContactDialog", () => {
  beforeEach(() => {
    mutate.mockClear();
  });

  it("renders form sheet with fields and blocks empty name", async () => {
    const user = userEvent.setup();
    renderSheet();
    const sheet = await screen.findByTestId("utang-edit-contact-dialog");
    expect(within(sheet).getByTestId("utang-edit-contact-dialog-header")).toHaveTextContent(
      "Edit contact",
    );
    const name = within(sheet).getByTestId("utang-edit-contact-name");
    expect(name).toHaveValue("Walk-in Ana");
    await user.clear(name);
    await user.click(within(sheet).getByTestId("utang-edit-contact-save"));
    expect(mutate).not.toHaveBeenCalled();
    expect(await within(sheet).findByTestId("utang-edit-contact-error")).toHaveTextContent(
      /name is required/i,
    );
  });

  it("submits trimmed values", async () => {
    const user = userEvent.setup();
    const { onOpenChange } = renderSheet();
    await user.click(screen.getByTestId("utang-edit-contact-save"));
    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        contactId: "c1",
        body: {
          displayName: "Walk-in Ana",
          phone: "0917",
          email: "a@example.com",
        },
      }),
      expect.any(Object),
    );
    const onSuccess = mutate.mock.calls[0]?.[1]?.onSuccess;
    onSuccess?.();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("cancel closes when not saving", async () => {
    const user = userEvent.setup();
    const { onOpenChange } = renderSheet();
    await user.click(screen.getByTestId("utang-edit-contact-cancel"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
import { describe, expect, it } from "vitest";
import {
  BUTTON_ACTION_PRESETS,
  buttonPropsFromActionPreset,
  resolveButtonActionPreset,
} from "@/lib/design-system/exits-button-action-presets";
import { BUTTON_MOTION_DEFAULT } from "@/components/shadcn/button-motion";

describe("exits-button-action-presets (LOCKED)", () => {
  it("registers required action intents", () => {
    const ids = BUTTON_ACTION_PRESETS.map((p) => p.id);
    for (const id of [
      "add",
      "save",
      "continue",
      "edit",
      "cancel",
      "filter",
      "back",
      "view-all",
      "approve",
      "suspend",
      "delete",
      "confirm-deletion",
      "premium",
      "emphasized",
    ]) {
      expect(ids).toContain(id);
    }
  });

  it("resolves aliases to the same preset", () => {
    expect(resolveButtonActionPreset("create")?.id).toBe("add");
    expect(resolveButtonActionPreset("Submit")?.id).toBe("save");
    expect(resolveButtonActionPreset("next")?.id).toBe("continue");
    expect(resolveButtonActionPreset("close")?.id).toBe("cancel");
    expect(resolveButtonActionPreset("settle")?.id).toBe("mark-paid");
  });

  it("locks appearance × tone × icon for key presets", () => {
    expect(resolveButtonActionPreset("add")).toMatchObject({
      appearance: "solid",
      tone: "primary",
      icon: "Plus",
      iconPlacement: "leading",
    });
    expect(resolveButtonActionPreset("save")).toMatchObject({
      appearance: "solid",
      tone: "primary",
      icon: null,
      iconPlacement: "none",
    });
    expect(resolveButtonActionPreset("continue")).toMatchObject({
      icon: "ArrowRight",
      iconPlacement: "trailing",
    });
    expect(resolveButtonActionPreset("edit")).toMatchObject({
      appearance: "soft",
      tone: "primary",
      icon: "Pencil",
    });
    expect(resolveButtonActionPreset("cancel")).toMatchObject({
      appearance: "outline",
      tone: "neutral",
      motion: "none",
    });
    expect(resolveButtonActionPreset("delete")).toMatchObject({
      appearance: "soft",
      tone: "danger",
      icon: "Trash2",
    });
    expect(resolveButtonActionPreset("confirm-deletion")).toMatchObject({
      appearance: "solid",
      tone: "danger",
      icon: null,
    });
    expect(resolveButtonActionPreset("premium")).toMatchObject({
      appearance: "gradient",
      tone: "primary",
    });
    expect(resolveButtonActionPreset("emphasized")).toMatchObject({
      appearance: "raised",
      tone: "primary",
    });
  });

  it("maps to Button props; Cancel opts out of Press", () => {
    const save = buttonPropsFromActionPreset("save");
    expect(save?.variant).toBe("solid");
    expect(save?.tone).toBe("primary");
    expect(save?.motion).toBeUndefined();
    expect(BUTTON_MOTION_DEFAULT).toBe("press");

    const cancel = buttonPropsFromActionPreset("cancel");
    expect(cancel?.motion).toBe("none");
  });
});

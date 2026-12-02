import { describe, expect, it } from "vitest";
import {
  mapControlSizeToButtonSize,
  resolveButtonAppearance,
  resolveButtonElevation,
  resolveButtonTone,
} from "@/components/shadcn/button-foundation";

describe("button-foundation resolvers", () => {
  it("maps legacy variants to appearance + tone", () => {
    expect(resolveButtonAppearance("default")).toBe("solid");
    expect(resolveButtonAppearance("destructive")).toBe("solid");
    expect(resolveButtonTone("destructive", undefined)).toBe("danger");
    expect(resolveButtonAppearance("secondary")).toBe("soft");
    expect(resolveButtonAppearance("raised")).toBe("raised");
    expect(resolveButtonAppearance("soft-outline")).toBe("soft-outline");
  });

  it("honors explicit tone over legacy", () => {
    expect(resolveButtonTone("default", "success")).toBe("success");
  });

  it("locks elevation none; Raised keeps Auto; explicit overrides win", () => {
    expect(resolveButtonElevation("auto", "solid")).toBe("none");
    expect(resolveButtonElevation("auto", "raised")).toBe("auto");
    expect(resolveButtonElevation("none", "raised")).toBe("none");
    expect(resolveButtonElevation("high", "solid")).toBe("high");
  });

  it("maps control size to foundation ladder", () => {
    expect(mapControlSizeToButtonSize("sm")).toBe("sm");
    expect(mapControlSizeToButtonSize("default")).toBe("md");
    expect(mapControlSizeToButtonSize("lg")).toBe("lg");
  });
});

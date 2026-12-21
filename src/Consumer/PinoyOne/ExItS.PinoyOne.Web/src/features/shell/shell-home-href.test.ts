import { describe, expect, it } from "vitest";
import { isPersonalHomePath, PERSONAL_HOME_HREF } from "@/features/shell/shell-home-href";

describe("shell home href", () => {
  it("uses canonical /personal/home for Personal", () => {
    expect(PERSONAL_HOME_HREF).toBe("/personal/home");
  });

  it("recognises only the Personal Home screen", () => {
    expect(isPersonalHomePath("/personal/home")).toBe(true);
    expect(isPersonalHomePath("/personal")).toBe(true);
    expect(isPersonalHomePath("/personal/utang")).toBe(false);
  });
});

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("EditLocalContactDialog guard", () => {
  it("uses shared ExitsFormSheet and form fields", () => {
    const dialog = readFileSync(
      resolve(import.meta.dirname, "EditLocalContactDialog.tsx"),
      "utf8",
    );
    expect(dialog).toContain("ExitsFormSheet");
    expect(dialog).toContain("EditLocalContactFormFields");
    expect(dialog).toContain("useEditLocalContactForm");
    expect(dialog).not.toContain("ExitsModal");
    expect(dialog).not.toContain("ribbon");
  });
});
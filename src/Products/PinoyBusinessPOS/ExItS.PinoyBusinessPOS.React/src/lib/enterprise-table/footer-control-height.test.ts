import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../..");

function read(rel: string): string {
  return readFileSync(resolve(root, rel), "utf8");
}

describe("enterprise footer control height lock", () => {
  it("defines --exs-footer-control-height density ladder (32/36/40)", () => {
    const ds = read("styles/exits-2030-design-system.css");
    expect(ds).toMatch(/--exs-footer-control-height:\s*2\.25rem/);

    const studio = read("features/shadcn-standards/design-studio/design-studio.css");
    expect(studio).toMatch(
      /\[data-density="compact"\][\s\S]*?--exs-footer-control-height:\s*2rem/,
    );
    expect(studio).toMatch(
      /\[data-density="comfortable"\][\s\S]*?--exs-footer-control-height:\s*2\.25rem/,
    );
    expect(studio).toMatch(
      /\[data-density="spacious"\][\s\S]*?--exs-footer-control-height:\s*2\.5rem/,
    );
  });

  it("applies the shared token to footer Select and pagination buttons", () => {
    const css = read("components/exits/enterprise-table/enterprise-data-table.css");
    expect(css).toContain('exits-ent-table__footer [data-slot="select-trigger"]');
    expect(css).toContain('exits-ent-table__footer [data-slot="button"]');
    expect(css).toMatch(
      /height:\s*var\(--exs-footer-control-height,\s*2\.25rem\)/,
    );
    expect(css).toContain("border-radius: var(--exs-radius-field)");
    expect(css).toContain("border-radius: var(--exs-radius-button)");
    expect(css).toMatch(
      /\.exits-ent-table__footer\s*\{[^}]*flex-shrink:\s*0/s,
    );
    expect(css).toMatch(
      /\.exits-ent-table__footer\s*\{[^}]*position:\s*relative/s,
    );
    expect(css).not.toMatch(
      /\.exits-ent-table__footer\s*\{[^}]*position:\s*fixed/s,
    );
  });
});

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

/**
 * Regression: main Design Studio Tables sample must stay on the shared
 * EnterpriseDataTable + Footer V3 — not a hand-rolled Studio table.
 */
describe("Design Studio Tables live preview", () => {
  const tables = read("features/shadcn-standards/design-studio/StudioTablesSection.tsx");
  const enterprise = read(
    "features/shadcn-standards/design-studio/StudioEnterpriseTableSection.tsx",
  );
  const dataTable = read("components/exits/enterprise-table/EnterpriseDataTable.tsx");
  const footer = read("components/exits/enterprise-table/EnterpriseTableFooter.tsx");

  it("mounts EnterpriseDataTable with stable test id", () => {
    expect(tables).toContain("EnterpriseDataTable");
    expect(tables).toContain('testId="studio-main-enterprise-table"');
    expect(tables).toContain("data-shared-table=\"enterprise-data-table\"");
    expect(tables).toContain("exportConfig");
    // No double card chrome that collapsed mobile width
    expect(tables).not.toContain('className="studio-shadcn-table"');
    expect(tables).toContain("toolbarFilters");
    expect(tables).toContain("toolbarDemoControls");
  });

  it("wires shared export/print through exportConfig (not a Studio imitation)", () => {
    expect(tables).toContain("createEnterpriseDemoExportColumns");
    expect(tables).toContain("exportConfig={exportConfig}");
    const dataTable = read("components/exits/enterprise-table/EnterpriseDataTable.tsx");
    expect(dataTable).toContain("EnterpriseTableOutputActions");
    expect(dataTable).toContain("exits-ent-table__grid");
  });

  it("uses shared hook + fixture generator (not a local row array)", () => {
    expect(tables).toContain("useEnterpriseTable");
    expect(tables).toContain("generateEnterpriseFixtureRows");
    expect(tables).toContain("createEnterpriseDemoColumns");
    expect(tables).not.toContain("const STUDIO_TABLE_FIXTURE");
  });

  it("does not ship a separate Studio footer/pagination implementation", () => {
    expect(tables).not.toContain("studio-shadcn-table__pagination");
    expect(tables).not.toContain("studio-shadcn-table__page-nav");
    expect(tables).not.toContain("ExitsResponsiveDataView");
    expect(dataTable).toContain("EnterpriseTableFooter");
    expect(footer).toContain("EnterpriseTablePagination");
    expect(footer).toContain("Showing");
  });

  it("advanced Enterprise section reuses the same EnterpriseDataTable export", () => {
    expect(enterprise).toContain("EnterpriseDataTable");
    expect(enterprise).toContain("useEnterpriseTable");
    expect(enterprise).not.toContain("studio-shadcn-table__pagination");
  });

  it("footer CSS uses container queries and nowrap wide pagination", () => {
    const css = read("components/exits/enterprise-table/enterprise-data-table.css");
    expect(css).toContain("container-type: inline-size");
    expect(css).toContain("container-name: exits-ent-table");
    expect(css).toContain("@container exits-ent-table");
    expect(css).toContain("exits-ent-table__page-nav-wide");
    expect(css).toContain("exits-ent-table__page-nav-compact");
    expect(css).toMatch(/page-nav-wide[\s\S]*flex-wrap:\s*nowrap/);
  });
});

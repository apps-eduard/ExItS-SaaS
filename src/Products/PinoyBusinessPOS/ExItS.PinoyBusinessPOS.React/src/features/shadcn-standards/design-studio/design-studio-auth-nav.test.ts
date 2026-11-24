import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { STUDIO_NAV } from "@/features/shadcn-standards/design-studio/studio-nav";

const srcDir = resolve(__dirname, "../../..");
const read = (path: string) => readFileSync(resolve(srcDir, path), "utf8");

describe("Design Studio authenticated navigation", () => {
  it("exposes Tables, Enterprise Table, and Charts in studio nav", () => {
    const ids = STUDIO_NAV.map((item) => item.id);
    expect(ids).toContain("tables");
    expect(ids).toContain("enterprise-table");
    expect(ids).toContain("charts");
  });

  it("wires Design Studio topbar to real session (no mock identity)", () => {
    const topbar = read("features/shadcn-standards/design-studio/DesignStudioTopbar.tsx");
    expect(topbar).toContain("useSession");
    expect(topbar).toContain("signOut");
    expect(topbar).toContain("PERSONAL_HOME_HREF");
    expect(topbar).toContain("House");
    expect(topbar).toContain("PanelsTopLeft");
    expect(topbar).toContain("LogOut");
    expect(topbar).not.toContain("Studio User");
    expect(topbar).not.toContain("Mock studio identity");
    expect(topbar).toContain("Sign In");
  });

  it("adds a DEV-only Design Studio shortcut on authenticated shells", () => {
    const button = read("components/exits/ShellDesignStudioButton.tsx");
    expect(button).toContain("import.meta.env.DEV");
    expect(button).toContain('"/ui-standards/shadcn"');
    expect(button).toContain("PanelsTopLeft");
    expect(button).toContain("ExitsTooltip");

    const personal = read("features/personal/PersonalShell.tsx");
    expect(personal).toContain("ShellDesignStudioButton");

    const appTop = read("components/exits/AppTopBar.tsx");
    expect(appTop).toContain("ShellDesignStudioButton");
  });

  it("keeps table and chart demos in Design Studio feature folder", () => {
    const tables = read("features/shadcn-standards/design-studio/StudioTablesSection.tsx");
    expect(tables).toContain("EnterpriseDataTable");
    expect(tables).toContain("useEnterpriseTable");
    expect(tables).toContain("generateEnterpriseFixtureRows");
    expect(tables).toContain('testId="studio-main-enterprise-table"');
    expect(tables).not.toContain("ExitsResponsiveDataView");
    expect(tables).not.toContain("STUDIO_TABLE_FIXTURE");
    expect(tables).not.toContain("studio-shadcn-table__pagination");
    expect(tables).not.toContain('data-shell="soft-glass"');
    expect(tables).not.toContain("SearchField");
    expect(tables).not.toContain("StatusChip");
    expect(
      read("features/shadcn-standards/design-studio/StudioChartsSection.tsx"),
    ).toContain("recharts");
    expect(
      read("features/shadcn-standards/design-studio/StudioChartsSection.tsx"),
    ).toContain("readDashboardChartTheme");
  });

  it("main Tables section must mount shared EnterpriseDataTable (no legacy footer)", () => {
    const tables = read("features/shadcn-standards/design-studio/StudioTablesSection.tsx");
    const dataTable = read("components/exits/enterprise-table/EnterpriseDataTable.tsx");
    expect(tables).toMatch(/from ["']@\/components\/exits\/enterprise-table["']/);
    expect(tables).toContain("EnterpriseDataTable");
    expect(dataTable).toContain("EnterpriseTableFooter");
    // Footer is owned by EnterpriseDataTable — Studio must not reimplement pagination chrome
    expect(tables).not.toContain("ChevronLeft");
    expect(tables).not.toContain("ChevronRight");
    expect(tables).not.toContain("Rows per page");
    expect(tables).not.toMatch(/from ["']@\/components\/shadcn\/table["']/);
  });

  it("keeps Enterprise Table foundation separate from production ExitsTable", () => {
    const enterprise = read(
      "features/shadcn-standards/design-studio/StudioEnterpriseTableSection.tsx",
    );
    expect(enterprise).toContain("useEnterpriseTable");
    expect(enterprise).toContain("createEnterpriseLargeServerFixtureAdapter");
    expect(enterprise).not.toMatch(/from ["']@\/components\/exits\/ExitsTable/);
    expect(enterprise).toContain("Production ExitsTable migration deferred");
    expect(enterprise).toContain("DEV");
    expect(enterprise).toContain("MoneyDisplay");
    expect(enterprise).toContain("EnterpriseTable");
  });
});

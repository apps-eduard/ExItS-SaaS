import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  RESPONSIVE_DATA_TABLE_MIN_LG,
  RESPONSIVE_DATA_TABLE_MIN_MD,
} from "@/components/exits/responsive-data-view";
import {
  RESPONSIVE_RECORDS_DEFAULT_STRATEGY,
  RESPONSIVE_RECORDS_EXCEPTIONS,
  RESPONSIVE_RECORDS_GLOBAL_DEFAULT_COMMAND,
  RESPONSIVE_RECORDS_MOBILE_LIST_APPEARANCE,
  RESPONSIVE_RECORDS_SHARED_COMPONENTS,
  RESPONSIVE_RECORDS_TABLE_MIN_LG,
  RESPONSIVE_RECORDS_TABLE_MIN_MD,
} from "@/features/ui-standards/responsive-records-global-default";

/** …/ui-standards → features → src → React → PinoyBusinessPOS → Products → src → repo root */
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../../../..");
const read = (rel: string) => readFileSync(resolve(repoRoot, rel), "utf8");

describe("Responsive Records global default", () => {
  it("locks Auto strategy with Clean List mobile and shared breakpoints", () => {
    expect(RESPONSIVE_RECORDS_GLOBAL_DEFAULT_COMMAND).toBe(
      "ext responsive-records auto global-default",
    );
    expect(RESPONSIVE_RECORDS_DEFAULT_STRATEGY).toBe("auto");
    expect(RESPONSIVE_RECORDS_MOBILE_LIST_APPEARANCE).toBe("clean");
    expect(RESPONSIVE_RECORDS_TABLE_MIN_LG).toBe(RESPONSIVE_DATA_TABLE_MIN_LG);
    expect(RESPONSIVE_RECORDS_TABLE_MIN_MD).toBe(RESPONSIVE_DATA_TABLE_MIN_MD);
    expect(RESPONSIVE_RECORDS_TABLE_MIN_LG).toBe(1024);
    expect(RESPONSIVE_RECORDS_TABLE_MIN_MD).toBe(768);
  });

  it("reuses shared list/table owners and names non-tabular exceptions", () => {
    expect(RESPONSIVE_RECORDS_SHARED_COMPONENTS.cleanList).toBe("ExitsCleanList");
    expect(RESPONSIVE_RECORDS_SHARED_COMPONENTS.dataTable).toBe("EnterpriseDataTable");
    expect(RESPONSIVE_RECORDS_SHARED_COMPONENTS.layout).toBe("useResponsiveDataLayout");
    expect(RESPONSIVE_RECORDS_EXCEPTIONS).toEqual(
      expect.arrayContaining([
        "dashboard-widgets",
        "activity-timelines",
        "notifications",
      ]),
    );
  });

  it("shared-ui RULE 27 + Studio Tables document the lock without a Card preference", () => {
    const rule = read(".cursor/rules/exits-shadcn-shared-ui.mdc");
    expect(rule).toContain("RULE 27 — Responsive Records");
    expect(rule).toContain("ext responsive-records auto global-default");
    expect(rule).toContain("Do **not** implement the Clean List / Card List preference");
    expect(rule).toContain("Do **not** migrate existing pages");

    const studio = read(
      "src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React/src/features/shadcn-standards/design-studio/StudioTablesSection.tsx",
    );
    expect(studio).toContain("RESPONSIVE_RECORDS_GLOBAL_DEFAULT_COMMAND");
    expect(studio).toContain("studio-responsive-records-standard");
  });
});

/**
 * Personal modernization architecture guards (ExItS-Shadcn :2030).
 * Covers migrated routes by path (not only data-design markers).
 * Detects aliases / barrels for Outline, Soft Glass playground fields, AppTopBar, duplicate nav,
 * and confirmed page-level Soft Primary button overrides.
 * Preserves Org/POS/Admin and documented Studio exceptions.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const personalRoot = __dirname;

/**
 * All Personal route entry/surface files under features/personal (and key
 * Personal-owned panels). Guards apply by path — not only data-design markers.
 */
const MIGRATED_ROUTE_FILES = [
  "PersonalHomePage.tsx",
  "home-v3/PersonalHomeV3Page.tsx",
  "utang/PersonalUtangPages.tsx",
  "utang/FinancialDirectionPage.tsx",
  "utang/UtangActiveAccountsTable.tsx",
  "utang/UtangAccountDetailsView.tsx",
  "utang/PersonalUtangRecordSheet.tsx",
  "utang/PersonalUtangSettleSheet.tsx",
  "utang/PersonalUtangUpdateBalanceSheet.tsx",
  "PeoplePage.tsx",
  "PeopleListSection.tsx",
  "PersonFormPage.tsx",
  "PersonDetailPage.tsx",
  "AddPersonPage.tsx",
  "AddLocalPersonPage.tsx",
  "DeletedContactsPage.tsx",
  "SharedUtangSettingPanel.tsx",
  "InvitationsPage.tsx",
  "NotificationsPage.tsx",
  "ArchivedNotificationsPage.tsx",
  "PersonalNotificationRow.tsx",
  "PersonalNotificationsPanel.tsx",
  "todo/PersonalTodoPages.tsx",
  "todo/PersonalTodoTasklistUi.tsx",
  "more/PersonalMorePage.tsx",
  "guide/PersonalGuidePage.tsx",
  "ownership/PersonalOwnershipTransfersPage.tsx",
  "workplaces/PersonalWorkplacesPage.tsx",
  "workplaces/WorkplaceSignInDialog.tsx",
  "staff/PersonalStaffInvitationsPage.tsx",
  "PersonalProfilePage.tsx",
  "PersonalAddressesSection.tsx",
  "businesses/PersonalBusinessesPage.tsx",
  "start-business/PersonalExplorePosPage.tsx",
  "start-business/PersonalStartBusinessPage.tsx",
  "subscriptions/PersonalProductSubscriptionsPage.tsx",
  "customer-links/PersonalBlockedBusinessesPage.tsx",
  "customer-links/PersonalCustomerLinksPage.tsx",
  "linked-merchants/LinkedMerchantStatementPage.tsx",
  "linked-merchants/LinkedMerchantReceiptPage.tsx",
  "linked-merchants/MerchantStatementStatusPanel.tsx",
  "linked-merchants/PersonalRewardsPage.tsx",
  "social/PersonalMyQrPage.tsx",
  "social/PersonalSocialPages.tsx",
  "social/PersonalConnectPage.tsx",
] as const;

/** Known incomplete premium-balanced pages still carrying Outline — debt allowlist. */
const OUTLINE_DEBT_ALLOWLIST = new Set<string>([
  // none for My QR; other premium pages without Outline currently pass
]);

function walkTsx(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.endsWith(".test.ts") || name.endsWith(".test.tsx")) {
      continue;
    }
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...walkTsx(full));
    } else if (/\.(tsx|ts)$/.test(name)) {
      out.push(full);
    }
  }
  return out;
}

function rel(path: string): string {
  return relative(personalRoot, path).replace(/\\/g, "/");
}

const files = walkTsx(personalRoot);

const OUTLINE_IMPORT =
  /ExitsOutline(?:Input|Select|Textarea|Field)|from\s+["']@\/components\/exits\/ExitsOutlineField["']|from\s+["'][^"']*ExitsOutlineField["']/;
const SOFT_GLASS_FIELD =
  /PlaygroundTextField|PlaygroundSearchField|from\s+["']@\/features\/ui-standards\/.*Playground|SoftGlass(?:Date(?:Time)?Field|DateTime|QuickAction|Primary)|from\s+["']@\/components\/exits\/SoftGlass/;
/** Import / path references only — avoid matching storage helpers like setPersonalGuideHomeCardDismissed. */
const REMOVED_DEAD_MODULES =
  /(?:from\s+["'][^"']*\/(?:PersonalTrackerCard|PersonalHomeKpiStrip|PersonalContactStackedSheet|UtangActivityTable|UtangRelationshipListTable|PersonalGuideHomeCard|PersonalHomeV3BottomNav|personal-home-surface-style)["'])|personal-contact-stacked-sheets|PersonalHomeV3BottomNav\.tsx/;
const LEGACY_ORG_EHG =
  /ExitsOrgEhg(?:Button|Input|Select)|OrgEhg(?:Qa|Date|Btn)|from\s+["']@\/components\/exits\/ExitsOrgEhg/;
const LEGACY_UI_BUTTON = /from\s+["']@\/components\/ui\/button["']/;
const LEGACY_QBTN = /ui-standards-qbtn--raised/;
const APP_TOP_BAR =
  /AppTopBar|from\s+["']@\/components\/exits\/AppTopBar["']|from\s+["'][^"']*AppTopBar["']/;
/** Page CSS recreating Soft Primary / solid primary button chrome. */
const PROHIBITED_PAGE_BTN_CSS =
  /__btn--(?:soft|solid|primary)|!important[\s\S]{0,120}--exs-(?:primary-soft|btn-soft|primary-solid)/;

describe("Personal modernization architecture", () => {
  it("forbids AppTopBar and page-owned BottomNav / TopBar under features/personal", () => {
    const violations: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      const path = rel(file);
      if (APP_TOP_BAR.test(src)) {
        violations.push(`${path}: AppTopBar`);
      }
      const allowDock =
        path === "PersonalShell.tsx" ||
        path === "PersonalMobileBottomNav.tsx" ||
        path.includes("NavStudioPreview") ||
        path.includes("home-v3/HomeV3NavStudioPreview");
      if (
        !allowDock &&
        (/<PersonalMobileBottomNav\b/.test(src) || /<ExitsMobileBottomNav\b/.test(src))
      ) {
        violations.push(`${path}: page-mounted BottomNav`);
      }
      if (
        path !== "PersonalTopBar.tsx" &&
        path !== "PersonalShell.tsx" &&
        !path.includes("NavStudioPreview") &&
        /<PersonalTopBar\b/.test(src)
      ) {
        violations.push(`${path}: page-mounted PersonalTopBar`);
      }
    }
    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("guards migrated routes for Outline / Soft Glass / Org EHG / legacy ui button (path + markers)", () => {
    const violations: string[] = [];
    const migratedSet = new Set<string>(MIGRATED_ROUTE_FILES);

    for (const file of files) {
      const src = readFileSync(file, "utf8");
      const path = rel(file);
      const isPremium =
        src.includes('data-design="premium-balanced"') ||
        src.includes("data-design='premium-balanced'") ||
        src.includes('data-migrated-route=');
      const isMigratedPath = migratedSet.has(path);
      if (!isPremium && !isMigratedPath) {
        continue;
      }
      if (OUTLINE_DEBT_ALLOWLIST.has(path)) {
        continue;
      }
      if (OUTLINE_IMPORT.test(src)) {
        violations.push(`${path}: ExitsOutline* / OutlineField import`);
      }
      if (LEGACY_QBTN.test(src)) {
        violations.push(`${path}: ui-standards-qbtn--raised`);
      }
      /* Migrated routes: no Soft Glass / Org EHG / legacy ui Button via path or alias. */
      if (isMigratedPath) {
        if (SOFT_GLASS_FIELD.test(src)) {
          violations.push(`${path}: Soft Glass field / QA`);
        }
        if (LEGACY_ORG_EHG.test(src)) {
          violations.push(`${path}: Org EHG control import`);
        }
        if (LEGACY_UI_BUTTON.test(src)) {
          violations.push(`${path}: @/components/ui/button (use shadcn/button)`);
        }
      }
    }
    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("forbids Soft Primary button recreation in migrated Personal page CSS", () => {
    const violations: string[] = [];
    for (const route of MIGRATED_ROUTE_FILES) {
      const base = route.replace(/\.tsx$/, "");
      const cssPath = join(personalRoot, `${base.replace(/Page$/, "").toLowerCase()}.css`);
      // My QR uses social/personal-my-qr.css
      const candidates = [
        join(personalRoot, "social/personal-my-qr.css"),
        cssPath,
      ];
      for (const cssFile of candidates) {
        try {
          const css = readFileSync(cssFile, "utf8");
          if (PROHIBITED_PAGE_BTN_CSS.test(css)) {
            violations.push(`${rel(cssFile)}: Soft/solid Primary button override`);
          }
        } catch {
          /* optional companion css */
        }
      }
    }
    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("requires My QR to use shadcn Button (not ui/button) and no Soft Primary CSS recreation", () => {
    const page = readFileSync(join(personalRoot, "social/PersonalMyQrPage.tsx"), "utf8");
    const css = readFileSync(join(personalRoot, "social/personal-my-qr.css"), "utf8");
    expect(page).toMatch(/from\s+["']@\/components\/shadcn\/button["']/);
    expect(page).not.toMatch(LEGACY_UI_BUTTON);
    expect(page).not.toMatch(OUTLINE_IMPORT);
    expect(page).not.toMatch(SOFT_GLASS_FIELD);
    expect(page).not.toMatch(LEGACY_ORG_EHG);
    expect(page).toContain('variant="solid"');
    expect(page).toContain('variant="soft"');
    expect(page).toContain('variant="ghost"');
    expect(page).toContain('tone="primary"');
    expect(page).toContain('shape="auto"');
    expect(page).toContain("PersonAvatar");
    expect(page).toContain("size-16");
    expect(css).not.toMatch(PROHIBITED_PAGE_BTN_CSS);
    expect(css).not.toMatch(
      /\.personal-my-qr-card__avatar-fallback\s*\{[^}]*display:\s*block/,
    );
  });

  it("keeps PersonalShell as the sole PersonalMobileBottomNav owner", () => {
    const shell = readFileSync(join(personalRoot, "PersonalShell.tsx"), "utf8");
    expect(shell).toContain("PersonalMobileBottomNav");
    expect(shell).toContain("PersonalTopBar");
    expect(shell).toContain("resolvePersonalShellLayout");
  });

  it("documents focused My QR in shell layout", () => {
    const layout = readFileSync(join(personalRoot, "personal-shell-layout.ts"), "utf8");
    expect(layout).toContain("isPersonalMyQrPath");
    expect(layout).toMatch(/my-qr/);
  });

  it("keeps removed dead Personal modules from being reintroduced", () => {
    const violations: string[] = [];
    for (const file of files) {
      const path = rel(file);
      if (path.endsWith("personal-modernization-architecture.guard.test.ts")) {
        continue;
      }
      const src = readFileSync(file, "utf8");
      if (REMOVED_DEAD_MODULES.test(src)) {
        violations.push(`${path}: references removed dead Personal module`);
      }
    }
    expect(violations, violations.join("\n")).toEqual([]);
  });

  it("forbids personal-address-show-all toggle in Profile sources", () => {
    const page = readFileSync(join(personalRoot, "PersonalProfilePage.tsx"), "utf8");
    const addresses = readFileSync(join(personalRoot, "PersonalAddressesSection.tsx"), "utf8");
    expect(page).not.toMatch(/personal-address-show-all|showAllAddresses/);
    expect(addresses).not.toMatch(/personal-address-show-all|showAllAddresses/);
  });
});

# Stage B0–B1 — Authorization freeze and business baseline

[Project state](../../PROJECT_STATE.md) | [Roadmap](stage-a-to-e-migration-roadmap.md) | [A2 design](stage-a2-enterprise-architecture-and-migration-design.md) | [Decision register](stage-a2-decision-register.md)

**Status:** B0 authorization recorded. B1 POS baseline recorded from `main` source. Agent 2 Consumer checkpoint validated. B2 investigation was later authorized and recorded separately. B3 and later remain unauthorized.
**Does not authorize:** application extraction, database changes, package installs, port changes, UI redesign, 2030 mutation, or production claims.
**Recoverable `main` source checkpoint:** `61b241b1d` (Stage A2 hash-record checkpoint). B0/B1 documentation does not replace that source tree.

This page separates **authorized B0/B1 scope**, **implemented runtime**, and **pending implementation decisions**.

## 1. B0 authorization freeze

Owner accepted Stage A2 as completed design work and authorized **B0 and B1 only**, including a non-destructive external Consumer checkpoint by Agent 2.

### 1.1 Authorized scope

| Agent | Authorized work | Must not do |
|---|---|---|
| Agent 1 | Record B0 freeze; POS/Business baseline on `main` / 5178; canonical docs | Change application source, databases, ports, 2030, or start B2+ |
| Agent 2 | Non-destructive external Consumer checkpoint of protected 2030; Consumer baseline inventory | Commit/push/reset 2030; overwrite 2030 with 5178; start B2+ |

Authorized architectural direction for later stages, not current runtime:

- One monorepo with independent application packages
- Pinoy One Consumer sourced from protected 2030
- Pinoy Business POS sourced from 5178, proposed destination 2031
- Platform Admin remains independent
- Consumer and Business visual independence
- Existing React / TypeScript / Vite stack
- Personal Finance remains Consumer-owned
- POS business credit and seller orders remain POS-owned

### 1.2 Still pending — not approved by B0

B0 does **not** approve these A2 recommendations:

- Dedicated Consumer database
- Platform identity database without Personal operational tables
- Independent Consumer API
- Cookie / host isolation implementation
- Deployment separation
- Clean initialization versus test-data extraction
- Public `/store` ownership
- Cross-app Consumer ↔ POS handoff protocol
- Staff invitation accept origin after the split
- Business design-foundation package
- Multiple employers per product

### 1.3 Pinoy One employment lifecycle (documented, runtime unchanged)

Implemented current path on `main`:

1. **Personal EX-ID / QR invitation.** Organization owner resolves an existing Personal user by EX-ID or Personal QR. Evidence: `ResolveStaffInviteTarget`, `EXITS-ORG-STAFF-INVITE-01`.
2. **Personal invitation acceptance.** Invitee accepts or declines in Personal. Routes: `/personal/staff-invitations`; APIs `my-pending`, `accept-as-personal`, decline. Combined-app route `/personal/invitations/accept` still exists.
3. **Separate organization-scoped staff identity.** Accept creates a distinct staff `PlatformUser` with generated `<local>@ORG######` login and immutable `HomeOrganizationId`. Personal membership is not attached.
4. **`LinkedPersonalUserId` correlation.** Correlation only; not authorization. Check constraint requires staff-only linkage.
5. **Workplace discovery and staff authentication.** Personal lists workplaces via `LinkedPersonalUserId` (`GET /api/v1/personal/workplaces`). Removed memberships are skipped. Opening a workplace remains staff login with the generated StaffLogin (`WorkplaceSignInDialog`).
6. **Employment termination without loss of Personal records.** Removing or suspending the staff identity affects that staff user/membership/sessions. Personal identity, Personal Finance, and other organizations' records remain. Audit/sale history retain immutable GUIDs.

Current restrictions preserved:

- One staff `HomeOrganizationId` per staff identity
- Invite/accept guards reject a person who is already active staff of another organization
- `UserProductAffiliationGuard` enforces one active non-owner staff affiliation per product
- Migration `OneActiveProductAffiliationPerUser` enforces one active organization affiliation per user and product
- Owning a different organization does not by itself block staff affiliation elsewhere

**Pending business decision:** multiple employers. Do not treat historical multi-employer wording as current runtime permission.

### 1.4 Employment documentation reconciliation

| Document | Historical / current wording | B0 reconciliation |
|---|---|---|
| [P19 staff identities](../reports/P19-organization-scoped-staff-identities.md) | Describes multi-employer contact email as a solved P19 problem | Historical closeout. Current invite/accept runtime is single active staff employer. Multiple employers remain pending. |
| [User creation flow §9.1](user-creation-flow-and-account-scope-rules.md) | "The same contact email may correspond to multiple staff logins across employers." | Contact email is still non-unique. Current runtime still blocks inviting/accepting a person already staff elsewhere. |
| [Identity model](../../.cursor/rules/exits-identity-model.mdc) | Staff home org is exactly one organization | Remains authoritative for each staff identity. |
| A1 Platform unit test | `Same_contact_email_can_create_staff_in_two_organizations` failed with the already-staff-elsewhere message | Unresolved baseline evidence. Not fixed or waived in B0/B1. |

Runtime behavior was not changed.

## 2. B1 business baseline

Inspection type: read-only `main` source on 2026-12-20. No authenticated browser walkthrough of every POS screen. Classification:

- **Implemented:** routed page or API/source present on `main`
- **Partial:** source exists, but capability is incomplete, entitlement-gated, combined-app coupled, or policy-limited
- **Planned:** recorded direction with no operational independent POS app
- **Unverified:** source present; live cashier/browser behavior not re-proved in B1

5178 / `main` is the POS preservation source. 2030 is not the POS source of truth.

### 2.1 Authentication, staff, roles, permissions, organization switching

| Capability | Class | Evidence |
|---|---|---|
| Combined sign-in, session, logout | Implemented | `/sign-in`; Platform auth endpoints; `browser-session.ts` strips `sessionToken` |
| Personal vs Organization session gates | Implemented | `RequirePersonalSession`, `RequireOrganizationSession`, `RequireOrganizationBound` |
| Org-scoped staff login `<local>@ORG######` | Implemented | Identity model; P19 |
| Staff cannot switch organization | Implemented | `OrganizationContextLocked`; staff org-switch denial |
| Owner organization switching | Implemented | Organization session + `/switching-context` inside the combined SPA |
| Roles and permissions | Implemented | `/org/roles`, membership product roles, authorization matrix |
| Staff invite / assign / detail | Implemented | `/org/staff`, `/org/staff/invite`, `/org/staff/assign`, `/org/staff/:membershipId` |
| EX-ID / QR staff invite and Personal accept | Implemented | See §1.3 |
| Cross-app handoff after split | Planned | Current switch is in-SPA. Pending owner decision. |
| Live login walkthrough in B1 | Unverified | B1 did not re-prove browser login |

### 2.2 Branches, devices, shifts, registers

| Capability | Class | Evidence |
|---|---|---|
| Branch list / create / detail / setup / fulfillment | Implemented | `/org/branches*` |
| Areas and supply routes | Implemented | `/org/areas*`, `/org/supply-routes` |
| POS devices | Implemented | `/org/devices`, `/devices/register` |
| Shifts open / detail / transactions | Implemented | `/shifts*` |
| Registers and history | Implemented | `/registers*` |
| Cash-handling settings | Implemented | `/org/cash-handling` |
| Independent POS app on 2031 | Planned | Port not operational |

### 2.3 Sell, cart, pricing, weighted products, checkout, payments

| Capability | Class | Evidence |
|---|---|---|
| Sell floor and cart | Implemented | `/sell`; `SellFloorPage` |
| Weighted / unit entry | Implemented | `SellWeightEntryDialog` on the sell floor; `SellUnitEntryDialog` |
| Today's prices / catalog pricing | Implemented | `/catalog/todays-prices` |
| Checkout Cash | Implemented | `/sell/checkout` `CheckoutCashPage`; cash tender parse |
| Checkout GCash / Manual GCash | Partial | Defaults include `ManualGCash`; UI maps it to GCash. A1 unit tests for ManualGCash failed |
| Checkout Utang | Implemented | Utang credit-policy and directory blocks |
| Other methods BankTransfer / Check / ManualMaya | Partial | Present on `CheckoutPaymentMethodCards`; entitlement/org/branch filtered |
| Offline checkout | Partial | `CheckoutCashPage` comment: offline keeps Cash only |
| Online provider checkout in cashier UI | Planned / not offered | Payment cards comment: online/provider channels are never offered here |

### 2.4 Inventory, catalog, purchasing, suppliers, returns, expenses

| Capability | Class | Evidence |
|---|---|---|
| Catalog products, categories, brands, templates, global catalog, import | Implemented | `/catalog*` |
| Inventory detail, expiration, stock status, counts, transfers, requests, stock use, waste, production | Implemented | `/inventory*` |
| Warehouse request/incoming/history | Implemented | `/warehouse*` |
| Suppliers, connected suppliers, linked products | Implemented | `/suppliers*` |
| Purchasing orders, receipts, receive, direct purchases, incoming connected POs | Implemented | `/purchasing*` |
| Returns, quotations, expenses | Implemented | `/returns*`, `/quotations*`, `/expenses*` |
| A1 POS integration CreateProduct 500s | Unverified / failing baseline | 321 POS integration failures recorded; not fixed in B1 |

### 2.5 Online orders, customers, statements, receipts

| Capability | Class | Evidence |
|---|---|---|
| Seller orders | Implemented | `/orders`, `/orders/:orderId` — POS-owned |
| Customers, repay, statements | Implemented | `/customers*` including business connection statements |
| Buyer orders / linked-merchant statements | Implemented, combined client | Personal routes; Consumer may later call published buyer contracts only |
| Receipts | Implemented | Linked-merchant receipt route; POS sale summary |
| Public store landing | Partial | `/store/:publicOrganizationId` lives in the combined SPA; ownership after split is pending |

### 2.6 Administration, reports, subscriptions, entitlements

| Capability | Class | Evidence |
|---|---|---|
| Org manage / more / profile / QR / ownership transfer | Implemented | `/org*` |
| Subscription, documents, tax, audit, sales documents | Implemented | `/org/subscription`, `/organization/*` |
| Role homes owner / manager / cashier / warehouse | Implemented | `/role/*` |
| Dashboard and reports | Implemented | `/dashboard`, `/reports*` |
| Entitlement / commercial gates | Partial | Server-side entitlement remains required; A1 commercial/integration mismatches unresolved |
| Platform Admin | Implemented, separate app | Not a POS UI |

### 2.7 Offline, IndexedDB, synchronization, PWA

| Capability | Class | Evidence |
|---|---|---|
| Organization IndexedDB scope | Implemented | `exits-offline-${scope}-${scopeKey}`; `organizationScopeKey` uses user, organization, branch, installation device |
| Offline schema version 7 | Implemented | `OFFLINE_SCHEMA_VERSION` |
| Offline cash sale queue | Implemented | `/sell/offline-queued/:saleId`; cash-sale offline module |
| Offline PIN | Implemented | `/offline-pin-setup`, `/offline-pin` |
| Organization Web offline session | Partial | `ORG-PWA-ONLINE-ONLY-01`: while offline the Organization store is not treated as an active operating session; store may still open online for drain/warm |
| Personal Web offline operation | Partial | Personal Web policy is online-only; engine retained |
| Combined PWA | Partial | `PWA_APP_NAME` is `Pinoy Business POS`; Personal manifest swaps on `my.exitsapps.com`; `registerType: "prompt"`; SW disabled in Vite dev |
| Independent POS PWA | Planned | After split |

### 2.8 Existing UI isolation contracts

| Capability | Class | Evidence |
|---|---|---|
| `data-exits-experience` Personal / Business | Implemented on `main` | Stage 1.2; `ExitsExperienceScope`; architecture guards |
| Business shells share Business foundation | Implemented | Admin + POS + Operations |
| Soft Glass / Hybrid Glass / EHG as mandatory styling | Planned only if later authorized | Legacy references; not the current mandatory look |
| `org-ehg-isolation.test.ts` | Unverified | Two pre-existing failures remain; B1 did not re-run or waive them |
| 2030 Stage 1.2 isolation tree | Partial | Isolation tree exists on `main`; 2030 re-home is later and must not restyle 2030 Personal |

## 3. Unresolved baseline evidence

Do not fix or waive in B0/B1.

| Item | Evidence |
|---|---|
| Solution tests | A1: **370 failed**, 4846 passed, 0 skipped, 5216 total. Failed assemblies: Platform unit 4/1443; POS unit 19/2383; Architecture 11/222; BackupRestore 1/14; Platform integration 14/420; POS integration 321/533 |
| POS integration | 321 failed; CreateProduct InternalServerError; schema/constraint mismatches |
| Platform unit staff test | Same contact email across orgs rejected by current already-staff guard |
| EHG isolation | Two pre-existing failures |
| NU1903 | A1 restore warning `SSH.NET` 2024.2.0 |
| Cookie / session | Host-scoped `.ExItS.Platform.Auth`; ports do not isolate cookies |
| Migration discrepancy | Live LV Platform applied 102 migrations; `main` source had 100; two Personal migrations exist on 2030 only |
| 8090 / 8095 | Documented default 8095; running Admin mapping 8090 |
| Shared LV volumes | 2030, 5178, and 5177 share DB volumes |

## 4. Measurable B1 acceptance requirements

B1 is acceptable only if all of the following are true:

1. `main` POS source checkpoint `61b241b1d` remains recoverable.
2. This matrix covers every area listed in the B1 assignment.
3. Each row is classified implemented, partial, planned, or unverified.
4. Test failures, migration discrepancies, and session risks remain recorded as unresolved.
5. No application source, database, package, port, server, UI, or 2030 change is made.
6. Agent 2 Consumer checkpoint is validated, or B1 is marked integration pending without invented Consumer results.
7. B2 is not started.

B1 Consumer checkpoint validation is recorded in §6.

Later Stage B POS preservation, after a future authorized split, must keep the implemented rows in §2 available on the POS app and must not move seller orders, business credit, or POS offline outbox into Consumer.

## 5. Recoverable source checkpoint

`git rev-parse 61b241b1d` on `main` recovers the pre-B0/B1 `main` source tree. B0/B1 documentation commits sit on top of that checkpoint and do not alter application source.

## 6. Agent 2 Consumer checkpoint integration

Handoff: `C:\Users\speed\Desktop\ExItS-B1-Handoff\consumer-checkpoint.md`. Agent 1 validated the completed file and the recovery artifacts. Agent 1 did not invent Consumer results.

| Item | Validated value |
|---|---|
| Handoff timestamp | `2026-12-20T14:10:02+03:00` |
| Snapshot directory timestamp | `2026-12-20T14:03:54+03:00` |
| B0 gate | `b0-ready.md` timestamp `2026-12-20T14:02:39+03:00`; inspected `main` `61b241b1d` |
| 2030 path / branch / HEAD | `C:\Users\speed\Desktop\ExItS-Shadcn` / `feat/exits-shadcn-ui` / `aef2d3b6970c004ad04fbeceef9269b8371bb6e8` |
| 2030 index SHA-256 | `844016F9C006F4049ED586888471CE6DAC1B45D5F2470B665B19ED74207F9855` |
| 2030 status count | 141; staged files none |
| Dirty intended source | 13 modified tracked files + 3 untracked reminder-sheet files |
| Recovery root | `C:\Users\speed\AppData\Local\ExItS\Recovery\2030-consumer-20261220-140354` |
| Independent checkpoint | `c30bbe1708c99e9dab9b0a3832e66c6278687c63`; parent `aef2d3b69`; tree `72b87959f42a241b0e88c256efefcc58f029ea0c` |
| Checkpoint contents | 16 files, +713 / −412 |
| Recovery remotes | None |
| Bundle SHA-256 | `A0B698E66A061BEB31DECE1DCEC5816D8D0F44146E6E1E5D57AF1AEB8401464D` |
| `git bundle verify` | Okay; complete history; HEAD and `feat/exits-shadcn-ui` at `c30bbe170` |
| Manifest files | 8378 |
| Restore directory | `C:\Users\speed\AppData\Local\Temp\e2030rv`; HEAD/parent/tree match recovery |
| Original 2030 after checkpoint | HEAD, branch, index hash, dirty 13+3 files unchanged |
| Isolated recovery tests | Agent 2 reported 5 files / 43 tests passed. Agent 1 did not re-run them. |
| Runtime / live 2030 browser | Not re-walked |

Consumer preservation matrix from Agent 2 covers Home V3, Utang, reminders, Todo, People, deleted contacts, QR, notifications, workplaces, staff invitations, owned businesses, subscriptions, shopping, cart, checkout, buyer orders, preferences, combined PWA, and 2030 Design Studio. Seller `/orders` remains POS-owned.

Original 2030 remains dirty. The recoverable snapshot is external. Do not clean 2030 to match the checkpoint.

## 7. Related documents

- [B0/B1 report](../reports/STAGE-B0-B1-architecture-authorization-and-business-baseline.md)
- [Business product architecture](business-product-architecture.md)
- [Application ownership](application-ownership-and-dependency-boundaries.md)
- [Employment invite](../Mobile-React/Authoritative/EXITS-ORG-STAFF-INVITE-01.md)

External artifacts, not repository files:

- `C:\Users\speed\Desktop\ExItS-B1-Handoff\b0-ready.md`
- `C:\Users\speed\Desktop\ExItS-B1-Handoff\consumer-checkpoint.md`

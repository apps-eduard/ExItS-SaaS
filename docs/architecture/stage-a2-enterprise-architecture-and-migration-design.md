# Stage A2 — Enterprise architecture and migration design

[Project state](../../PROJECT_STATE.md) | [Decision register](stage-a2-decision-register.md) | [Roadmap](stage-a-to-e-migration-roadmap.md) | [A1 discovery](enterprise-architecture-and-portfolio.md)

**Status:** Stage A2 detailed design. Owner authorized design only on 2026-12-20. The owner later authorized B0 and B1 only; this A2 page remains the design record.
**Does not authorize:** application extraction, database migration, data deletion, port changes, UI redesign, B2 or later Stage B subphases, or Stage 2A.2+.
**2030:** protected. This document does not replace current Personal.

This page separates **implemented architecture**, **Stage A2 recommendations**, and **decisions awaiting owner approval**.

## 1. Portfolio target (recommended, not implemented)

| Surface | Recommended role | Proposed local UI | Status |
|---|---|---|---|
| Shared Platform | Identity, organizations, plans, subscriptions, entitlements, commercial catalog | APIs only | Implemented |
| Platform Admin | Separate administration client | 5195 fast-local; LV documented 8095 / observed 8090 | Implemented, separate React app |
| Pinoy One | Independent Consumer application | **2030** destination | Current Personal still co-hosts Organization and POS |
| Pinoy Business POS | Independent retail product | **2031** | Operational only inside the combined client |
| Pinoy Buy Now Pay Later | Independent financing product | **2032** | Domain/persistence scaffold; not operational |
| Pinoy Loan Manager | Independent lending product | **2033** | Planning plus identity scaffold |
| Pinoy Pawn Manager | Independent pawn product | **2034** | PPM-01 scaffold |
| Pinoy Service Pro | Independent service product | **2035** | Documentation only |

Only POS is operational among the five Business products. Ports 2031–2035 remain planning allocations.

## 2. Application architecture

### 2.1 Implemented

- One monorepo: `ExItS-SaaS`.
- Combined React PWA: `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React`.
- Separate Platform Admin React: `src/Platform/ExItS.Platform.Admin.Web`.
- Platform API and POS API are already separate processes and databases.
- BNPL has Domain/Application/Infrastructure/Api projects and `BnplDbContext`. Loan and Pawn are scaffolds. Service Pro has no source tree.

### 2.2 Recommended repository and folder strategy

Keep one monorepo through Stage B. Independent runtime packages matter more than separate Git remotes at this stage.

```text
src/Platform/                 identity, commercial, Admin
src/Consumer/PinoyOne/        future independent Consumer UI + Consumer API
src/Products/PinoyBusinessPOS/
src/Products/PinoyBuyNowPayLater/
src/Products/PinoyLoanManager/
src/Products/PinoyPawnManager/
src/Products/PinoyServicePro/ only after explicit authorization
src/Shared/                   contracts, backup helpers; no product UI
```

Recommended build/deploy boundaries:

| Package | Independent build | Must not host |
|---|---|---|
| Pinoy One UI | Yes | POS sell/ops, Platform Admin |
| POS UI | Yes | Consumer Personal Finance screens |
| Platform Admin UI | Yes | Product operational UI |
| Each product API | Yes | Another product's tables |
| Platform API | Yes | Product operational tables |

Shared technical foundations may include Platform contracts, entitlement snapshots, backup tooling, and behavior-only UI primitives. Shared visual restyle of Consumer by Business, or the reverse, is forbidden.

UI projects must not reference Infrastructure, EF Core, or Npgsql.

### 2.3 Awaiting owner approval

- Whether Stage B stays in one monorepo or later splits remotes.
- Whether Business becomes a shared design foundation package.
- Exact Consumer API split: keep Personal endpoints on Platform API versus a dedicated Consumer API.

## 3. Database architecture

### 3.1 Implemented (inspected 2026-12-20)

DbContexts on `main`:

| Context | Schema | Logical / live database | Notes |
|---|---|---|---|
| `PlatformDbContext` | `platform` + `catalog` | Code: `ExItS_Platform`. Live LV: `exits_platform` on **15533** | Identity, orgs, entitlements, **and** Personal operational tables |
| `PosDbContext` | `pos` | Code: `ExItS_PinoyBusinessPOS`. Live LV: `exits_pos` on **15534** | POS operational data. No `personal_*` tables |
| `BnplDbContext` | `bnpl` | Logical `ExItS_PinoyBuyNowPayLater` | Connection string empty in default appsettings. Not operational |
| Loan / Pawn | none | none | No DbContext |

Source migrations on `main` at A2 (excluding Designer/Snapshot): Platform **100**, POS **147**, BNPL **3**. Stage B2 unique-ID recount: POS **148** on `main`, 2030, and LV. See [stage-b2-schema-comparison.md](stage-b2-schema-comparison.md).

Live Local Validation on 2026-12-20:

- Platform applied **102** migrations. Latest: `20261130140000_AddPersonalContactSoftDelete`.
- Those two latest Personal migrations exist on the protected **2030** worktree and are **absent** from `main`.
- POS applied **148** migrations. Latest matches `main`: `20261025202518_AddCustomerOrderPreferredFulfillment`.
- Fast-local development port **5434** was not listening. MCP profile `exits-platform-local-ro` could not connect.
- Live Platform: **26** `platform_users`, **20** Personal account profiles, **14** Organization profiles, **2** Platform profiles, **21** `personal_*` tables, **39** Personal-table foreign keys, many of them to `platform.platform_users`.
- Live POS: **127** `pos` tables, **2** customers, **23** customer orders.
- Both LV servers: `max_connections = 100`.
- Persistence registration uses `AddDbContext` + `UseNpgsql(connectionString)` with no explicit pool-size override in the inspected DI files.

Personal operational data currently lives in the Platform database. That is the largest current-versus-target gap. ADR-019 already requires Personal Utang in the Personal ownership boundary and POS Business Credit in the POS database, with no cross-database FKs. The current implementation stores Personal tables in Platform and uses intra-database FKs to `platform_users`.

Cross-product customer correlation already uses opaque IDs, not cross-database FKs:

- POS `customers.linked_personal_public_user_id` and `platform_business_customer_id`
- BNPL `customers.linked_personal_public_user_id`

Backup tooling dumps Platform and POS independently (`pg_dump -Fc`). Production backup/restore is not proven. Local MAUI SQLite is outside server backup sets.

All current users are test users. Live counts confirm a small Local Validation set. Stage A2 did not delete or migrate data.

### 3.2 Recommended target

Logical separation first. Physical servers later.

| Database | Owns | Must not own |
|---|---|---|
| Platform identity / commercial | Users, credentials, sessions, account profiles, orgs, memberships, plans, entitlements, Platform Admin audit | Personal todos/contacts/utang; POS sales; sibling product operations |
| Pinoy One Consumer | Personal profile extensions, contacts, Personal Utang, todos, reminders, rewards, Consumer notifications | POS operational tables; Platform credentials |
| POS | Catalog, sales, inventory, Business Credit, customer orders | Consumer Personal Finance; Platform identity store |
| Each future product | That product's operational data | Sibling product tables |

Cross-database references stay opaque IDs. No cross-product foreign keys.

Scaling toward millions of Consumer accounts:

- Keep owner-scoped indexes. Live `personal_contacts` and `personal_todos` already index owner identity.
- Keep unique login indexes on Platform identity.
- Add explicit Npgsql pool limits, then a pooler, before Consumer traffic grows.
- Partition or archive Consumer history only after measured load.
- Back up Platform, Consumer, and each product database independently.
- Restore one authority without joining another authority's tables.

Logical databases can share one PostgreSQL server during Stage B. Physical separation of Consumer from Platform/POS is a later capacity decision, not a Stage B prerequisite.

### 3.3 Clean initialization versus migration

Neither approach was executed.

| Option | Fit | Risk |
|---|---|---|
| Clean Consumer/Platform initialization | Strong, because current rows are test data | Test fixtures and Local Validation seeds must be recreated |
| Extract/migrate current Personal tables | Optional continuity for Local Validation demos | Copies mixed Platform FKs and schema drift from 2030-only migrations |

Recommendation: owner may authorize clean initialization of a future Consumer database and a Platform database without Personal operational tables. Do not assume current test records need permanent compatibility. If Local Validation continuity is required, migrate only after schema reconciliation between `main` and 2030.

### 3.4 Awaiting owner approval

- Dedicated Consumer database name and whether Personal endpoints stay on Platform API during the first split.
- Clean initialization versus test-data extraction.
- Timing of physical server separation.

## 4. Identity and integration

### 4.1 Implemented classes

| Class | Login | Home organization | Notes |
|---|---|---|---|
| Consumer / Personal / Owner | Real email (`NormalizedEmail`) | `null` | May start a business on the same identity. Must never receive staff membership by invite attach |
| Organization staff | `<local>@ORG######` | Exactly one org | Contact email is recovery only |
| Platform Admin | Platform roles | n/a | Must not be created silently from Personal or staff |

ADR-016 / ADR-017 remain in force: one session, one account class, one allowed scope.

Owner transition: Start a Business creates organization ownership on the Personal identity. It does not convert Pinoy One into POS.

Cross-product customer relationships use Platform link records plus product-local customer rows. Online ordering stays POS-owned (`customer_orders`). Personal Utang stays Personal-owned. Business Credit stays POS-owned. ADR-019 / ADR-021 remain the ownership contracts.

Published API boundaries stay:

- Browser calls `/platform-api` and `/pos-api` through the Vite proxy.
- Products consume Platform contracts and local projections.
- No product reads another product's operational tables.

### 4.2 Cookies, sessions, storage, PWA, offline

Verified from source, independently of port numbers:

- Session cookie name: `.ExItS.Platform.Auth`
- `HttpOnly = true`, `SameSite = Lax`, `Path = /`, **no `Domain` attribute**
- `Secure` depends on environment / HTTPS / Local Validation policy
- Vite proxies strip `Secure` for local HTTP
- Antiforgery cookie: `.ExItS.Platform.Antiforgery`
- Browser snapshot deliberately drops `sessionToken`

Cookie scope is **not** isolated by port. Browsers send host-only cookies to the same host on every port. `localhost:2030` and `localhost:5178` can share `.ExItS.Platform.Auth` when both use `localhost`. `localhost` and `127.0.0.1` are different hosts. IndexedDB, localStorage, and service workers **are** origin-scoped and therefore port-isolated.

Current combined PWA:

- `vite-plugin-pwa`, `registerType: "prompt"`, service worker disabled in Vite dev
- Default manifest is still POS-named; a Personal manifest exists for `my.exitsapps.com`
- IndexedDB name: `exits-offline-${scope}-${scopeKey}` with Personal and Organization scopes

Recommended split:

- Distinct hosts in production: `my.exitsapps.com`, `pos.exitsapps.com` / `app.exitsapps.com`, `admin.exitsapps.com`
- Distinct cookie names or host-only cookies per app, matching ADR-022
- Local split must not rely on ports alone
- Consumer IndexedDB must not hold POS outbox data
- Separate PWA manifests, scopes, and service workers per app

Live login cookie jars were not re-walked in Stage A2.

## 5. UI and Cursor governance

Implemented on `main`:

- Stage 1 / 1.1 / 1.2 visual isolation with `data-exits-experience`
- Personal: Modern Solid / Premium Balanced
- Business: shared Business foundation; final visual direction pending
- Locked ExItS components, native CSS / existing stack
- Platform Admin remains a separate React app

Recommended:

- After Stage B, Consumer and Business each own UI packages, tokens, playgrounds, and Cursor rules
- Shared primitives keep behavior; tokens resolve inside the experience
- No new libraries. No redesign in Stage A2 or Stage B extraction
- Soft Glass, Hybrid Glass, and EHG stay legacy references
- Do not auto-activate design-system rewrite skills during migration
- Keep reporting in `.cursor/rules/exits-task-report.mdc`

Pre-existing `org-ehg-isolation` failures remain: `.org-ehg` selectors exist in `globals.css`, and Personal feature files import Org EHG helpers outside the allowed folders.

## 6. Current versus target summary

| Concern | Current | Recommended target |
|---|---|---|
| Consumer UI | Personal inside combined POS React client; 2030 protected | Independent Pinoy One on 2030 |
| POS UI | Same combined client; 5178 reference | Independent POS on 2031 |
| Personal data | `personal_*` tables in Platform DB with FKs to `platform_users` | Consumer database; opaque identity IDs |
| Identity | Platform DB | Platform identity DB |
| Product data | POS DB separate; BNPL not operational | One DB per product |
| Session isolation | One Platform cookie; ports do not isolate cookies | Per-app host/cookie isolation |
| UI ownership | Two experiences in one SPA | Independent Consumer and Business apps |

## 7. Existing risk assessment

Stage A2 did not re-run the full solution tests and did not implement unrelated fixes. Evidence is the Stage A1 Release test output on 2026-12-20.

| Group | Count | Evidence-supported likely cause |
|---|---|---|
| POS integration | 321 | Many `CreateProduct` calls returned InternalServerError; some runs showed missing `products.return_policy_returns_allowed`; customer-order migration rows violated `ck_customer_orders_payment_confirmation`; additional 500s and commercial-header/entitlement mismatches appear in the same suite |
| POS unit | 19 | Assertion drift: cash-count defaults, connected-supplier source guards, ManualGCash customer-order rules, statement text, offline payment operation types, Staging+LocalValidation signing-key expectation |
| Platform integration | 14 | MVP plan seed expected 3 and found 4; catalog source guard found `webhook` after `MapPayMongoWebhookEndpoints`; Personal utang migration/closeout tests failed on missing JSON properties or fail-closed assertions |
| Architecture | 11 | Source-string guards no longer match current POS slices, cookie-policy symbol, payment/webhook types, or Infrastructure-to-Api dependency rule |
| Platform unit | 4 | Linked-customer context keys drifted; source-string guard; two staff-identity tests threw NullReference or rejected same contact email across orgs |
| BackupRestore | 1 | Restore insert into `products` failed because `scope` was null |
| EHG isolation (Vitest) | 2 | `globals.css` contains `.org-ehg`; Personal feature files import Org EHG helpers outside ui-standards |
| SSH.NET NU1903 | restore warning | A1 restore succeeded with NU1903 on `SSH.NET` 2024.2.0. Stage A2 found no direct `SSH.NET` package reference in current project files; treat as a recorded restore warning pending package-graph confirmation |
| 8090 / 8095 | environment | Compose and `.env.local-validation.example` default Admin host port to 8095. Gitignored `.env.local-validation` and the running `admin-web` container use 8090 |

Remediation priority, not A2 work:

1. POS integration 500s and schema/constraint mismatches
2. Platform integration Personal/commercial failures
3. Architecture and unit assertion drift
4. Backup restore `products.scope`
5. EHG isolation failures
6. NU1903 package advisory
7. Document 8090 vs 8095; do not change ports without authorization

Stage B acceptance must not claim these failures resolved unless the relevant suites pass or the owner waives them.

## 8. Agent 2 integration

Handoff: `C:\Users\speed\Desktop\ExItS-A2-Handoff\consumer-analysis.md`.
Agent 1 did not modify the Agent 2 workspace or the 2030 worktree.

Validation on 2026-12-20:

- Analysis timestamp: `2026-12-20T13:49:34+03:00`
- File write time: `2026-12-20 13:51:16 +03:00`
- Inspected `main` HEAD: `69e5a4cd78a8fa29fbcc039e4ff7e1facf367c6e` — matches the A1 checkpoint and Agent 1 start HEAD
- Inspected 2030 HEAD: `aef2d3b6970c004ad04fbeceef9269b8371bb6e8` on `feat/exits-shadcn-ui` — matches A1 and Agent 1 re-check
- 2030 remained dirty: 141 short-status lines

Reconciled Consumer findings incorporated here:

- Current Personal source of truth is dirty 2030, including Home V3 at `/personal/home`, deleted contacts, dedicated shop cart, commerce layout, Design Studio, and uncommitted reminder-sheet / cart / sidenav work
- 2030 has no `data-exits-experience` tree; Stage 1.2 isolation remains a `main` capability to re-home, not a reason to overwrite 2030
- Buyer commerce currently imports POS customer-order, linked-customer, sell-cart helpers, and catalog captions. Seller `/orders` stay with POS
- Personal Web is online-only (`PERS-WEB-ONLINE-ONLY-01`)
- In-SPA business switch must become a cross-app handoff
- Agent 2 correctly recorded that IndexedDB / localStorage do not transfer across ports. Agent 1 additionally verified that session cookies are host-scoped and **are not** isolated by port

Owner decisions opened by Agent 2 and retained here:

- Public `/store/:publicOrganizationId` ownership after the split
- Cross-origin Consumer → POS handoff protocol
- Whether `/personal/invitations/accept` moves to the POS origin in the first split
- Whether 5178 Home-only items must be reconciled onto 2030 Home V3
- Exact Consumer package path inside the recommended monorepo

## 9. Related documents

- [Decision register](stage-a2-decision-register.md)
- [Consumer architecture](consumer-architecture.md)
- [Business product architecture](business-product-architecture.md)
- [Ownership matrix](application-ownership-and-dependency-boundaries.md)
- [Roadmap](stage-a-to-e-migration-roadmap.md)
- [A2 report](../reports/STAGE-A2-enterprise-architecture-and-migration-design.md)
- [ADR-025](../decisions/ADR-025-consumer-independence-and-business-product-separation.md)

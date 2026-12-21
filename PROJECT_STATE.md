# ExItS Project State

Entry point for ChatGPT and Cursor. Read this file first, then only the documents required by the current task.

**Last verified:** 2026-12-21
**Current workstream:** Stage B — Architecture migration (separate from historical Phases 1–29)
**Current phase:** Stage B2 — Final corrective closure complete (Platform 102 / POS 148; BackupRestore 14/14; full regression 5230 passed / 1 failed / 0 skipped / 0 unexecuted of 5231)
**Next authorized phase:** B3 only after owner review of the B2 final closure, the online-payment entitlement decision, the recorded policy questions, and A2-D10. Do not start application extraction, B3, or B7 from this file alone.

## Identity and objectives

ExItS is an independent multi-product SaaS portfolio. Platform owns identity, organizations, plans, subscriptions, entitlements, and Platform Admin. Product operational data stays in the product database.

**Recorded direction (not yet implemented as separate apps):**

- **Consumer / Pinoy One** is an independent cross-product consumer application. Personal Finance remains a Consumer domain.
- Consumer users may be customers of multiple products and may become business owners.
- **Business** is a classification and a potential shared design foundation for independent business products.

Distinguish current implementation, recorded direction, B0 authorized architectural direction, Stage A2 recommendations, and decisions awaiting owner approval. Planned products are not operational.

## Current verified architecture

Today the browser clients are:

| Client | Package | Current role |
|---|---|---|
| Combined React PWA | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` | Personal, Organization, and POS in one Vite app |
| Platform Admin React | `src/Platform/ExItS.Platform.Admin.Web` | Platform administration |
| APIs | Platform API + POS API | Separate databases. Live LV names: `exits_platform` and `exits_pos` |

Port **2030** (`ExItS-Shadcn`, `feat/exits-shadcn-ui`) is the **current Personal implementation**. It is protected. It is not an obsolete workspace. Never replace it with legacy Personal from **5178**.

Port **5178** (`ExItS-SaaS` `main`) is the existing POS and legacy Personal migration source / reference.

Personal operational tables currently live in the Platform database. Stage A2 recommends a dedicated Consumer database later. B0 did not approve that split.

Details: [B2 schema comparison](docs/architecture/stage-b2-schema-comparison.md), [B2 API inventory](docs/architecture/stage-b2-api-contract-inventory.md), [B2 remediation](docs/architecture/stage-b2-remediation-plan.md), [B0/B1 baseline](docs/architecture/stage-b0-b1-authorization-and-business-baseline.md), [A2 design](docs/architecture/stage-a2-enterprise-architecture-and-migration-design.md), [decision register](docs/architecture/stage-a2-decision-register.md), [enterprise architecture](docs/architecture/enterprise-architecture-and-portfolio.md), [Consumer](docs/architecture/consumer-architecture.md), [Business products](docs/architecture/business-product-architecture.md), [feature parity](docs/architecture/consumer-legacy-personal-feature-parity.md).

## Authoritative repositories and branches

| Path | Branch | Role |
|---|---|---|
| `C:\Users\speed\Desktop\ExItS-SaaS` | `main` | Canonical portfolio repo, 5178 reference, Local Validation |
| `C:\Users\speed\Desktop\ExItS-Shadcn` | `feat/exits-shadcn-ui` | Protected 2030 worktree. B0/B1 Agent 1 did not commit or push it. |

Remote: `https://github.com/apps-eduard/ExItS-SaaS.git`

Recoverable pre-B0/B1 `main` source checkpoint: `61b241b1d`.

## Ports — current versus planned

Canonical registry: [docs/development-environments.md](docs/development-environments.md).

| Port | Status | Assignment |
|---|---|---|
| **2030** | Current, protected | Current Personal / future Pinoy One destination |
| **5178** | Current | Existing POS + legacy Personal source |
| **5177** | Current | Local Validation / preview React (exclusive) |
| **5195** | Current | Fast-local Platform Admin |
| **5288 / 5290** | Current | Fast-local Platform / POS APIs |
| **8091 / 8092** | Current | Local Validation APIs |
| **8095** | Documented default | Local Validation Admin in compose/scripts |
| **8090** | Observed 2026-12-20 | Running Local Validation Admin container host mapping; not changed in Stage B0/B1 |
| **2031** | Proposed | Pinoy Business POS migration destination |
| **2032** | Proposed | Pinoy Buy Now Pay Later |
| **2033** | Proposed | Pinoy Loan Manager |
| **2034** | Proposed | Pinoy Pawn Manager |
| **2035** | Proposed | Pinoy Service Pro |

2031–2035 were not treated as running apps. Do not change ports without authorization.

Cookie scope is not isolated by port. See the A2 design.

## Approved and pending decisions

**Recorded / authorized:** Consumer independence (ADR-025); Personal Finance as a Consumer domain; 2030 protection; Stage A as a separate workstream; Stages A–E roadmap; Stage A2 design; Stage B0–B1 authorization; Stage B2 investigation, contract freeze, and remediation planning; B0 architectural direction of one monorepo with independent application packages; Pinoy One sourced from 2030; POS sourced from 5178 toward proposed 2031; Platform Admin independent; Consumer/Business visual independence; existing React/TypeScript/Vite stack; Personal Finance Consumer-owned; POS business credit and seller orders POS-owned; Stage 2A.2+ visual work paused.

**Still pending — not approved by B0 or B2:** dedicated Consumer database; Platform identity database without Personal operational tables; clean initialization versus test-data extraction; per-app cookie/host isolation; Consumer API host; deployment separation; public `/store` ownership; cross-app Consumer ↔ POS handoff; staff invitation accept origin after the split; Business design-foundation package; multiple employers per product; how to reconcile `main` with 2030/LV Personal migrations.

**Still pending after B2:** B3 and later Stage B subphases; independent Consumer and POS apps; Business visual direction; future product implementation order.

ADR: [ADR-025](docs/decisions/ADR-025-consumer-independence-and-business-product-separation.md). Historical ADRs remain in [docs/decisions/README.md](docs/decisions/README.md).

## Protected applications and constraints

- Do not modify, replace, or discard the 2030 Personal workspace without explicit authorization.
- Do not treat 5178 Personal as the source of truth for current Personal UX.
- Platform / product database boundaries, identity classes, and no cross-product FKs remain in force.
- UI projects must not reference Infrastructure, EF Core, or Npgsql.
- Development-stage APIs are not production-secure.
- Stage 1 / 1.1 / 1.2 visual isolation remains authoritative on `main`.
- Soft Glass, Hybrid Glass, and EHG are legacy references.
- Current employment runtime remains single active staff employer per product. Multiple employers is a pending business decision.
- Do not start B3 or later stages from B2 documentation alone.
- Do not apply migrations to existing databases to close B2 schema drift.

## Known issues

- `org-ehg-isolation.test.ts` has **pre-existing failures** on `main` (`.org-ehg` in `globals.css`; EHG imports outside ui-standards). Not resolved.
- 2030 worktree is dirty. Stage B0/B1 Agent 1 did not modify 2030.
- Live Local Validation Platform schema has 102 applied migrations, including two Personal migrations present on 2030 and absent from `main`. B2 compared unique IDs: POS is aligned at 148 on `main`, 2030, and LV.
- B2 final closure (2026-12-21): full isolated regression **5230 passed / 1 failed / 0 skipped / 0 unexecuted** of 5231 discovered. The remaining failure is `BranchInventory02CH1ProofIntegrationTests.MICA_FULL_API_E2E_…` (`pos.payment_method.not_entitled`: online GCash blocked at branch checkout while Coming Soon). Owner payment-policy decision required; the test is not weakened.
- B2 policy questions awaiting the owner are listed in the [B2 report](docs/reports/STAGE-B2-database-schema-and-api-reconciliation.md#policy-questions-for-the-owner).
- A runtime profile upload remains in git history at `183201772` (untracked in `d9df2ee7c`; history not rewritten).
- 2030 Personal is ahead of 5178 Personal on several routes and UI libraries. 5178 has Stage 1.2 isolation and Stage 2A.1 playground work that 2030 HEAD does not.
- Portfolio is not Production-ready. Historical phase closeouts remain as previously recorded.
- Local Validation Admin default remains documented as **8095**; the running container was observed on **8090**. Do not change ports without authorization.
- Port **5177** is currently served by Docker `react-pos`. Stage B0/B1 did not change runtime bindings.
- Full `ExItS.slnx` Release tests on 2026-12-20 (Stage A1): **370 failed**, 4846 passed, 5216 total. Superseded by the B2 final closure above.
- Historical P19 / user-creation-flow wording about multi-employer staff logins is reconciled in B0 docs. Current runtime still blocks inviting or accepting a person who is already staff of another organization.
- Agent 2 B1 Consumer checkpoint was validated: timestamp `2026-12-20T14:10:02+03:00`, 2030 HEAD `aef2d3b69`, recovery checkpoint `c30bbe170`. Isolated recovery tests were reported 43/43 passed. Runtime was not re-walked.
- 2030 dirty tree still includes uncommitted Personal reminder-sheet, cart, and sidenav work. The recoverable snapshot is external. Do not clean 2030 to match it.

## Latest checkpoints

| Checkpoint | Hash / note |
|---|---|
| Stage 1.2 visual architecture on `main` | `b5900568d` |
| Stage 2A.1 playground modernization | `1143c06b1` |
| Canonical environment map and 5177 guard | `1cab12e6c` |
| Stage A1 discovery and documentation | `f49213786` |
| Stage A1 hash record | `69e5a4cd7` |
| 2030 HEAD inspected | `aef2d3b69` (`feat/exits-shadcn-ui`) |
| Cursor reporting rule | `fb34b27e9` |
| Stage A2 design | `f02fa532f` |
| Stage A2 hash record | `f4eb9887b` |
| Stage A2 hash-record follow-up / B0 inspected HEAD | `61b241b1d` |
| 2030 B1 recovery checkpoint | `c30bbe170` (external recovery repo only) |
| Stage B0/B1 documentation | `37541cbdf` |
| Stage B0/B1 hash record | `eb0d1b8a8` |
| Stage B2 investigation HEAD inspected | `e3a89e43d` |
| Stage B2 documentation | `9550cf195` |
| Stage B2 corrective implementation (R1–R6) | `2313637da`, `057d2d8ed` |
| Stage B2 git privacy cleanup (P1) | `d9df2ee7c` |
| Stage B2 final corrective closure | `b958173e1`, `2b334b648`, `d2bd3d046`, `b4117bad4`, `cf9373e62` ([B2 report](docs/reports/STAGE-B2-database-schema-and-api-reconciliation.md#final-corrective-closure-2026-12-21)) |

## Canonical documents

- [Stage B2 schema comparison](docs/architecture/stage-b2-schema-comparison.md)
- [Stage B2 API contract inventory](docs/architecture/stage-b2-api-contract-inventory.md)
- [Stage B2 remediation plan](docs/architecture/stage-b2-remediation-plan.md)
- [Stage B2 report](docs/reports/STAGE-B2-database-schema-and-api-reconciliation.md)
- [Stage B0/B1 authorization and business baseline](docs/architecture/stage-b0-b1-authorization-and-business-baseline.md)
- [Stage B0/B1 report](docs/reports/STAGE-B0-B1-architecture-authorization-and-business-baseline.md)
- [Stage A2 architecture design](docs/architecture/stage-a2-enterprise-architecture-and-migration-design.md)
- [Stage A2 decision register](docs/architecture/stage-a2-decision-register.md)
- [Migration roadmap Stages A–E](docs/architecture/stage-a-to-e-migration-roadmap.md)
- [Application ownership and dependencies](docs/architecture/application-ownership-and-dependency-boundaries.md)
- [Session handoff](docs/architecture/session-handoff.md)
- [Stage A1 report](docs/reports/STAGE-A1-enterprise-architecture-discovery.md)
- [Stage A2 report](docs/reports/STAGE-A2-enterprise-architecture-and-migration-design.md)
- [Development environments](docs/development-environments.md)
- [Identity model](.cursor/rules/exits-identity-model.mdc)
- [PRODUCT.md](PRODUCT.md)
- [AGENTS.md](AGENTS.md)

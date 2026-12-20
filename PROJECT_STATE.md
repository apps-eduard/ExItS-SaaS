# ExItS Project State

Entry point for ChatGPT and Cursor. Read this file first, then only the documents required by the current task.

**Last verified:** 2026-12-20
**Current workstream:** Stage A — Architecture migration (separate from historical Phases 1–29)
**Current phase:** Stage A2 — Detailed migration design
**Next authorized phase:** Stage B only after explicit owner authorization. Do not start application migration from this file alone.

## Identity and objectives

ExItS is an independent multi-product SaaS portfolio. Platform owns identity, organizations, plans, subscriptions, entitlements, and Platform Admin. Product operational data stays in the product database.

**Recorded direction (not yet implemented as separate apps):**

- **Consumer / Pinoy One** is an independent cross-product consumer application. Personal Finance remains a Consumer domain.
- Consumer users may be customers of multiple products and may become business owners.
- **Business** is a classification and a potential shared design foundation for independent business products.

Distinguish current implementation, recorded direction, Stage A2 recommendations, and decisions awaiting owner approval. Planned products are not operational.

## Current verified architecture

Today the browser clients are:

| Client | Package | Current role |
|---|---|---|
| Combined React PWA | `src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.React` | Personal, Organization, and POS in one Vite app |
| Platform Admin React | `src/Platform/ExItS.Platform.Admin.Web` | Platform administration |
| APIs | Platform API + POS API | Separate databases. Live LV names: `exits_platform` and `exits_pos` |

Port **2030** (`ExItS-Shadcn`, `feat/exits-shadcn-ui`) is the **current Personal implementation**. It is protected. It is not an obsolete workspace. Never replace it with legacy Personal from **5178**.

Port **5178** (`ExItS-SaaS` `main`) is the existing POS and legacy Personal migration source / reference.

Personal operational tables currently live in the Platform database. Stage A2 recommends a dedicated Consumer database later. That split is not implemented.

Details: [A2 design](docs/architecture/stage-a2-enterprise-architecture-and-migration-design.md), [decision register](docs/architecture/stage-a2-decision-register.md), [enterprise architecture](docs/architecture/enterprise-architecture-and-portfolio.md), [Consumer](docs/architecture/consumer-architecture.md), [Business products](docs/architecture/business-product-architecture.md), [feature parity](docs/architecture/consumer-legacy-personal-feature-parity.md).

## Authoritative repositories and branches

| Path | Branch | Role |
|---|---|---|
| `C:\Users\speed\Desktop\ExItS-SaaS` | `main` | Canonical portfolio repo, 5178 reference, Local Validation |
| `C:\Users\speed\Desktop\ExItS-Shadcn` | `feat/exits-shadcn-ui` | Protected 2030 worktree. Stage A2 did not commit or push it. |

Remote: `https://github.com/apps-eduard/ExItS-SaaS.git`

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
| **8090** | Observed 2026-12-20 | Running Local Validation Admin container host mapping; not changed in Stage A2 |
| **2031** | Proposed | Pinoy Business POS migration destination |
| **2032** | Proposed | Pinoy Buy Now Pay Later |
| **2033** | Proposed | Pinoy Loan Manager |
| **2034** | Proposed | Pinoy Pawn Manager |
| **2035** | Proposed | Pinoy Service Pro |

2031–2035 were not treated as running apps. Do not change ports without authorization.

Cookie scope is not isolated by port. See the A2 design.

## Approved and pending decisions

**Recorded / authorized:** Consumer independence (ADR-025); Personal Finance as a Consumer domain; 2030 protection; Stage A as a separate workstream; Stages A–E roadmap; Stage A2 design authorization; Stage 2A.2+ visual work paused.

**Stage A2 recommendations awaiting owner approval:** dedicated Consumer database; Platform identity database without Personal operational tables; clean initialization versus test-data extraction; per-app cookie/host isolation; Consumer API host; monorepo retention through Stage B; Business design-foundation package.

**Still pending:** Stage B authorization; independent Consumer and POS apps; Business visual direction; future product implementation order.

ADR: [ADR-025](docs/decisions/ADR-025-consumer-independence-and-business-product-separation.md). Historical ADRs remain in [docs/decisions/README.md](docs/decisions/README.md).

## Protected applications and constraints

- Do not modify, replace, or discard the 2030 Personal workspace without explicit authorization.
- Do not treat 5178 Personal as the source of truth for current Personal UX.
- Platform / product database boundaries, identity classes, and no cross-product FKs remain in force.
- UI projects must not reference Infrastructure, EF Core, or Npgsql.
- Development-stage APIs are not production-secure.
- Stage 1 / 1.1 / 1.2 visual isolation remains authoritative on `main`.
- Soft Glass, Hybrid Glass, and EHG are legacy references.
- Do not start Stage B from Stage A2 documentation alone.

## Known issues

- `org-ehg-isolation.test.ts` has **pre-existing failures** on `main` (`.org-ehg` in `globals.css`; EHG imports outside ui-standards). Not resolved.
- 2030 worktree is dirty. Stage A2 validated Agent 2's read-only inventory and did not modify 2030.
- Live Local Validation Platform schema has 102 applied migrations, including two Personal migrations present on 2030 and absent from `main`.
- 2030 Personal is ahead of 5178 Personal on several routes and UI libraries. 5178 has Stage 1.2 isolation and Stage 2A.1 playground work that 2030 HEAD does not.
- Portfolio is not Production-ready. Historical phase closeouts remain as previously recorded.
- Local Validation Admin default remains documented as **8095**; the running container was observed on **8090**. Do not change ports without authorization.
- Port **5177** is currently served by Docker `react-pos`. Stage A2 did not change runtime bindings.
- Full `ExItS.slnx` Release tests on 2026-12-20 (Stage A1): **370 failed**, 4846 passed, 5216 total. Stage A2 did not re-run or fix them.
- Agent 2 Consumer handoff was validated and incorporated: timestamp `2026-12-20T13:49:34+03:00`, 2030 HEAD `aef2d3b69`, `main` HEAD `69e5a4cd7`.
- 2030 dirty tree includes uncommitted Personal reminder-sheet, cart, and sidenav work. Stage A2 did not checkpoint it.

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

## Canonical documents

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

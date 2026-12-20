# Enterprise architecture and product portfolio

[Project state](../../PROJECT_STATE.md) | [Architecture index](README.md) | [Roadmap](stage-a-to-e-migration-roadmap.md)

**Status:** Stage A1 discovery record, Stage A2 design pointers, and Stage B0 authorization overlay.
**Does not authorize** application migration, port changes, B3, B7, or new product implementation.

This document separates **current implementation**, **recorded Stage A1 direction**, **Stage A2 recommendations**, **B0 authorized direction**, and **future product plans**. Detailed A2 design: [stage-a2-enterprise-architecture-and-migration-design.md](stage-a2-enterprise-architecture-and-migration-design.md). B0/B1 baseline: [stage-b0-b1-authorization-and-business-baseline.md](stage-b0-b1-authorization-and-business-baseline.md).

## 1. Current implementation (verified 2026-12-20)

ExItS is a multi-product portfolio repository. The operational browser stack today is:

- Platform API and POS API on ASP.NET Core.
- Separate PostgreSQL databases: Platform and POS. Code defaults use `ExItS_Platform` and `ExItS_PinoyBusinessPOS`. Live Local Validation databases are `exits_platform` and `exits_pos`. No cross-database foreign keys.
- Personal operational tables currently live in the Platform database. That is current implementation, not the Stage A2 target.
- One combined React + TypeScript + Vite PWA, `ExItS.PinoyBusinessPOS.React`, that currently hosts Personal, Organization, and POS.
- A separate React Platform Admin app.

Identity classes remain Personal/Owner, Organization staff, and Platform Admin. See [identity boundaries](personal-organization-identity-boundaries.md) and [ADR-016](../decisions/ADR-016-account-profile-isolation.md) / [ADR-017](../decisions/ADR-017-scope-bound-sessions.md).

Two live copies of the combined client exist:

| Port | Worktree | Branch | Implementation |
|---|---|---|---|
| 2030 | `ExItS-Shadcn` | `feat/exits-shadcn-ui` | Current Personal. Also still hosts Organization and POS. Protected. |
| 5178 | `ExItS-SaaS` | `main` | Existing POS and legacy Personal reference / migration source. |
| 5177 | Local Validation | tree that feeds validation | Combined React preview. Exclusive port. |

Both 2030 and 5178 currently proxy to the same fast-local APIs **5288** / **5290** and share Local Validation database volumes.

## 2. Recorded Stage A1 direction

- Consumer is an independent cross-product consumer application.
- Personal Finance remains a functional domain within Consumer.
- A Consumer user may participate as a customer across multiple products and may become a business owner.
- Business is a classification and a potential common design foundation for independent business products.
- PinoyBusinessPOS remains an independent retail product. Future products stay independently owned.

This direction is recorded. It is not the current runtime split.

## 3. Proposed architecture (not implemented)

Stage A2 recommendations, awaiting owner approval where marked in the [decision register](stage-a2-decision-register.md): independent Pinoy One on 2030; independent POS on 2031; Platform identity database; dedicated Consumer database; per-app cookie/host isolation.

Stage B proposes separating Consumer from Business POS while preserving behavior, identity, and database ownership. B0 authorized the freeze and later-split direction. B1 records the POS baseline. B2 recorded schema and API evidence; reconciliation is blocked. B3 and later are not started. Proposed local UI ports:

| Port | Proposed application |
|---|---|
| 2030 | Consumer (destination of the current Personal implementation) |
| 2031 | Pinoy Business POS |
| 2032 | Pinoy Buy Now Pay Later |
| 2033 | Pinoy Loan Manager |
| 2034 | Pinoy Pawn Manager |
| 2035 | Pinoy Service Pro |
| 5195 | Platform Admin |
| 5178 | Existing POS and legacy Personal migration source until cutover |

See [development environments](../development-environments.md).

## 4. Portfolio products — verified status

| Product | Current status | Operational browser app? |
|---|---|---|
| ExItS Platform | Implemented | Platform Admin React |
| PinoyBusinessPOS | Implemented | Combined React client |
| Personal (current name for Consumer precursor) | Implemented inside the combined React client | Yes, on 2030 and 5178 |
| Pinoy Buy Now Pay Later | Solution projects and domain types exist; product docs still say implementation not started | No verified BNPL UI or port |
| Pinoy Loan Manager | Planning docs plus identity scaffold | No |
| Pinoy Pawn Manager | PPM-01 scaffold | No |
| Pinoy Service Pro | Documentation only | No |

Do not describe BNPL, Loan, Pawn, or Service Pro as operational products.

## 5. Ownership boundaries that remain in force

- Platform owns shared identity, commercial catalog, subscriptions, entitlements, and Platform Admin.
- Each product owns its operational domain and database.
- POS must not contain PHI.
- UI projects must not reference Infrastructure, EF Core, or Npgsql.
- Personal, Organization staff, and Platform Admin identities stay distinct.
- No application may read another product's operational tables.

## 6. Related documents

- [Stage B0/B1 baseline](stage-b0-b1-authorization-and-business-baseline.md)
- [Stage A2 design](stage-a2-enterprise-architecture-and-migration-design.md)
- [Stage A2 decision register](stage-a2-decision-register.md)
- [Consumer architecture](consumer-architecture.md)
- [Business product architecture](business-product-architecture.md)
- [Application ownership and dependencies](application-ownership-and-dependency-boundaries.md)
- [Client experience boundaries](client-experience-boundaries.md) — current MVP client map
- [Repository boundaries](../engineering/repository-boundaries.md)
- [Approved architecture summary](../engineering/approved-architecture-summary.md) — historical Platform/POS implementation entry; Stage A state lives in `PROJECT_STATE.md`

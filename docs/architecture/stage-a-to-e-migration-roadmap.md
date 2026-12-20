# Migration roadmap — Stages A to E

[Project state](../../PROJECT_STATE.md) | [Enterprise architecture](enterprise-architecture-and-portfolio.md)

**Status:** Stage A1 documented this roadmap. Stage A2 and later stages are **not authorized** by this document.
**Historical phases 1–29** remain the delivery numbering for Platform/POS work. Stage A–E is a separate architecture-migration workstream.

Stage 2A.1 playground modernization is complete on `main`. Stage 2A.2 and later visual work are **paused**.

## Stage A — Architecture discovery and planning

**Depends on:** current 2030 and 5178 trees remaining available.

| Substage | Scope | Status |
|---|---|---|
| A1 | Discovery, documentation, continuity, Git sync of `main` | This phase |
| A2 | Detailed migration design after A1 acceptance | Not started; not authorized here |

**A1 acceptance:**

- 2030 inspected read-only and left uncommitted
- Current vs planned ports recorded
- Feature parity and risks recorded without invented findings
- `PROJECT_STATE.md` and canonical docs updated
- Reviewed `main` commits pushed if checks succeed

**A1 rollback:** revert documentation commits on `main` only. Do not reset 2030.

**A1 verification:** Git hashes, doc links, Stage 2A.1 tests, solution restore/build/test as recorded in the A1 report.

## Stage B — Consumer consolidation and POS separation

**Depends on:** accepted Stage A design, explicit authorization, 2030 protection.

**Scope:** make Consumer an independent app from the current 2030 Personal implementation; separate Business POS from that app; keep Platform Admin separate.

**Out of scope:** new BNPL/Loan/Pawn/Service Pro product implementation; Business visual redesign; production cutover.

**Acceptance:**

- 2030 Personal features preserved
- 5178 POS features preserved
- Identity, session, and database ownership unchanged unless separately authorized
- No 5178-over-2030 replacement
- Rollback path to the pre-split combined clients

**Verification:** route/feature matrix, auth/session, PWA/offline scope, API ownership, build/tests.

**Rollback:** keep 2030 and 5178 runnable until acceptance.

## Stage C — Independent UI standards and design systems

**Depends on:** Stage B application split, or an authorized equivalent.

**Scope:** Consumer and Business each own UI standards. Shared primitives may remain technical, not a silent restyle of the other experience.

**Acceptance:** isolation guards, playgrounds, and no cross-experience leakage.

**Paused predecessor:** Stage 2A.2+ visual work on the combined 5178 client stays paused unless the owner resumes it.

## Stage D — Business POS modernization

**Depends on:** separated Business POS app and Stage C Business standards.

**Scope:** modernize Pinoy Business POS on its own app. Do not modernize it by restyling Consumer.

**Acceptance:** POS workflows, offline, entitlements, and staff identity remain intact.

## Stage E — Future product expansion

**Depends on:** Platform contracts, explicit product authorization, and independent databases.

**Scope:** BNPL, Loan Manager, Pawn Manager, Service Pro, and later products on proposed ports 2032–2035.

**Acceptance:** each product is independently operable. Scaffolds and planning docs are not operational products.

## Cross-stage rules

- Do not skip authorization between stages.
- Do not change ports as a side effect of documentation.
- Do not claim EHG isolation failures resolved until the tests pass.
- Preserve historical ADR and phase numbering.

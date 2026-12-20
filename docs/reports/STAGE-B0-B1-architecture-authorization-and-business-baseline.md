# Stage B0–B1 — Architecture authorization and business baseline

| Field | Value |
|---|---|
| Status | B0 recorded. B1 POS baseline recorded from `main` source. Agent 2 Consumer checkpoint validated. B2 not started. |
| Date | 2026-12-20 |
| Workstream | Stage B — B0 and B1 only |
| Authorization | Owner accepted A2 and authorized B0 and B1 only, including Agent 2 non-destructive Consumer checkpoint |
| Next phase | B2 only after explicit owner authorization |

## Delivered

- B0 authorization freeze and agent responsibilities
- Pinoy One employment lifecycle documentation without runtime change
- Employment-document reconciliation
- Source-grounded POS preservation matrix
- Recoverable `main` source checkpoint `61b241b1d`
- Validated Agent 2 Consumer checkpoint `c30bbe170`

## Explicit exclusions

- No application source, database, package, port, server, or UI changes
- 2030 remains protected; Agent 1 did not modify it
- B2 and later not started
- Test failures not fixed or waived
- Production readiness not claimed

## Persistence / migrations

Inspected only. No migration applied.

Live Local Validation Platform schema remains ahead of `main` by two Personal migrations present on the 2030 worktree. This discrepancy is unresolved baseline evidence.

## API / UI capability

No new runtime capability. B1 inventoried existing POS routes and source on `main`. Live cashier walkthrough was not re-proved. Agent 2 Consumer baseline is a recoverable source checkpoint; live 2030 runtime was not re-walked.

## Architecture

See [B0/B1 canonical baseline](../architecture/stage-b0-b1-authorization-and-business-baseline.md).

## Agent 2 integration

Validated handoff `C:\Users\speed\Desktop\ExItS-B1-Handoff\consumer-checkpoint.md`, timestamp `2026-12-20T14:10:02+03:00`. Recovery bundle, checksums, restore tree, original 2030 HEAD/index/dirty files, and Consumer route inventory were independently checked. Isolated recovery tests were reported 43/43 passed; Agent 1 did not re-run them.

## Security limitations

Development-stage authentication remains non-production. Cookie scope remains host-based. Ports do not isolate `.ExItS.Platform.Auth`. Current staff employment remains single active employer per product.

## Portfolio independence

No nested foreign product tree was added. BNPL / Loan / Pawn / Service Pro remain non-operational.

## Risks / open decisions

See decision register B0 overlay, pending A2-D05 through A2-D25, and [risks](../risks-and-issues.md) R-135 through R-144.

Pending: dedicated Consumer database; independent Consumer API; cookie isolation; deployment separation; multiple employers; B2 and later.

## Files / docs changed

Root: `PROJECT_STATE.md`, `AGENTS.md`, `README.md`, `PRODUCT.md`, `FILE-MANIFEST.md`.
Architecture: B0/B1 baseline, A2 design pointer, decision register overlay, roadmap, session handoff, enterprise/Consumer/Business/ownership docs.
Employment reconciliation: user-creation-flow §9.1, P19, authorization matrix §9, EXITS-ORG-STAFF-INVITE-01.
Indexes, risks, repository boundaries, portfolio vision, decisions README, Cursor project-state rule.

## Build / test / Git evidence

Stage B0/B1 is documentation and baseline work. Full `ExItS.slnx` tests were not re-run. A1 evidence remains unresolved: **370 failed**, 4846 passed, 5216 total. `org-ehg-isolation.test.ts` remains two pre-existing failures.

| Check | Result |
|---|---|
| Documentation relative links in B0/B1 files | Pass on Agent 1 files |
| `git diff --check` | Pass after trailing-whitespace fix |
| Agent 2 recovery hashes / bundle / restore tree | Pass |
| Original 2030 HEAD / index / dirty 13+3 files | Unchanged |
| Application source / DB / ports | Unchanged |
| Agent 2 isolated tests | Reported 43/43 passed; not re-run by Agent 1 |
| Stage B0/B1 documentation | `37541cbdf` |
| Stage B0/B1 hash record | `eb0d1b8a8` |

## Exact next work package

Owner review of B0/B1. Do not start B2 from this report.

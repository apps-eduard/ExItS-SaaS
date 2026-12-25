# Migration roadmap — Stages A to E

[Project state](../../PROJECT_STATE.md) | [Enterprise architecture](enterprise-architecture-and-portfolio.md) | [A2 design](stage-a2-enterprise-architecture-and-migration-design.md)

**Status:** Stage A2 designed this roadmap. B0–B2 are complete, including the B2 corrective and payment closure. B3 (A2-D10 session isolation) is implemented on `main` (2026-12-21). B4 and B5 were authorized in parallel, integrated on `integration/b4-b5` and **merged into `main` on 2026-12-22** (fast-forward to `fae14864f`; see the [B4+B5 report](../reports/STAGE-B4-B5-integration.md)). **B6** (storage, PWA and checkout recovery isolation, including B6.1.3–B6.1.6 final PWA financial integrity remediation accepted at `a4b56771f`; [B6 report](../reports/STAGE-B6-storage-isolation.md)) and **Stage M-3.1 / M-3.1.1 / M-3.1.2** (POS backend checkout concurrency, contract remediation, and explicit Owner Architecture Decision permanently decommissioning all `.NET MAUI` / `LocalStore` SQLite components accepted at `f67aadbce`; [M-3.1.2 report](../reports/STAGE-M31-pos-checkout-concurrency-reliability.md), [MAUI Decommission Report](../reports/MAUI_DECOMMISSION_REPORT.md)) passed independent acceptance and were integrated onto `integration/b6-storage` under owner-authorized **Stage B6.2** (backend merge `93a8bffb2`, frontend merge `dd32f36ec`). B6.3 independent acceptance of `integration/b6-storage` `e9fd232585` is **PASS**. Owner-authorized Stage B6.4 resolved hygiene notes, fast-forward merged `integration/b6-storage` into `main` at `07c59f002`, and verified the merged tree. B6.4 independent acceptance of `main` `ab2cb4c0f` is **PASS**. Owner authorized formal **B6 closure** (2026-12-23). Owner authorized **B7.1 foundation only** on `feat/b7-consumer-foundation`. Runtime cutover, `main` merge, and B8 are not authorized. Dedicated Consumer database separation is a mandatory pre-production requirement. Production cutover has not occurred. Live databases were not reconciled or migrated.
**Historical phases 1–29** remain the delivery numbering for Platform/POS work. Stage A–E is a separate architecture-migration workstream.

Stage 2A.1 playground modernization is complete on `main`. Stage 2A.2 and later visual work are **paused**.

## Stage A — Architecture discovery and planning

**Depends on:** current 2030 and 5178 trees remaining available.

| Substage | Scope | Status |
|---|---|---|
| A1 | Discovery, documentation, continuity, Git sync of `main` | Complete at `69e5a4cd7` |
| A2 | Detailed migration design after A1 acceptance | Design complete; owner later authorized B0 and B1 only |

**A1 acceptance:** 2030 inspected read-only; ports, parity, and risks recorded; canonical docs updated; reviewed `main` commits pushed.

**A2 acceptance:**

- Design and decision register distinguish implemented, recommended, and owner-pending items
- Database, identity, cookie, UI, risk, and Stage B subphases documented
- Agent 2 Consumer handoff integrated or explicitly marked pending
- No application extraction, DB migration, port change, or 2030 modification
- Reviewed A2 documentation commits pushed if checks succeed

**A2 rollback:** revert A2 documentation commits on `main` only. Do not reset 2030.

## Stage B — Consumer consolidation and POS separation

**Depends on:** accepted Stage A2 design, explicit Stage B authorization, 2030 protection. B0–B3 were authorized and are complete. B4 and B5 are complete and merged into `main` (2026-12-22). B6 is formally closed on `main`. B7.1 foundation is authorized on a feature branch; cutover and B8 are not authorized.

**Scope:** make Pinoy One an independent app from the current 2030 Personal implementation; separate Business POS from that app; keep Platform Admin separate.

**Out of scope:** new BNPL/Loan/Pawn/Service Pro product implementation; Business visual redesign; production cutover; treating test data as permanent production records.

**Stage-level acceptance:**

- 2030 Personal features preserved
- 5178 POS features preserved
- Identity classes unchanged
- Session and database ownership unchanged unless a later B subphase is separately authorized
- No 5178-over-2030 replacement
- Rollback path to the pre-split combined clients

**Verification:** route/feature matrix, auth/session, PWA/offline scope, API ownership, build/tests.

**Rollback:** keep 2030 and 5178 runnable until acceptance.

### Stage B subphases (B0–B6 complete on `main`; B6 formally closed 2026-12-23; B7.1 foundation authorized on a feature branch; cutover and B8 not started)

Agent 1 owns `main` / 5178 POS reference, Platform/POS APIs, and canonical docs.
Agent 2 owns protected 2030 Consumer analysis and, after authorization, 2030 Consumer extraction.

| Subphase | Owner | File ownership | Prerequisites | Acceptance | Checkpoint / rollback |
|---|---|---|---|---|---|
| B0 Authorization freeze | Owner + Agent 1 | Docs only | A2 accepted; B0 authorized | Written start order; 2030 still protected; no source split | Revert docs if start is withdrawn |
| B1 Baseline lock | Agent 2 on 2030; Agent 1 on 5178 | Agent 2: 2030 read/inventory. Agent 1: `main` POS/docs | B0; owner-authorized non-destructive 2030 checkpoint | Agent 2 Consumer checkpoint `c30bbe170` validated; Agent 1 POS matrix recorded; dirty 2030 preserved externally | Inventories only; no overwrite |
| B2 Schema and API freeze | Agent 1 | Platform/POS API contracts; migration lists | B1 complete; B2 separately authorized | Complete 2026-12-21: `main` Platform 102 / POS 148 migration IDs aligned with 2030/LV; corrective fixes R1–R6; online GCash/Card Coming Soon closure (R-148) | Revert B2 corrective commits only; live databases untouched |
| B3 Session and cookie design implementation | Agent 1 | Auth cookie policy, Vite proxy cookie rewrite, session gates | B2 owner review; owner decision A2-D10 | **Complete 2026-12-21.** Consumer, POS, and Admin sessions do not authorize each other on configured hosts; ports are not the isolation mechanism. See [B3 design](stage-b3-session-and-authentication-isolation.md) | Remove `ExItSApplicationHosts` / `EXITS_ISOLATED_APP_HOSTS` to return every host to legacy cookies, or revert B3 commits |
| B4 Consumer UI extraction | Agent 2 | Future Pinoy One package from 2030 Personal | B1–B3 | **Complete; merged into `main` 2026-12-22.** `ExItS.PinoyOne.Web` on `one.exits.localhost:2130` (temporary development port) runs Consumer features without Business screens; protected 2030 is unchanged. See [B4 design](stage-b4-pinoy-one-consumer-application.md) | Keep 2030 runnable; revert the B4 merge on `main` with revert commits ([runbook](../runbooks/b4-b5-integration.md#rollback)) |
| B5 POS UI separation | Agent 1 | POS/Organization package toward proposed 2031 | B4 or parallel after B3 if owner allows | **Complete; merged into `main` 2026-12-22.** `ExItS.PinoyBusinessPOS.Web` on `pos.exits.localhost:2031` runs Business workflows without Consumer screens; staff and owner login and cross-application acceptance verified against real APIs. See [B5 design](stage-b5-pinoy-business-pos-application.md) | Revert the B5 merge on `main` with revert commits; 5178/5177 combined client unchanged |
| B6 PWA / IndexedDB / offline isolation | Agent 2 Consumer stores + POS backend concurrency/MAUI retirement; Agent 1 POS stores | Offline DB names, manifests, service workers, POS checkout recovery & backend concurrency | B4–B5 | **Formally closed 2026-12-23** after B6.4 independent acceptance **PASS** on `ab2cb4c0f`. Each app owns only its named caches, worker, keys and databases; Business online checkout is crash-safe with server reconciliation, scope-overflow durability and 6-method payment-reference parity; POS backend concurrency, dual-compatible idempotency and legacy `.NET MAUI` retirement are on `main`. See [B6 report](../reports/STAGE-B6-storage-isolation.md) and [M-3.1.2 report](../reports/STAGE-M31-pos-checkout-concurrency-reliability.md) | Revert the B6 merge on `main` with revert commits; storage names are additive and legacy keys migrate forward ([recovery runbook](../runbooks/b6-checkout-recovery.md)) |
| B7 Consumer database separation | Agent 1 | Consumer DB + Platform identity DB | B6 closed; B7.1.1 merged; B7.3.2D and B7.4.1 accepted; B7.5 authorized; later cutover authorization | B7.1.1 foundation merged to `main`. B7.5 combined Consumer architecture is on `integration/b75-consumer-combined`. Cutover still requires no Personal operational tables in Platform and an authorized runtime switch | Restore pre-split dumps; do not delete volumes without approval. B7.5 is not merged |
| B8 Stage B acceptance | Both agents | Docs, matrices, hashes | B4–B6; B7 required before production | Feature, auth, offline, and ownership gates pass; combined clients retired only after acceptance | Keep 2030/5178 until owner signs off |

**Dependency order:** B0 → B1 → B2 → B3 → B4 and B5 → B6 → B7 architecture → B7.1 foundation (authorized) → later B7 cutover (separately authorized) → B8. Dedicated Consumer database separation is mandatory before production. Do not cut over runtime from B7.1 alone.

**Stage B migration gates:**

- 2030 remains the Consumer source of truth
- Cookie isolation proven on chosen hosts (B3 proved it on isolated `*.localhost` development hosts; production hosts are configured at cutover)
- No cross-product FKs
- EHG isolation failures are not claimed resolved unless tests pass
- Solution failures are triaged or explicitly waived by the owner before calling Stage B complete (A1 recorded 370; reduced to the B3 regression result in the [B3 report](../reports/STAGE-B3-session-and-authentication-isolation.md))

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
- Do not start Stage B from Stage A2 documentation alone.
- Do not start B2 or later from B0/B1 documentation alone.
- Do not start B3 or later from B2 documentation alone.
- Do not start B6 or B7 from B4/B5 documentation alone.
- B6 is formally closed. B7.1.1 foundation is merged to `main`. B7.5 is on `integration/b75-consumer-combined`. Do not merge B7.5, cut over, or start B8 without a later owner authorization.

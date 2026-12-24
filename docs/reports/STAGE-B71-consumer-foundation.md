# Stage B7.1 — Consumer database foundation

| Field | Value |
|---|---|
| Status | Historical B7.1 foundation report. Independent acceptance of `313b0778e` **FAIL**. B7.1.1 remediation is recorded in [STAGE-B711-consumer-foundation-remediation.md](STAGE-B711-consumer-foundation-remediation.md). Not merged to `main`. |
| Branch | `feat/b7-consumer-foundation` |
| Feature commit | `24882d0382cb03bdee43d0537e4a6a161074b03a` |
| Baseline `main` | `67ca32505` (B6 formally closed) |
| Runtime | Platform still owns the 21 `personal_*` tables. Consumer persistence is unwired. |
| Date | 2026-12-24 |

## Delivered

- `ConsumerDbContext` and initial migration covering all 21 Personal tables.
- 29 cross-owner FK replacements with identity validation and deletion lifecycle.
- Isolated provisioning, least-privilege roles, pool budget 16, Consumer backup kind.
- Disposable PostgreSQL 18 clean-init, rollback, re-apply, and backup/restore rehearsal.
- Schema-defect register and PWA/Capacitor adapter boundary documentation.

## Exclusions

No cutover, no Platform schema change, no LV mutation, no 2030 change, no Capacitor, no Consumer API, no `main` merge.

## Verification

Release build of `ExItS.slnx`: 0 errors, 96 warnings. Full suite: **5326 passed / 0 failed / 0 skipped** across 13 test projects, including Consumer integration 7/7, ArchitectureTests 237/237, Platform integration 460/460, POS integration 568/568. Disposable PostgreSQL 18: 21 tables, 0 cross-owner FKs, 11 intra-Consumer FKs, pending-pair index, clean seed, rollback/re-apply fingerprint match, least-privilege DML, Consumer backup/restore. Platform still maps 21 `personal_*` tables. Local Validation and 2030 were not modified.

## Next

Independent acceptance of B7.1. Later packages (not authorized here): Consumer API, extraction or cutover, Platform `personal_*` removal, production hosts.

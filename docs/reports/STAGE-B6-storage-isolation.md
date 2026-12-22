# Stage B6 report — Storage isolation and transaction recovery

[Project state](../../PROJECT_STATE.md) | [B6 POS design](../architecture/stage-b6-pos-storage-isolation.md) | [Checkout recovery runbook](../runbooks/b6-checkout-recovery.md) | [B5 report](STAGE-B5-pinoy-business-pos-application.md)

| Field | Value |
|---|---|
| Status | Business POS part implemented on `feat/b6-pos-storage`; integration with the Consumer part pending |
| Date | 2026-12-22 |
| Baseline | `main` `b2f4a8fc4` |
| Worktree | `C:\Users\speed\Desktop\ExItS-B6-POS` |
| Authorization | Owner authorized B6 implementation, verification, documentation and feature-branch pushes. B7, B8, production deployment and `main` merge are not authorized |

## Business POS — delivered

### PWA isolation

- Stable app identity in `src/pwa/pos-app-identity.ts`: manifest `id` `/` (keeps existing installs), scope `/`, worker `/sw.js`, cache prefix `exits-pos`.
- Workbox `cacheId: "exits-pos"`. The POS owns a cache only when its name is exactly `{exits-pos|workbox}-{precache-v2|runtime}-<origin>/` or `pos-static-fonts`.
- Workbox `cleanupOutdatedCaches` is off: it deletes any cache containing `-precache-` and the scope URL, which can hit another app's precache. `public/sw-pos-legacy-cache-cleanup.js` (loaded by `importScripts`) deletes only the two pre-B6 `workbox-*` caches for the POS scope.
- `dev-service-worker-guard.ts` and Refresh from server go through `pos-owned-service-worker-state.ts`. They unregister only a registration whose scope and script are the POS ones, and delete only POS-owned caches. Foreign registrations, caches, IndexedDB databases and storage keys are preserved.
- API, auth, checkout, payment and private responses are never cached (existing denylist, validated by `scripts/validate-pwa.mjs`). B3 application-bound auth is unchanged.

### Storage ownership and health

- `src/storage/pos-storage-ownership.ts` inventories POS-owned keys (`exits.pos-client.*`, `exits.pos.*`, eight legacy keys), the Organization offline databases (`exits-offline-Organization-*`) and the recovery journal. Personal offline databases are classified `legacy-personal` and never opened or deleted by the Business runtime.
- `src/offline/db.ts`: required-store check fails closed without deleting data; a database newer than the app opens read-only for rollback; blocked upgrades and version changes are reported and the shared connection is released.
- `src/storage/pos-storage-health.ts` reports IndexedDB and localStorage availability, quota usage, low quota (below 10% or 10 MB) and persistence. Persistent storage is requested once per tab, only when the app is installed or a checkout is unresolved. A denial is accepted. Persistence is best effort, never a guarantee.

### Crash-safe online checkout

- Recovery journal IndexedDB `exits-pos-checkout-recovery` v1, keyed by `saleId`, scoped `userId|organizationId|branchId`. It stores only the sale id, scope, shift, amount, line count, payment method, a cart fingerprint, state and timestamps. No payment secrets, credentials, tokens or cart contents.
- The attempt is written with strict durability before the request leaves. The sale id is reused as the `Idempotency-Key`.
- A lost or ambiguous response is reconciled with `GET /api/v1/pos/sales/{id}`. Recorded shows the sale; `pos.sale.not_found` frees the attempt for a retry with the same sale id; unreachable keeps the attempt unknown and blocks a new sale in that scope until the server answers.
- Web Locks (`exits-pos-checkout:<scope>`) stop a second tab from submitting; a 120 s lease is the fallback. A crashed tab releases its lock.
- Unresolved attempts survive sign-out and reload and are visible only to the same user, organization and branch.
- Nothing is replayed automatically, and no outcome is shown unless the server confirmed it. Offline checkout stays refused (ORG-PWA-ONLINE-ONLY-01).
- A PWA update and Refresh from server wait until the checkout request settles.

## Explicit exclusions

- No backend, API contract, database or migration change. The client reads the existing 409 idempotency fields (`outcomeCode`, `serverReference`).
- No new dependencies. No change to the combined client (5178), protected 2030, Platform Admin, launchers or running services.
- No B7 database extraction, B8 retirement, production deployment or UI redesign. English catalog only.

## Verification (POS branch)

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run build` | Pass; `sw.js` uses `exits-pos` and imports the scoped cleanup |
| `npm run test:pwa` | PWA validation passed |
| `npm run verify:bundle` | OK (JS 8231.0 KiB, CSS 1006.0 KiB, 31 files) |
| ESLint on changed files | Clean |
| Vitest full | 3200 tests: 3129 passed, 70 failed, 1 skipped. All 70 failures are inherited (see below) |
| New unit tests | Journal 15, reconciliation 11, storage health 7, static storage guards 5, offline rollback 4, PWA identity and ownership (30 PWA tests total) |
| Playwright B6 (production build, SW on) | 10 / 10 passed |

Playwright B6 cases: manifest identity and POS-only caches; Refresh from server preserves a foreign service worker, cache, IndexedDB database and localStorage key; lost response reconciled without a second sale; unknown outcome survives reload; browser closed mid-checkout recovered in a new tab; second tab blocked; attempt survives sign-out and is invisible to another account; quota exhaustion refuses before sending; app update deferred during checkout; offline refusal with nothing queued or sent.

### Inherited failures

- Vitest: the baseline run had 74 failures; 4 were proxy tests that failed only because Vite proxy variables leaked into that shell. The remaining failures (message parity 7, BranchManagementDetailPage 7, PurchaseOrderCreatePage.connected 14 and others) are unchanged. `rmap-20-reports` › terminology boundary times out at 5 s on unchanged `main` as well when run alone.
- Playwright: `pwa.spec` (3), `pwa-update.spec` (2) and `rmap-11-checkout-sale.spec` (4) fail identically on a clean `main` build at `b2f4a8fc4`. They expect older copy and layout (a "Sign in" heading, a status banner, a disclaimer on the summary page).

## Integration

Pending Agent 2 (`feat/b6-consumer-storage`, `CONSUMER_READY.md`). The integrated cross-app acceptance and the canonical register updates are recorded here when `integration/b6-storage` is assembled.

## Risks

- Browsers may evict storage. An evicted journal loses the local reminder of an unresolved sale; the server record and idempotency remain authoritative.
- Web Locks are absent in some older browsers; the lease fallback can make a second tab wait up to 120 s.
- The inherited stale Playwright specs above still need their own fix.

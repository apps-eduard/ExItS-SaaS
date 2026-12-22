# Stage B6 — Business POS storage isolation and transaction recovery

**Status:** Implemented on `feat/b6-pos-storage` (Agent 1). Integration on `integration/b6-storage`; not merged into `main`.
**Scope:** The independent Pinoy Business POS Web package (`src/Products/PinoyBusinessPOS/ExItS.PinoyBusinessPOS.Web`). The legacy combined client (5178, 5177) and protected 2030 are unchanged.
**Policy kept:** ORG-PWA-ONLINE-ONLY-01. No offline selling, no queue activation, no background financial replay, no payment-policy change. No backend contract change and no new dependency.

## 1. Storage inventory and ownership

Browsers partition service workers, Cache Storage, IndexedDB, localStorage and sessionStorage per origin. POS runs on its own host (`pos.exits.localhost:2031`; production preview `127.0.0.1:4231`) and Pinoy One on another (`one.exits.localhost:2130`), so the two apps cannot see each other's storage. The registry below still matters wherever an origin is shared: the legacy combined client, a production cutover onto an existing host, or local tools.

| Surface | POS-owned names | Notes |
| --- | --- | --- |
| Manifest | `id: "/"`, `scope: "/"`, `start_url: "/"` | `id` equals the id browsers already derived from `start_url`, so existing installs are kept. |
| Service worker | `/sw.js`, scope `/` | Registered by `PwaUpdateHost` (`registerType: "prompt"`, no `clients.claim`). |
| Cache Storage | `exits-pos-precache-v2-<scope>`, `exits-pos-runtime-<scope>`, `pos-static-fonts`; legacy `workbox-precache-v2-<scope>` / `workbox-runtime-<scope>` | Workbox `cacheId: "exits-pos"`. API, Platform API, POS API, auth and session routes are `NetworkOnly` and never cached. |
| IndexedDB | `exits-offline-Organization-<user>:<org>:<branch>:<installation>` (schema 7), `exits-pos-checkout-recovery` (v1) | The Business runtime opens only Organization scope. |
| IndexedDB (legacy, not opened) | `exits-offline-Personal-…` | Written by the combined client. POS never opens or deletes it. |
| localStorage | `exits.pos-client.*`, `exits.pos.*`, and the legacy keys listed in `src/storage/pos-storage-ownership.ts` | `exits.pos-client.installation-device-id.v1` keeps device registration continuity. |
| sessionStorage | `exits.smartBack.returnTo:*`, `exits.pos-client.dev-sw-cleared.v1` | Per tab. |

Code: `src/pwa/pos-app-identity.ts` (DOM-free identity constants), `src/storage/pos-storage-ownership.ts` (key and database classification).

The offline schema keeps the Personal object stores (`personalContacts`, `personalRelationships`, `personalEntries`, `personalTodos`). Removing them would need a schema downgrade on devices the combined client already upgraded; they stay empty in Business databases and are never written by the Business runtime. A guard test fails if Business source opens an offline database in any scope other than Organization.

## 2. PWA isolation

- **Cache namespace.** All Workbox caches carry the `exits-pos` prefix. Ownership is exact: a cache is POS-owned only when its name equals a POS name for the POS scope on this origin. A POS-named cache bound to another scope is not POS-owned.
- **Ownership-verified cleanup.** `clearPosOwnedServiceWorkerState` (`src/pwa/pos-owned-service-worker-state.ts`) unregisters a registration only when its scope is the POS scope on this origin, its script is same-origin `/sw.js`, and a POS precache exists. It deletes only POS-owned caches. It never touches IndexedDB, localStorage or another application's worker or cache. Used by the development guard (`dev-service-worker-guard.ts`), Refresh from server and the update fallback (`reload-app-from-server.ts`, `activate-pwa-update.ts`).
- **Legacy cache migration.** Workbox `cleanupOutdatedCaches` is not used: it deletes every cache whose name contains `-precache-` and the scope URL, which on a shared origin includes other applications' precaches. A POS add-on (`public/sw-pos-legacy-cache-cleanup.js`, loaded with Workbox `importScripts`) removes only `workbox-precache-v2-<own scope>` and `workbox-runtime-<own scope>` on activation.
- **Updates never interrupt a checkout.** `beginCheckoutSubmission()` marks a checkout request in flight. While it is in flight, the update dialog stays hidden, `canApplyPwaUpdate()` refuses, Refresh from server is disabled and `reloadAppFromServer` returns `false` without clearing anything.
- **Session.** B3 application-bound authentication is unchanged. No session, cookie or proxy behavior changed.
- `scripts/validate-pwa.mjs` (`npm run test:pwa`) enforces the manifest id and scope, the `exits-pos` cache id, the absence of `cleanupOutdatedCaches`, the cleanup add-on and the existing NetworkOnly rules.

## 3. IndexedDB versioning, recovery and health

- **Upgrade.** The offline database name carries no version; upgrades are additive in place (existing RMAP-21E behavior).
- **Blocked upgrade.** If another tab holds an older version open, the upgrade waits and `exits-pos:offline-db-upgrade-blocked` is dispatched. A tab whose connection blocks a newer version closes it, forgets its shared connection and dispatches `exits-pos:offline-db-version-change`.
- **Rollback.** An older app that meets a database upgraded by a newer app opens it at its current version without upgrading, and continues only when every store it needs exists. Otherwise it raises `OfflineDatabaseNewerThanAppError` and fails closed. Nothing is deleted, renamed or downgraded. No runtime code calls `deleteDatabase` or clears all of local or session storage (guard test).
- **Health.** `src/storage/pos-storage-health.ts` reports IndexedDB and localStorage availability, the quota estimate (low below 10% or 10 MB), persistence state and a database inventory by owner. It is exposed as a hidden `data-testid="pos-storage-health"` element.
- **Persistent storage** is requested once per tab, and only when justified: an installed (standalone) POS terminal, or a checkout whose outcome the server has not confirmed. Denied or unsupported persistence is normal; the app keeps working on best-effort storage. Browser storage is never guaranteed permanent: the user or the browser can clear it, and the server remains the record of every sale.

## 4. Crash-safe online checkout

Server contract (unchanged): `POST /api/v1/pos/sales` with `Idempotency-Key = saleId`. The POS idempotency service records only successes. The same sale id with the same payload replays the recorded sale; with a different payload it answers 409 `conflict_payload_mismatch`. `GET /api/v1/pos/sales/{saleId}` (ViewSales, organization-scoped) answers 404 `pos.sale.not_found` for an id that was never recorded. A sale id can therefore produce at most one sale.

**Journal.** `src/features/checkout/checkout-recovery-journal.ts`, IndexedDB `exits-pos-checkout-recovery`. One open attempt per scope (`userId|organizationId|branchId`). A record holds only: sale id, scope, shift id, amount, line count, payment method name, two SHA-256 transaction fingerprints, state, a revision counter, timestamps and a tab lease. It never holds payment references, customer details, cart contents, credentials or tokens (guard test). Writes use strict durability.

**Transaction identity (B6.1).** `cartFingerprint` is a one-way SHA-256 of the canonical wire payload that would be sent: products, quantities, units, discounts, price overrides, payment method, customer association, quotation and amount to pay (`checkout-transaction-identity.ts`). The sale id and seller header are excluded because they are not part of what is being sold. It is written once when the attempt is created and never rewritten, so the attempt keeps the identity of the cart it was first sent for. `submittedFingerprint` follows the cart last sent under that id. The page treats a recorded or reconciled sale as "this cart" only when both fingerprints equal the current cart's (`attemptBelongsToCart`). A sale with the same total and line count but a different cart is shown as an earlier sale; the cart is not cleared and no paid receipt appears. Records written by the first B6 build carry a different fingerprint and never match, so they are also treated as an earlier sale (the safe direction).

**Concurrency (B6.1).** Every journal transition is one IndexedDB read-modify-write transaction with a guard: `observed` (the revision and state this tab last read) and `owned` (this tab holds the lease). A stale or foreign transition returns `changed`, a removed record returns `gone`, and neither writes. `claim` takes `expectSaleId`: a retry that began from attempt X and finds X gone or replaced returns `changed`, which the page reports as "handled in another window". A retry is therefore never turned into a fresh sale id by another tab's resolution. Each tab's cart is in memory per tab, so a different tab can hold a different cart; the fingerprint decides, not the tab.

**States.** `submitting` (the request may be on the wire), `unknown` (sent, outcome not known), `not_recorded` (the server confirmed absence; the id stays reserved), `unverified` (the server answered but this session may not read sales; the id stays reserved and may only be sent again). A record is deleted only when the server confirms the sale.

**Flow** (`CheckoutCashPage` → `prepareCheckoutSubmission` in `checkout-reconciliation.ts`):

1. Take the scope's Web Lock (`navigator.locks`, `ifAvailable`). Another tab holding it means "busy": nothing is sent. The browser releases the lock when a tab closes or crashes. Without Web Locks, the stored 120-second lease decides.
2. Claim in one IndexedDB transaction, before any request is sent. An open `unknown` attempt (or a `submitting` attempt whose tab is gone) must be reconciled first by `GET /sales/{saleId}`: recorded → the record is completed and the cashier sees the earlier sale (if both fingerprints match the current cart, the page shows the sale summary instead of sending again); not recorded → the same sale id is reused; cannot verify → the same sale id is reused; unreachable → nothing is sent; record removed or replaced by another tab while reconciling → `resolved_elsewhere`, nothing is sent. Reconciliation loops for at most four rounds and never creates a fresh sale id for a retry. Lookup outcomes: 404 with `pos.sale.not_found` is "not recorded"; 401, 403 and any other 404 are "cannot verify"; 408, 429, 5xx and network failures are "unreachable" (429 is reported as throttled). **Check again** always asks the server when the browser is online and this tab may act, including for an unverified attempt, and keeps the unresolved identity when the answer is unreachable or cannot verify.
3. If the journal cannot be written (no IndexedDB, quota exceeded, write failure), checkout is refused with an explanation. Nothing is sent without a durable record.
4. Send with the claimed sale id inside `beginCheckoutSubmission()`.
5. Success → complete the record. Rejected (4xx) → `not_recorded`, id kept. 409 `conflict_payload_mismatch` → the id already holds an earlier sale; this cart was not charged. Ambiguous (network failure, 408, 5xx, unknown error) → `unknown`, then one immediate GET: recorded → success flow; not recorded → normal error; otherwise the recovery card explains the unknown outcome.

On page load, an open attempt in the scope is reconciled by GET only and shown as a recovery card (`data-testid="checkout-recovery"`). There is never an automatic POST replay. Sign-out does not delete records; another user or organization on the device never sees them (scope key). A cleared browser loses the journal; the server's idempotency still prevents duplicates for any retry that reuses an id, and the sale itself remains on the server.

## 5. Verification

Unit (Vitest): journal claims, leases, Web Locks, unknown conversion, reuse, quota exhaustion, interrupted writes, unsupported storage, account isolation; reconciliation classifications; offline database rollback, missing-store fail-closed, blocked upgrade, version change; ownership cleanup with foreign workers and caches; in-flight update guard; storage health and persistence; static storage guards.

Browser (Playwright, production preview, `e2e/b6-pwa-isolation.spec.ts` with the service worker enabled; `e2e/b6-checkout-recovery.spec.ts`): manifest identity and cache names; Refresh from server preserving a foreign worker, cache, IndexedDB database and localStorage key; lost response reconciled without a second sale; unknown outcome surviving reload; browser closed mid-checkout; two tabs; sign-out and another account; quota denial; update deferred during checkout; offline refusal.

B6.1 additions: `checkout-recovery-b61.test.ts`, `checkout-recovery-concurrency.test.ts`, `checkout-transaction-identity.test.ts` and `use-checkout-recovery.test.tsx` (changed carts with identical totals, delayed 403, 429 and 404 in a second tab, stale views, replaced attempts, reload, account switch, with and without Web Locks, legacy records); `e2e/b61-checkout-identity.spec.ts` (same scenarios in a browser with a mock sales server, including a second tab without Web Locks); and a real-API case in `e2e/b45-business-acceptance.spec.ts` (changed cart while an earlier sale is recorded).

Evidence and results: [STAGE-B6 report](../reports/STAGE-B6-storage-isolation.md). Operations: [B6 checkout recovery runbook](../runbooks/b6-checkout-recovery.md).

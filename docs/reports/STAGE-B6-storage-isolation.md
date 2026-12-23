# Stage B6 report — Storage isolation and transaction recovery

[Project state](../../PROJECT_STATE.md) | [B6 POS design](../architecture/stage-b6-pos-storage-isolation.md) | [B6 Pinoy One storage and PWA](../../src/Consumer/PinoyOne/ExItS.PinoyOne.Web/docs/b6-consumer-storage-and-pwa.md) | [Checkout recovery runbook](../runbooks/b6-checkout-recovery.md) | [B5 report](STAGE-B5-pinoy-business-pos-application.md)

| Field | Value |
|---|---|
| Status | **Formally closed** 2026-12-23. Merged into `main` under Stage B6.4 at `07c59f002`. B6.4 independent acceptance **PASS** on `ab2cb4c0f`. Remaining items are non-blocking risks and inherited test debt. B7 architecture planning is authorized; B7 implementation and B8 remain unauthorized |
| Date | 2026-12-22 (updated 2026-12-23 for B6.1.5, B6.1.6, M-3.1.2, B6.2, B6.3 and B6.4) |
| Baseline | previous `main` `b2f4a8fc4`; B6.2 integration baseline `e6404aaea7`; B6.3 accepted HEAD `e9fd232585`; B6.4 hygiene/merge HEAD `07c59f002` |
| Worktrees | Business `C:\Users\speed\Desktop\ExItS-B6-POS` / `ExItS-B613`, Consumer (Agent 2) `C:\Users\speed\Desktop\ExItS-B6-PinoyOne`, Backend `C:\Users\speed\Desktop\ExItS-M31`, integration `C:\Users\speed\Desktop\ExItS-B6-Integration`, canonical `C:\Users\speed\Desktop\ExItS-SaaS` |
| Branches | `feat/b6-pos-storage` (`f3dc14816`), `feat/b6-consumer-storage` (`1daecbcce`), `fix/m3-pos-checkout-concurrency` (`f67aadbce`, merged at `93a8bffb2`), `fix/b613-checkout-isolation` (`a4b56771f`, merged at `dd32f36ec`), `integration/b6-storage` (B6.4 hygiene `07c59f002`), `main` (fast-forwarded to the B6.4 tree) |
| Authorization | Owner authorized B6 implementation, M-3.1.2, B6.2 integration, B6.4 final main integration after B6.3 **PASS**, and formal B6 closure after B6.4 independent acceptance **PASS**. B7 architecture planning is authorized. B7 implementation, B8 and production deployment are **not** authorized |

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
| Playwright B6 (production build): `b6-pwa-isolation` 2 with the service worker enabled; `b6-checkout-recovery` 8 with the worker blocked (corrected in B6.1.3, R-201) | 10 / 10 passed |

Playwright B6 cases: manifest identity and POS-only caches; Refresh from server preserves a foreign service worker, cache, IndexedDB database and localStorage key; lost response reconciled without a second sale; unknown outcome survives reload; browser closed mid-checkout recovered in a new tab; second tab blocked; attempt survives sign-out and is invisible to another account; quota exhaustion refuses before sending; app update deferred during checkout; offline refusal with nothing queued or sent.

### Inherited failures

- Vitest: the baseline run had 74 failures; 4 were proxy tests that failed only because Vite proxy variables leaked into that shell. The remaining failures (message parity 7, BranchManagementDetailPage 7, PurchaseOrderCreatePage.connected 14 and others) are unchanged. `rmap-20-reports` › terminology boundary times out at 5 s on unchanged `main` as well when run alone.
- Playwright: `pwa.spec` (3), `pwa-update.spec` (2) and `rmap-11-checkout-sale.spec` (4) fail identically on a clean `main` build at `b2f4a8fc4`. They expect older copy and layout (a "Sign in" heading, a status banner, a disclaimer on the summary page).

## Pinoy One (Agent 2) — delivered

Summarized from Agent 2's handoff; design in the package's [B6 storage and PWA document](../../src/Consumer/PinoyOne/ExItS.PinoyOne.Web/docs/b6-consumer-storage-and-pwa.md).

- Every key is declared once under `pinoy-one.` with a device, account, session or intent scope and accessed through one registry that never throws on denied or full storage. `guard:boundaries` rejects direct Web Storage access elsewhere. Legacy Pinoy One keys move once into the namespace; Business keys are never touched.
- Sign-out, expiry or an account change cancels queries and clears the query cache, antiforgery and buyer tokens and session/intent storage; tabs re-check over `pinoy-one.session.v1`.
- Worker `/sw.js`, scope `/`, manifest id `/?app=pinoy-one`, `cacheId` `pinoy-one`; API, auth and session requests are network-only; `cleanupOutdatedCaches` off; cleanup touches only Pinoy One's worker and caches.
- No app-owned IndexedDB, no offline mutation and no financial replay (PERS-WEB-ONLINE-ONLY-01).

## Integration

`integration/b6-storage` was created from `origin/main` `b2f4a8fc4`. `feat/b6-pos-storage` (merge `43885a343`) and `feat/b6-consumer-storage` (merge `c76632f01`) merged without conflicts. The Consumer branch touches only `src/Consumer/PinoyOne/ExItS.PinoyOne.Web/`; the Business branch touches only the Business Web package, its tooling and docs. No backend file changed.

| Check (integration head) | Result |
|---|---|
| Release build `ExItS.slnx` | 0 errors, 105 existing warnings |
| ArchitectureTests | 232 / 232 |
| Business: clean install, typecheck, build, `test:pwa`, `verify:bundle` | Pass (JS 8230.9 KiB, CSS 1006.0 KiB, 31 files) |
| Pinoy One: clean install, typecheck, `test:pwa`, `guard:boundaries`, `guard:bundle` | Pass (bundle OVER lines are the proposed budgets, as at baseline) |
| Business Vitest | 3200 tests: 3129 passed, 70 failed (27 files, all inherited), 1 skipped |
| Pinoy One Vitest | 1562 tests: 1543 passed, 19 failed (all on Agent 2's inherited list), 0 skipped |
| Pinoy One Playwright | Mocked 17 passed, 13 live skipped; PWA 14 / 14 |

`UiStandardsPage` (Business) timed out once while both suites ran in parallel and passes alone. The full .NET regression was not rerun because no backend file changed; `main`'s 5379 / 5379 applies.

### Cross-application acceptance (disposable stack)

Fresh disposable stack (PostgreSQL 25571, Mailpit 25572/25573, Platform 6488, POS 6490), fixtures from `b45-fixtures.mjs`. Both apps ran as production previews with service workers: POS on `pos.exits.localhost:2031`, Pinoy One on `one.exits.localhost:2130`. The Platform API's only established database connections were to 25571 (`exits_platform_isolated`), which covers R-179 for this run. The POS API's disposable-database guard accepted the stack.

| Suite | Result |
|---|---|
| `-B6Storage`: Business refresh, sign-out and site-data clear leave Pinoy One intact | Pass |
| `-B6Storage`: a real Business service-worker upgrade (rebuilt `dist`, update dialog, reload) leaves Pinoy One intact | Pass |
| `-B6Storage`: Pinoy One sign-out and site-data clear leave the Business app intact | Pass |
| Live lost response: the real POS API records the sale, the response is dropped, the app reconciles by reading it | Pass: one POST, one `SaleDeduction -1`, empty journal |
| B4+B5 Business acceptance (regression) | 7 / 7 |
| B4+B5 cross-application handoff (regression) | 2 / 2; seller fulfilment skipped (no pending Pinoy One order) |

"Intact" means the same service-worker registrations, and a superset of caches, IndexedDB databases and localStorage keys, including a planted marker key and database, with the same session cookie and `auth/me` 200.

## B6.1 — Critical transaction recovery corrections (2026-12-22)

An independent review reproduced three defects in the B6 checkout recovery. Each was reproduced with a failing regression test before the fix.

| # | Defect | Correction |
|---|---|---|
| 1 | A recorded earlier sale was treated as "this cart" when only the total and line count matched, so a different cart could be cleared and shown as paid | One-way fingerprint of the full wire payload, written once and never rewritten; `submittedFingerprint` follows the last cart sent; `attemptBelongsToCart` needs both to match |
| 2 | Tab A confirmed and removed the journal entry; tab B's delayed 403/429 then prepared a fresh sale id while reporting a reuse | Revision-guarded journal transitions (`observed`, `owned`), `claim({expectSaleId})`, `resolved_elsewhere` plan and view, bounded reconcile rounds; a retry never becomes a fresh sale id |
| 3 | Check again returned early for an unverified attempt without asking the server | Genuine lookup whenever online and permitted; 401, 403, unexpected 404, 408, 429, 5xx and network failures classified; unresolved identity kept |

No backend, API contract, database, migration or dependency change. Online-only checkout, business policies and the 409 contract are unchanged. No automatic replay. Commits on `integration/b6-storage`: fix `b1c782a2d`, docs `f24915750`.

Verification:

| Check | Result |
|---|---|
| Regression tests before the fix | Defect 1, 2 and 3 each failed on the B6 code (unit 9 tests, 5 failed; hook 13 tests, 4 failed; browser defect 1 and 2 failed) |
| Recovery unit tests after the fix | 93 / 93 across six files; `src/features/checkout src/storage src/pwa src/offline` 294 / 294 |
| Changed carts with identical totals, concurrent tabs, delayed 403/429/404/network, reload, sign-out, account switch, legacy records, with and without Web Locks | Covered in unit and browser tests |
| Mocked browser (production build): `b6-pwa-isolation` 2 with the service worker enabled; `b6-checkout-recovery` 8 and `b61-checkout-identity` 6 with the worker blocked (corrected in B6.1.3, R-201) | 16 / 16 |
| `tsc -b`, ESLint on changed files | Clean |
| Real APIs on the disposable stack: lost response, one sale and one `SaleDeduction -1`, empty journal | Pass |
| Real APIs: changed cart while an earlier sale is recorded (new test) | Pass: one POST, the earlier sale shown, no paid receipt, one `SaleDeduction -1` for the original sale id |
| `-B6Storage` cross-app (production previews, service workers) | 3 / 3 |
| B4+B5 Business and cross-app handoff (regression) | 10 passed, 1 skipped (its pending-order precondition was consumed by the Pinoy One live run below) |
| Pinoy One live acceptance (`pinoy-one-live-acceptance.spec.ts`) | 12 / 12, including C: buyer storefront, cart, checkout, **seller fulfilment on Pinoy Business POS** and Consumer order status |
| Business Vitest inherited failures, 28 files from the pre-B6.1 full run, run at baseline `7e2dc95f1` and at the fix | 219 tests, 70 failed in both; identical failing test names; no new failure |
| Inherited Playwright (`pwa` 3, `pwa-update` 2, `rmap-11` 4) | Same 9 failures as the baseline (R-182) |
| Platform API database connections | Only to the disposable container (25571, R-179) |

Two transient failures occurred while repeating acceptance runs on the same stack: a "Failed to fetch" while opening the workspace, and sign-in timeouts after many logins. Both are the per-IP sign-in rate limit of the disposable stack (20 per 15 minutes) and passed on rerun after the window. They are not product failures; the runbook now says so.

## B6.1.1 — Transaction integrity final corrections (2026-12-22)

Baseline `2f6092c13`. Each defect was reproduced with failing tests before the fix.

| # | Defect | Correction |
|---|---|---|
| H-3 | A late checkout answer (direct success or reconciliation) for cart A, after the cashier left checkout and built cart B, cleared cart B, showed "Payment recorded" and opened A's receipt; identical carts were indistinguishable | Live cart identity in `SessionCartProvider` (instance id, revision, user/organization/branch scope, read from refs at call time). `finishRecordedSale` clears only through `clearIfCurrent`, clears the quotation only if it is the one submitted, and shows the receipt only on the same mounted checkout for the newest submission. Cart instance id is part of the transaction fingerprint |
| Messages | Unresolved and resolved-elsewhere messages promised "this cart has not been charged" | "Payment status is unknown. Check the transaction before charging again." No message claims paid, unpaid, charged or not charged without the server's answer; recorded states repeat only the server's sale number and amount. The original sale id is kept and never replaced |
| Journal | `complete(saleId)` deleted any scope's record or a newer attempt; a slow read for a previous account could become the current reference | `complete(saleId, scope, {observed, owned})` with the same guards as other transitions; recovery references reset on scope change and are written only by the current run |

No backend, API contract, database, migration or dependency change. No automatic replay, no offline checkout. B3 session isolation and B6 storage boundaries unchanged. Commits on `integration/b6-storage`: fix `3a331766c`, docs `46d3fc65a`.

| Check | Result |
|---|---|
| Before the fix (baseline code) | Unit: `checkout-recovery-b611` 15 of 36 failed, cart identity 3 of 3 failed. Mocked browser B6.1.1: 8 of 10 failed. Real API (SW blocked and SW on): cart B cleared and A's summary opened |
| After the fix: `src/cart` + `src/features/checkout` | 231 / 231 (25 files) |
| `tsc -b` | Clean |
| Mocked browser `b61-checkout-identity` (production build, service worker blocked; corrected in B6.1.3, R-201) | 16 / 16 |
| Mocked browser `b6-checkout-recovery` | 8 / 8 (one pre-existing intermittent sign-out case, R-193) |
| Delayed direct success and delayed reconciliation with cart B; identical carts; normal checkout; offline, 429, 403, unexpected 404, 5xx | Covered in unit and browser tests; pass |
| Full Business Vitest | 3242 passed, 69 failed (26 files), 1 skipped; the same failing set as the baseline (R-182, R-193) |
| Inherited Playwright | `pwa` 3, `pwa-update` 2, `rmap-11` 4, `rmap-21` 5 fail identically on the baseline |
| Real APIs, disposable stack (PostgreSQL 18 on 25571), full Business acceptance | 10 passed; 2 SW-on and 3 cross-app tests skipped in this pass |
| Real APIs with the service worker on, through a delay proxy (`workerStart > 0` proves the worker answered) | 2 / 2: delayed success and delayed reconciliation; cart B unchanged; one sale and one `SaleDeduction -1` per sale |

An earlier full live run failed because the preview was pointed at the delay proxy while the proxy runs only for the service-worker block. The runbook and the spec header now say to run that block on its own.

## B6.1.2 — Unified checkout completion and duplicate sale prevention (2026-12-22)

Baseline `27ace4e4a`. Findings from the independent audit (B6.2.1). Each defect was reproduced with failing tests before the fix.

| # | Defect | Root cause | Correction |
|---|---|---|---|
| NEW-1 (High) | A sale recorded after a lost response, confirmed by **Check again**, left the cart; Confirm (or re-entering checkout) recorded the same cart again under a new sale id: two sales, two stock deductions | Only the direct answer and the immediate check could finish a cart. The recovery hook completed the journal record on a recorded answer but never handed the sale to the cart, and the cart had no memory of the id it was sent under, so the next Confirm claimed a fresh id | One completion path (`settleRecordedSale`) for every recorded answer. The cart remembers the sale ids it was sent under; a cart that owns the sale is finished, a cart that may be that purchase is held until the cashier confirms a separate sale, and a cart with an unresolved sale is never sent under a new id (its own sale is looked up first) |
| NEW-3 | A single-window cashier saw "An earlier sale was handled in another window" after a successful check | The hook kept the removed attempt's sale id as `observedSaleId`; the next claim expected it and returned `changed` | References are cleared when a sale is settled (`observe(null)`, `forget`) |
| NEW-4 | "Transaction status could not be confirmed" stayed next to the recorded outcome | The submit error was never cleared when recovery resolved | Unresolved messages are removed once the outcome is known; one outcome is shown |

No backend, API contract, database, migration or dependency change; no journal field added. No automatic replay, no offline checkout. B3 session isolation and B6 storage boundaries unchanged. Commits on `integration/b6-storage`: fix `03d4a4328`, docs `ad3c14439`. Contract change: the B6.1.1 real-API case "a delayed success for cart A never clears an identical cart B" now has cart B held for an explicit **Sell as a separate sale** before it is sold (cart B is still never cleared, and all sale, payment and deduction assertions are kept), because from the app's side it is the same sequence as NEW-1.

| Check | Result |
|---|---|
| Before the fix (baseline code) | Unit `checkout-completion-b612`: the hook tests 5 of 5 failed (stale reference kept, no hand-off, cart's own sale not looked up, no `forget`); the module under test did not exist. Mocked browser `b612-checkout-completion` (production build): 16 of 17 failed, with 2 recorded sales and 2 stock deductions for one cart after every lookup failure (network, 403, 408, 429, unexpected 404, 500, 503), after leaving and re-entering and after another tab resolved the sale (with and without Web Locks); reconnect never finished the cart; a different cart was blocked by "another window"; an identical purchase after a recovered sale produced 3 sales instead of 2. Only "intentional identical purchases one after another" passed |
| After the fix: unit `checkout-completion-b612` | 12 / 12 |
| `src/cart`, `src/features/checkout`, `src/storage`, `src/pwa`, `src/offline` | 381 / 381 (54 files) |
| `tsc -b`; ESLint on changed files | Clean (4 pre-existing Fast Refresh warnings in `SessionCartProvider.tsx`, identical on the baseline) |
| Mocked browser, production build: `b6-checkout-recovery`, `b61-checkout-identity`, `b6-pwa-isolation`, `b612-checkout-completion` (checkout specs with the service worker blocked; only the 2 `b6-pwa-isolation` tests enable it) | 43 / 43 |
| Full Business Vitest | 3255 passed, 70 failed (26 files), 1 skipped. The 26 files also fail on the baseline; run on the baseline they give 69 failures. The extra one (`ReceiveStockPage` in-place setup dialog) failed only under full-suite load and passes 3 of 3 alone; no cart, checkout or recovery file fails (R-182) |
| Real APIs, disposable stack (PostgreSQL 18 on 25571), service worker blocked: B6, B6.1, B6.1.1 and three B6.1.2 cases | 6 / 6 |
| Real APIs with the service worker on, through the delay proxy | 3 / 3, including a lost response finished once by **Check again** through the worker |
| Persisted data after both passes (queried in PostgreSQL) | 13 sales, 13 distinct sale ids, each Completed with one `SaleDeduction -1` (13 deductions); stock 100 → 87; every sale Cash with tendered ≥ total (cash creates no provider payment attempt). Lost response + failed check + Confirm + **Check again**: 1 sale. Reload with an identical cart: held, then 2 sales after **Sell as a separate sale**. Two intentional identical purchases: 2 sales. Service-worker lost response: 1 sale |

## B6.1.3 — Checkout recovery isolation and confirmation durability (2026-12-22)

Baseline `e6404aaea` (`integration/b6-storage`). Branch `fix/b613-checkout-isolation` (fix `1f82c3f72`, docs `9129579bc`); `integration/b6-storage` and `main` were not changed. Each defect was reproduced with failing tests before the fix.

| # | Defect | Root cause | Correction |
|---|---|---|---|
| Cross-scope recovery (High, R-199) | A delayed **Check again** started by cashier A, answered after cashier B signed in on the same device, showed "Sale … was recorded for ₱75.00" to B, disabled B's Confirm and offered **Sell as a separate sale** for B's identical cart; A's recovery was then gone when A returned. A branch or organization change behaved the same way | Recorded answers were settled against the cart that was live when the answer arrived; the cart flagged links without checking their scope; the hook's run guard ignored scope changes during an await | Every answer carries its origin scope (B6-P17). Settlement acts only while the live scope matches, before and after the stock refresh; stale answers show nothing, never touch the cart and keep the record for A |
| Hold not durable (High, R-200) | Lose the response, reload and rebuild the identical cart (held), reload again without deciding (or sign out and in), rebuild and confirm: a second sale and a second deduction | The record was completed as soon as the hold was shown, and cart links live in memory, so nothing held the next rebuilt cart | The record is kept while a cart is held and completed only on finish, a different-cart notice or **Sell as a separate sale** (B6-P18). No journal field or schema change |
| Evidence wording (R-201) | Reports described mocked checkout runs as "service worker on" | Every mocked checkout `describe` uses `serviceWorkers: "block"` (since B6) | Reports, runbook, architecture and project state now separate the three evidence classes below |

No backend, API contract, database, migration, journal schema or dependency change. No automatic replay, no offline checkout. B3 authentication and B6 storage boundaries unchanged. Contract change in four older mocked tests (`b6-checkout-recovery` "unknown outcome survives reload" and "survives sign-out", `b61-checkout-identity` "tab B's delayed 403" and "stale unknown view in tab B"): each rebuilds a cart with the same items as the recorded sale, which is now held with its record kept, so each now asserts the hold and the kept record, takes the explicit **Sell as a separate sale** step, then keeps every original assertion (journal empty, no extra sale).

| Check | Result |
|---|---|
| Before the fix (baseline code) | Unit `checkout-isolation-b613`: 4 of 6 failed (the 2 passing are own-scope controls). Mocked browser B6.1.3: 4 of 7 failed: cashier B saw A's sale and was held; A's recovery was lost; a second reload and a sign-out and sign-in each gave 2 sales for 1 intended checkout |
| After the fix: unit `checkout-isolation-b613`; `checkout-completion-b612` | 6 / 6; 12 / 12 |
| `src/cart`, `src/features/checkout`, `src/storage`, `src/pwa`, `src/offline` | 387 / 387 (55 files) |
| `tsc -b`; ESLint on changed files | Clean (4 pre-existing Fast Refresh warnings in `SessionCartProvider.tsx`) |
| Mocked browser, production build, service worker **blocked** for checkout: `b6-checkout-recovery` 8, `b61-checkout-identity` 16, `b612-checkout-completion` 24 (17 B6.1.2 + 7 B6.1.3) | 48 checkout tests: 47 passed; "401 on the status check" failed once in the serial run (sign-in stayed on Choose workspace, R-193) and passed 3 of 3 alone |
| Browser with the service worker **enabled** (no checkout): `b6-pwa-isolation` | 2 / 2 |
| Real APIs, disposable stack (PostgreSQL 18 on 25571), worker blocked: cash sale, B6, B6.1, B6.1.1, B6.1.2 and the B6.1.3 hold across a reload and a sign-in | 8 / 8 |
| Real APIs with the worker **verified** (delay proxy; `controller` set, `workerStart > 0` for sale and lookup requests) | 4 / 4, including the B6.1.3 hold across two reloads (1 sale, 1 deduction) |
| Persisted data after both passes (PostgreSQL) | 16 sales, 16 distinct sale ids, exactly 1 `SaleDeduction` per sale, no deduction without a sale |
| Full Business Vitest | 3262 passed, 69 failed (26 files), 1 skipped: the inherited set; no cart, checkout or recovery file fails (R-182) |

The disposable stack seeds one cashier and one branch, so the second cashier, branch and organization cases are covered by the mocked browser and unit tests only. Open: R-202 (unverified: a stale 401 for cashier A after B signed in), R-203 (a record with an empty cart waits for the next checkout in its scope), R-204 (a different-cart notice in one tab completes the record while another tab is held). The independent audit's NEW-5 (B6.2.2, a reused `not_recorded` id marked as inherited) is outside B6.1.3 and was not changed.

## B6.1.4 — Final checkout transaction integrity and session safety (2026-12-22)

Baseline `4bc765e97f6898606caf4369ef167dd1c071686e` (`fix/b613-checkout-isolation`). Feature commit `0c88ca0d4` (`0c88ca0d42e3cc58dfa8acb2f5e9f0c1fde7ba3a`) on `fix/b613-checkout-isolation`. `integration/b6-storage`, `main` and Agent 2's `fix/m3-pos-checkout-concurrency` were not changed; zero backend (`*.cs`), schema, migration, `CHECKOUT_RECOVERY_DB_VERSION` or dependency changes. Every defect was reproduced with failing tests on `4bc765e97` before any production fix.

| # | Defect | Root cause | Correction |
|---|---|---|---|
| NEW-5 Scenario A & B (Critical, R-205) | Scenario A: `409 pos.inventory.insufficient_stock` → clear cart → new purchase returned `HTTP 201 Created`, but the reused `not_recorded` sale ID stayed `inherited: true`, leaving the completed cart active and held so **Sell as a separate sale** created a duplicate sale. Scenario B: `409` on qty 2 → lower qty to 1 in the same cart → `HTTP 201 Created`, but `sends` still contained `{ revision: 1 }`, failing `ownsSale` (`sends.every(s => s.revision === current.revision)`) and holding the paid cart | `pos-http.ts` / `pos-sales-client.ts` discarded the HTTP status (`201` vs `200`); `noteSaleSent` left rejected revisions in `sends` and treated every reused ID identically; `releaseRejected` did not distinguish never-ambiguous `4xx` rejections from attempts that had ever been `unknown`/`unverified`; `buildCheckoutSalePayload` also omitted `quotationId` | `posRequestWithStatus` and `checkoutSaleWithOutcome` preserve `201 Created` (`"created"`) vs `200 OK` (`"replayed"`), and `buildCheckoutSalePayload` serializes `quotationId` (B6-P19). Only `HTTP 201` calls `cart.noteSaleCreated` (`inherited: false`, `sends` narrowed to `{ revision, terms }`); `HTTP 200` keeps `inherited: true` replay protection. Definitive rejections call `cart.noteSaleRejected` to prune the rejected revision and `journal.releaseRejected`, which deletes never-ambiguous claims while retaining any `everAmbiguous: true` claim as `not_recorded` (including after temporary `404` + `409 pos.concurrency_conflict`) |
| Cashier/session/shift switch during refresh (High, R-206) | `submitClaimedSale` ran `await refresh(); return checkoutSale(...)`: a cashier switch, same-account sign-out/sign-in or branch switch during `refresh()` or async idempotency hashing dispatched `POST /api/v1/pos/sales` with the newer session's bearer token; `ShiftContextProvider.refresh()` also swallowed `500`/`404` failures | Submission did not bind or re-verify the originating session epoch, access token, workspace or explicit shift verification result across async boundaries before `fetch()` | `ShiftContextProvider.verifyActiveShift` returns `{ kind: "ok" \| "stale" \| "unavailable" \| "failed" }` (B6-P20). `CheckoutCashPage` binds `(originSessionEpoch, originAccessToken, userId, organizationId, branchId, activeShiftId, cart.scopeKey)` at confirm start, revalidates after `verifyActiveShift` and `buildPosMutationIdempotencyHeaders`, and checks `expectedSessionEpoch`, `expectedAccessToken` and `beforeDispatch` synchronously before `fetch()` (`PosPreDispatchAbortError`), releasing unsent claims via `releaseUnsent` |
| Stale 401 expires newer session (High, R-202) | An earlier cashier's (or earlier login's) delayed `HTTP 401` invoked `notifyAuthenticationLost()` after another cashier or re-authenticated session was active | `pos-http.ts` and `platform-http.ts` called `notifyAuthenticationLost()` unconditionally on non-auth `401` responses | `session-expiry.ts` tracks a monotonic authenticated session epoch (`advanceAuthenticatedSessionEpoch` / `invalidateSessionEpoch`), and both HTTP clients call `maybeNotifyAuthenticationLost({ requestSessionEpoch, isCurrentCredential })` (B6-P21). Stale `401` responses reject their caller without expiring, clearing or redirecting the active session |
| Multi-tab informational notice drops hold (High, R-204) | Tab A held an identical rebuilt cart; Tab B opened a different cart in the same scope, saw an informational notice (`"informed"`), and deleted the shared journal record; Tab A reloaded and confirmed a duplicate sale without acknowledgment | `settleRecordedSale` called `journal.complete` on `"informed"`, removing the device-side record that protected Tab A across reload | Recorded sales that are not `"finished"` (`"held"`, `"informed"`, `"undecided"`, `"elsewhere"`) transition via `journal.markAwaitingDecision` to `state: "awaiting_decision"` (`24 h` TTL, max `5` per scope), deleted only on `"finished"` or explicit **Sell as a separate sale** (B6-P22). `awaiting_decision` never blocks different carts in `prepareCheckoutSubmission` and is reconciled via `listDecisionHolds` with and without Web Locks |

Contract updates in two earlier mocked test helpers (no assertions weakened or removed): `routeSales` in `b6-checkout-recovery.spec.ts` and `b61-checkout-identity.spec.ts` now returns `201` on creation and `200` on idempotent replay to match `PosIdempotencyEndpointHelper`, and two `b61-checkout-identity` cases where a recorded sale notified a different cart now expect `["awaiting_decision"]` instead of an empty journal per B6-P22 while keeping every sale-count, total and untouched-cart assertion.

### Verification by evidence class (B6.1.4)

| Evidence class | Scope & environment | Result |
|---|---|---|
| **0. Pre-fix reproductions** | Baseline `4bc765e97`: NEW-5 Scenarios A & B, cashier switch + same-account re-login + `500`/`404` shift refresh during `refresh()`, R-202 cross-cashier & same-account delayed `401`, R-204 multi-tab `"informed"` across reload (with & without Web Locks) | **8 / 8 defects reproduced failing** before any production edit |
| **1. Unit & hook tests (Vitest)** | `checkout-integrity-b614.test.tsx` (17), `session-expiry.test.ts` (9), `pos-sales-client.test.ts` (15), `checkout-transaction-identity.test.ts` (20), `b6-storage-guard.test.ts` (5), plus all `src/cart`, `src/features/checkout`, `src/storage`, `src/pwa`, `src/offline` suites | **58 / 58 files, 428 / 428 tests passed** |
| **2. Mocked browser E2E (`serviceWorkers: "block"`)** | Production build on `127.0.0.1:4231`: `b6-checkout-recovery.spec.ts` (8), `b61-checkout-identity.spec.ts` (16), `b612-checkout-completion.spec.ts` (24), `b614-checkout-integrity.spec.ts` (8) covering H-1..H-3, NEW-1..NEW-5, R-199..R-204, HTTP `400/401/403/404/408/409/422/429/500/503`, M-3 `409 pos.concurrency_conflict`, Web Locks & lease fallback | **56 / 56 passed (0 failed)**; plus `b6-pwa-isolation.spec.ts` (SW enabled, no checkout) **2 / 2** |
| **3. Real APIs + PostgreSQL 18 (`serviceWorkers: "block"`)** | Disposable `postgres:18` (`25571`, R-179 verified), Platform API (`6488`), POS API (`6490`), fault/delay proxy (`6491`), preview `pos.exits.localhost:2031`, synthetic accounts (Owner + 2 Cashiers, `Main Branch` + `North Branch`): `e2e/b614-real-acceptance.spec.ts` (`EXITS_B614_SW=block`) | **4 / 4 passed**: `REAL-1` NEW-5 A & B (`+2` sales, `+2` movements, `limited` `1 → 0`), `REAL-2` Cash + Manual GCash + Utang lost-response recovery (`+3` sales, `+1` `pos.credit_entries`, `+3` movements), `REAL-3` Cashier 1 → Cashier 2 across 2 branches during 4 s shift delay + 3.5 s delayed `401` (`0` rogue `POST /sales`, `+2` exact-attributed sales), `REAL-4` R-204 multi-tab hold (`+3` sales, `+3` movements) |
| **4. Real APIs + PostgreSQL 18 + verified active Service Worker (`serviceWorkers: "allow"`)** | Same disposable real stack & fault/delay proxy with `EXITS_B614_SW=allow`; verified `navigator.serviceWorker.controller.scriptURL === "http://pos.exits.localhost:2031/sw.js"` and precache `"exits-pos-precache-v2-http://pos.exits.localhost:2031/"` active on every tab | **4 / 4 passed**; cumulative PostgreSQL 18 verification across disposable acceptance runs: `34` `pos.sales` (`28` Cash, `3` ManualGCash, `3` Utang), `34` `SaleDeduction` rows in `pos.stock_movements` (1:1), `3` `pos.credit_entries` rows (1:1 with Utang), exact branch inventory balances (`Main Branch`: Chips `81`, Limited `0`, Rice `85`; `North Branch`: Chips `48`, Rice `50`), exact `recorded_by` and `branch_id` attribution |
| **Full Business Vitest, build & boundary guards** | `tsc -b`, ESLint on all touched files, `npm run build`, `npm run test:pwa`, `npm run verify:bundle` (`JS 8254.0 KiB, CSS 1006.0 KiB, 31 files`), full Vitest baseline comparison | **3,280 passed, 69 failed (26 files), 1 skipped** — exact same 26/69 inherited failures as baseline `4bc765e97` (**0 new failures**) |

## Risks

| ID | Risk | Status |
|---|---|---|
| R-180 | Browser storage eviction removes the local recovery reminder; the server stays authoritative | Open |
| R-181 | Without Web Locks a second tab can wait up to 120 s after a crash | Open |
| R-182 | Inherited stale Business Playwright specs and load-sensitive Vitest timeouts | Open (inherited) |
| R-183 | Legacy combined client still runs Workbox's same-origin cache sweep on its own origins | Open until B8 |
| R-184 | Pinoy One key migration removes legacy copies, so a rollback to B4 resets preferences and carts | Open |
| R-185 | Transaction identity and multi-tab races (B6.1) | Closed in B6.1 |
| R-186 | Records from the first B6 build never match a cart (shown as an earlier sale) | Open (B6.1) |
| R-187 | The fingerprint is a stored one-way hash of the transaction | Open (design note) |
| R-188 | A stale tab or a throttled lookup blocks checkout until the server answers | Open (deliberate) |
| R-189 | Late checkout answer cleared an unrelated cart (H-3) | Closed in B6.1.1 |
| R-190 | Messages claimed a cart was not charged without evidence | Closed in B6.1.1 |
| R-191 | Unscoped `complete` and stale-account references | Closed in B6.1.1 |
| R-192 | A late sale after an in-place cart edit or a scope change leaves the cart as it is | Open (deliberate) |
| R-193 | Inherited `rmap-21` failures and an intermittent mocked sign-out case | Open (inherited) |
| R-194 | Duplicate sale after recovery (NEW-1) | Closed in B6.1.2 |
| R-195 | "Handled in another window" for a single-window cashier (NEW-3) | Closed in B6.1.2 |
| R-196 | Stale "could not be confirmed" beside the outcome (NEW-4) | Closed in B6.1.2 |
| R-197 | Cart sale links live in memory; after a reload or a new sign-in only matching items can hold a cart | Open (deliberate) |
| R-198 | A genuinely new identical purchase rung up while an earlier identical sale was unresolved needs one extra confirmation | Open (deliberate) |
| R-199 | Cross-scope recovery answers shown to another cashier or branch | Closed in B6.1.3 |
| R-200 | Undecided hold lost after a second reload or sign-in | Closed in B6.1.3 |
| R-201 | Mocked checkout runs described as "service worker on" | Closed in B6.1.3 |
| R-202 | Stale 401 for cashier A after B signed in | Closed in B6.1.4 |
| R-203 | Unacknowledged `awaiting_decision` record stays until decided (no wall-clock TTL expiry; informational Dismiss + fail-safe 20-per-scope overflow hold) | Open (fail-safe bounded in B6.1.5) |
| R-204 | Different-cart notice in one tab ended another tab's hold after reload | Closed in B6.1.4 |
| R-205 | NEW-5 duplicate sale after stock rejection (Scenarios A & B) | Closed in B6.1.4 |
| R-206 | Cashier/session/workspace switch or failed shift refresh during checkout submission | Closed in B6.1.4 |
| R-207 | Backend `SERIALIZABLE` contention until M-3.1 (`fix/m3-pos-checkout-concurrency`) integrates alongside B6.1.4–B6.1.6 | Closed on `integration/b6-storage` in B6.2 (`93a8bffb2` + `dd32f36ec`; `R-216..R-219`) |
| R-208 | Unscoped `pending-quotation-convert` PII in `sessionStorage`, repeat seeding, cross-scope survival, and non-convertible checkout wedging (`DEF-B614-01`) | Closed in B6.1.5 |
| R-209 | Cart, customer and quotation retention across organization/branch switches (`DEF-B614-02`) | Closed in B6.1.5 |
| R-210 | Silent 24 h TTL expiry / 5-row eviction of `awaiting_decision` holds, `updatedAt` mutation on passive reads, and non-dismissible informational banners (`DEF-B614-03`) | Closed in B6.1.5 |
| R-211 | Optional manual payment references omitted from `CheckoutCartTerms` and `409` payload-mismatch auto-finishing (`DEF-B614-04`) | Closed in B6.1.5 |
| R-212 | `SessionProvider.refreshSession` stale async race and `x-idempotency-payload-hash` test header typo (`DEF-B614-05`) | Closed in B6.1.5 |
| R-213 | Overflow hold partial resolution or owning-tab completion wiped scope-overflow protection, and already-mounted tabs bypassed overflow at submit time (`DEF-B615-01`) | Closed in B6.1.6 |
| R-214 | `buildCheckoutSalePayload` stripped `gCashReference` for `BankTransfer`, `Check`, and `ManualMaya`, causing clean `HTTP 201` checkouts with references to fail `recordedSaleMatchesLiveTerms` (`DEF-B615-02`) | Closed in B6.1.6 |
| R-215 | `classifyCheckoutFailure` classified `409 pos.sale.id_payload_mismatch` as `"rejected"` instead of `"recorded_elsewhere"` (`DEF-B615-03`) | Closed in B6.1.6 |

Decisions: B6-P01…B6-P30, B0-D14, B6-C01, B6-C02 and B6-I01 in the [decision register](../architecture/stage-a2-decision-register.md#b6-storage-isolation-overlay-2026-12-22).

## B6.1.5 — Frontend security and checkout acceptance remediation (2026-12-23)

Baseline `ba57eef60dc41024b74f1fadad4b78e946e38682` (`fix/b613-checkout-isolation`). Feature commit `478b73bd5` (`478b73bd53d32b5991f1b721437a9acc4a6335a6`) on `fix/b613-checkout-isolation`. Source independent audit: `B614_INDEPENDENT_ACCEPTANCE.md` (`DEF-B614-01`..`05`). `integration/b6-storage`, `main`, Consumer (`ExItS-B6-PinoyOne` / protected `2030`) and Agent 2's `fix/m3-pos-checkout-concurrency` were not changed; zero backend (`*.cs`), schema, migration, `CHECKOUT_RECOVERY_DB_VERSION` or dependency changes. All five findings (`6 / 6` adversarial reproduction tests in `checkout-security-b615.test.tsx`) were reproduced failing on unmodified `ba57eef60` before any production fix.

| Finding | Root cause | Correction |
|---|---|---|
| `DEF-B614-01` (Critical, R-208) | `exits.pos.pending-quotation-convert.v1` stored unscoped `quotationId`, `customerId` and `customerDisplayName` PII in `sessionStorage`, re-seeded `/sell` on remount, survived cart/customer clear and sign-out/workspace switches, and wedged checkout if a quotation became non-convertible | Upgraded to `version: 2` requiring `{ userId, organizationId, branchId }`, stripped customer/product PII from `sessionStorage` (resolving customer labels via `searchCheckoutCustomers` after reload), made `/sell` seeding one-shot (`consumePendingQuotationSeed`) and bound `cartInstanceId`, cleared conversion on cart clear, customer clear/change, session termination and workspace/branch switches, revalidated live quotation binding before `POST /sales`, and disarmed terminal non-convertible server responses (`400`/`404`/`409`/`422`) so retry succeeds with `quotationId: null` (B6-P23) |
| `DEF-B614-02` (Critical, R-209) | `SessionCartProvider.bindScope` cleared sale links on scope change without clearing cart lines, and `CheckoutCashPage` kept mounted customer/discount/reference/quotation state across workspace/branch switches | `SessionCartLifecycle` synchronously clears `SessionCart` and `PendingQuotationConvert` on any `userId\|organizationId\|branchId` transition (org switch, branch switch, Manage Business / `/workspace` exit, session termination), and `CheckoutCashPage` resets mounted customer, discount, payment-reference, cash and quotation state across `sessionEpoch\|userId\|organizationId\|branchId` transitions while keeping late origin responses bound to origin scope without touching destination carts or UI (B6-P24) |
| `DEF-B614-03` (High, R-210) | `CHECKOUT_DECISION_HOLD_TTL_MS = 24 h` and 5-row FIFO eviction silently deleted unresolved `awaiting_decision` holds, `markAwaitingDecision` bumped `updatedAt` on passive reads, and informational notices had no dismiss action | Removed silent 24 h TTL deletion (`CHECKOUT_RECOVERY_DB_VERSION = 1` unchanged), made `listDecisionHolds` strictly read-only and `markAwaitingDecision` a no-op when already `awaiting_decision`, added explicit **Dismiss** (`infoDismissedAt`, `checkout-recovery-dismiss`) for informational notices across reloads while keeping `confirmation: "required"` on matching carts across tabs/reloads, and raised per-scope cap to `20` with fail-safe `holdOverflowed: true` requiring explicit confirmation on overflow (B6-P25) |
| `DEF-B614-04` (High, R-211) | `CheckoutCashPage` included `gcashReference` in `CheckoutCartTerms` only when `requireReference === true`, and `failure.kind === "recorded_elsewhere"` (`409 conflict_payload_mismatch`) could auto-finish when cart lines matched | Included any non-empty transmitted manual payment reference in `CheckoutCartTerms` regardless of `requireReference`, and on `failure.kind === "recorded_elsewhere"` pruned the rejected send via `cart.noteSaleRejected` and passed `{ payloadMismatch: true }` to `settleRecordedSale`, which always holds with `confirmation: "required"` (B6-P26) |
| `DEF-B614-05` (Medium, R-212) | `checkout-integrity-b614.test.tsx:510` checked `x-idempotency-payload-hash` (`null === null` tautology), and `SessionProvider.refreshSession` lacked stale-response guards across concurrent sign-out/expiry/re-login | Fixed `checkout-integrity-b614.test.tsx` to assert `x-pos-payload-hash`, and guarded `SessionProvider.refreshSession` with a monotonic sequence, `captureSessionEpoch()`, and `signInLock`/`signOutLock` checks invalidated across `signIn`, `signOut`, `markSessionExpired`, `unlockOfflinePin`, and `enterColdStartOffline` (B6-P27) |

### Verification by evidence class (B6.1.5)

| Evidence class | Scope & environment | Result |
|---|---|---|
| **0. Pre-fix reproductions** | Unmodified baseline `ba57eef60`: `checkout-security-b615.test.tsx` covering `DEF-B614-01`..`05` (`03a` + `03b`) | **6 / 6 defects reproduced failing** before any production edit |
| **1. Unit, hook & static boundary suites (Vitest)** | `checkout-security-b615.test.tsx` (7/7), `checkout-integrity-b614.test.tsx` (17/17), `b6-storage-guard.test.ts` (5/5), plus all 82 affected `checkout`, `cart`, `workspace`, `storage`, `pwa`, `offline`, `sell`, `quotations`, `pos-sales-client`, `pos-http`, `session` test files; `tsc -b`; ESLint on all touched files; `npm run build` + `validate-pwa` + `verify:bundle` | **82 / 82 files, 547 / 547 tests passed**; `0` TypeScript errors; `0` ESLint errors; `PWA validation passed`; `verify-business-bundle: OK` |
| **2. Mocked browser E2E (`serviceWorkers: "block"`, plus SW-enabled PWA isolation)** | Production build on `127.0.0.1:4231`: `b6-checkout-recovery.spec.ts` (8), `b61-checkout-identity.spec.ts` (16), `b612-checkout-completion.spec.ts` (24), `b614-checkout-integrity.spec.ts` (8), and `b6-pwa-isolation.spec.ts` (2, SW enabled) | **58 / 58 passed (0 failed)** |
| **4. Real APIs + disposable PostgreSQL 18 + verified active Service Worker (`serviceWorkers: "allow"`)** | Disposable `postgres:18` (`25571`), Mailpit (`25572`/`25573`), Platform API (`6488`), POS API (`6490`), fault/delay proxy (`6491`), preview `pos.exits.localhost:2031` (`controller.scriptURL === "http://pos.exits.localhost:2031/sw.js"`, `apiCachedUrls === []`), synthetic multi-org (`B615 Store Alpha` + `B615 Store Beta`), multi-branch (`Main Branch` + `North Branch`), multi-cashier (`Owner`, `Cashier 1`, `Cashier 2`, `Manager`), Utang customer, Issued Quotations, and optional `ManualGCash`: `e2e/b615-real-acceptance.spec.ts` (`4/4`) + `e2e/b614-real-acceptance.spec.ts` (`4/4`) | **8 / 8 passed (0 failed)**; exact PostgreSQL 18 SQL audit across cumulative run: `36` `pos.sales` == `36` `pos.sale_lines` == `36` `Sale` `pos.stock_movements`, `0` duplicate sale IDs, `0` null `recorded_by`, `0` null `cashier_shift_id`, `0` negative `on_hand_quantity`, `1` Utang sale == `1` `pos.credit_entries`, `4` `Converted` quotations == `4` `source_quotation_id` sales, `ManualGCash` `GC-OPT-111` preserved without overwrite on `409` mismatch, M-3.1 `[201, 409, 200]` verified |

## B6.1.6 — Final PWA financial integrity remediation (2026-12-23)

Baseline `6e517a91c5d6a044ac1caef8b27ca85e9af139bd` (`fix/b613-checkout-isolation`). Feature commit `1ddbda80a` (`1ddbda80af5a66f76f27c2674b3d5f21cbd2d3ef`) on `fix/b613-checkout-isolation`. Source independent audit: `B615_INDEPENDENT_ACCEPTANCE.md` (`DEF-B615-01`..`03`). Owner architecture decision recorded: `.NET MAUI` was an abandoned initial application attempt; ExItS supports React/TypeScript Web/PWA clients, MAUI compatibility is no longer required, and Agent 2 owns MAUI removal (`B0-D14`). `integration/b6-storage`, `main`, Consumer (`2130` / protected `2030`) and Agent 2's `fix/m3-pos-checkout-concurrency` were not changed; zero backend (`*.cs`), schema, migration, `CHECKOUT_RECOVERY_DB_VERSION` or dependency changes. All three defects (`14 / 28` failing cases with `14 / 28` passing controls in `checkout-financial-integrity-b616.test.tsx`) were reproduced failing on unmodified `6e517a91c` before any production fix.

| Finding | Root cause | Correction |
|---|---|---|
| `DEF-B615-01` (High, R-213) | Scope-overflow state was stored only on individual retained hold rows (`holdOverflowed: true`), `journal.complete()` stripped `holdOverflowed` from all siblings whenever any single hold resolved or completed in its owning tab, confirming an unrelated cart deleted a retained hold (`holds[0]`), and `CheckoutCashPage.handleConfirm` did not revalidate scope overflow inside `runExclusive` | Added durable scope-level overflow record `CheckoutScopeOverflowRecord` (`recordKind: "scope_overflow"`, key `__scope_overflow__|<scopeKey>`) written atomically inside `markAwaitingDecision`'s strict `readwrite` IndexedDB transaction when `CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE` (`20`) is exceeded. Completing, dismissing, or confirming any individual `saleId` (even all `20` retained holds down to `0`) never clears `CheckoutScopeOverflowRecord`. Confirming `Sell as a separate sale` on `status === "overflow"` authorizes only that exact live `{ scopeKey, instanceId, revision }` (`authorizedOverflowCartRef`) without deleting any retained hold, invalidating immediately if cart lines mutate. `handleConfirm` atomically revalidates both `listDecisionHolds` and `getScopeOverflow` inside `journal.runExclusive` before `claim()` or `POST /sales` (B6-P28) |
| `DEF-B615-02` (High, R-214) | `buildCheckoutSalePayload` only serialized `gCashReference` when `paymentMethod === "ManualGCash"`, while `CheckoutCashPage` compared `sale.gCashReference` against `transmittedManualPaymentReference` across all four manual-reference methods, causing clean `HTTP 201` checkouts on `BankTransfer`, `Check`, and referenced `ManualMaya` to fail `recordedSaleMatchesLiveTerms` and strand the cart on checkout | Unified manual payment-reference normalization (`MANUAL_REFERENCE_PAYMENT_METHODS`: `ManualGCash`, `BankTransfer`, `Check`, `ManualMaya`; `normalizeCheckoutPaymentReference` trims `<= 64` chars and returns `null` when empty or on `Cash`/`Utang`) across `checkoutSaleRequestSchema`, `buildCheckoutSalePayload`, `X-Pos-Payload-Hash`, `checkoutTransactionIdentity`, and `recordedSaleMatchesLiveTerms`. Clean `HTTP 201` checkouts finish to `TransactionSummaryPage` across all six supported PWA payment methods (`Cash`, `Utang`, `ManualGCash`, `BankTransfer`, `Check`, `ManualMaya`) for required, optional non-empty, and optional empty references, while changed references on retry hold with `confirmation: "required"` (B6-P29) |
| `DEF-B615-03` (Medium, R-215) | `classifyCheckoutFailure` checked only `error.problem.outcomeCode === "conflict_payload_mismatch"`, classifying M-3.1.1/M-3.1.2's `409` `errorCode: "pos.sale.id_payload_mismatch"` (fresh `Idempotency-Key` or post-retention `SaleId` payload mismatch) as `"rejected"` instead of `"recorded_elsewhere"` | `classifyCheckoutFailure` maps `HTTP 409` with `outcomeCode === "conflict_payload_mismatch"` OR `errorCode === "pos.sale.id_payload_mismatch"` (`SALE_ID_PAYLOAD_MISMATCH_ERROR_CODE`) to `{ kind: "recorded_elsewhere" }`, looking up the recorded sale and preserving durable `awaiting_decision` recovery protection (or keeping the record in `unknown`/`unverified` if lookup fails) without releasing the claim (B6-P30) |

### Verification by evidence class (B6.1.6)

| Evidence class | Scope & environment | Result |
|---|---|---|
| **0. Pre-fix reproductions** | Unmodified baseline `6e517a91c`: `checkout-financial-integrity-b616.test.tsx` (`28` parameterized cases across `DEF-B615-01`..`03` and all 6 payment methods) | **14 failed (exact reproductions of `DEF-B615-01`..`03`), 14 passed (controls)** before any production edit |
| **1. Unit, hook & static boundary suites (Vitest)** | `checkout-financial-integrity-b616.test.tsx` (30/30), `checkout-security-b615.test.tsx` (7/7), `checkout-integrity-b614.test.tsx` (17/17), `b6-storage-guard.test.ts` (5/5), plus 88 affected `checkout`, `cart`, `workspace`, `storage`, `pwa`, `offline`, `sell`, `quotations`, `api`, `session` test files; `tsc -b`; ESLint on all touched files; `npm run build` + `validate-pwa` + `verify:bundle` | **87 / 88 files (`594 / 595` tests) passed** (sole failure is pre-existing unrelated `src/session/sign-out.test.tsx` header badge copy); `0` TypeScript errors; `0` ESLint errors; `PWA validation passed`; `verify-business-bundle: OK` |
| **2. Mocked browser E2E (`serviceWorkers: "block"`, plus SW-enabled PWA isolation)** | Production build on `127.0.0.1:4231`: `b6-checkout-recovery.spec.ts` (8), `b61-checkout-identity.spec.ts` (16), `b612-checkout-completion.spec.ts` (24), `b614-checkout-integrity.spec.ts` (8), and `b6-pwa-isolation.spec.ts` (2, SW enabled) | **58 / 58 passed (0 failed)** |
| **4. Real APIs + disposable PostgreSQL 18 + verified active Service Worker (`serviceWorkers: "allow"`)** | Disposable `postgres:18` (`25581`, PostgreSQL 18.4), Mailpit (`25582`/`25583`), Platform API (`6588`), POS API (`6590`, verified against isolated M-3.1.2 `201dacbf8` binary), fault/delay proxy (`6591`), preview `pos.exits.localhost:6531` (`controller.scriptURL === "http://pos.exits.localhost:6531/sw.js"`, `apiCachedUrls === []`): `e2e/b615-real-acceptance.spec.ts` (`4/4`) + `e2e/b616-real-acceptance.spec.ts` (`3/3`) | **7 / 7 passed (0 failed)**; PostgreSQL 18 SQL ledger audit: `94` `pos.sales` == `94` `Sale` `pos.stock_movements` (`1:1`), `5` Utang sales == `5` `pos.credit_entries` (`source_sale_id` == `linked_credit_entry_id`), `Check` `7/7` `Pending`, `BankTransfer` (`11` with ref, `4` empty), `ManualGCash` (`10` with ref), `ManualMaya` (`7` with ref, `7` empty), `Cash` (`43` null ref), exact `recorded_by` across 3 operators (`MarcoAudit` Manager `43`, `sofia.ramos` Owner `29`, `BeaAudit` Cashier `22`), live `409 pos.sale.id_payload_mismatch` held across reload, and >20 overflow held across mounted-tab submit race, unrelated sale confirmation, removal of all 20 retained holds, and sign-out/sign-in. Disposable stack torn down cleanly |

## B6.2 — Controlled integration onto `integration/b6-storage` (2026-12-23)

Following independent `PASS` acceptance of both `fix/m3-pos-checkout-concurrency` (`f67aadbce0e09c2c222e29ef6fb1710dd1b001f9`, `M312_INDEPENDENT_ACCEPTANCE.md`) and `fix/b613-checkout-isolation` (`a4b56771f632528f426d13c346c19c65aa0f7cc1`, `B616_INDEPENDENT_ACCEPTANCE.md`), the owner authorized **Stage B6.2** controlled integration into `integration/b6-storage` only from baseline `e6404aaea74b6068fb84b89c92f084b5120ddf49`.

| Step | Details |
|---|---|
| **1. Backend merge (first)** | `93a8bffb20a58cac4a3f2293e894c61488524f29` — `merge(b6): integrate accepted M-3.1.2 POS concurrency and MAUI decommissioning (fix/m3-pos-checkout-concurrency f67aadbce)` (`0` conflicts) |
| **2. Frontend merge (second)** | `dd32f36ec7312acecb48b35bd07d7f4b16bcc6b5` — `merge(b6): integrate accepted B6.1.6 PWA financial integrity (fix/b613-checkout-isolation a4b56771f)` (`0` runtime/test/guard conflicts; documentation conflicts resolved in `PROJECT_STATE.md` and `docs/risks-and-issues.md` preserving contiguous `R-199..R-225` and closing `R-207` on `integration/b6-storage`) |
| **3. Code & boundary preservation** | `git diff` against `f67aadbce0` across all backend/solution/tools/deploy/tests and against `a4b56771f6` across `ExItS.PinoyBusinessPOS.Web`, `ExItS.PinoyOne.Web` and `.cursor/rules` is empty (`0` bytes changed). Platform `102` / POS `148` migrations and `package.json`/`package-lock.json` are unchanged; `0` `Maui`/`Sqlite`/`SQLitePCLRaw` packages remain in `ExItS.slnx`; active PWA offline infrastructure (`src/offline/db.ts`, `src/offline/outbox-processor.ts`, `checkout-recovery-journal.ts`) and shared `ExItS.PinoyBusinessPOS.ApiClient` HTTP contracts are preserved |
| **4. Integrated `.NET` build & tests** | `dotnet build ExItS.slnx -c Release`: `0` errors (`96` existing warnings); `ExItS.ArchitectureTests` `235/235` (`MauiDecommissionArchitectureTests` `3/3`, `SourceTreeStructureArchitectureTests`); all 10 unit/contract/deployment projects `4,289/4,289` passed; targeted Testcontainers PostgreSQL 18 integration suites `POS` `29/29` and `Platform` `23/23` (`5,317/5,317` full backend baseline unchanged since zero `.cs` files differed from `f67aadbce0`) |
| **5. Integrated PWA builds, Vitest & mocked E2E** | Business POS Web: `typecheck` pass, `build` pass, `test:pwa` (`validate-pwa`) pass, `verify:bundle` OK (`JS 8264.0 KiB, CSS 1006.0 KiB, 31 files`), targeted Vitest `70/70` files (`534/534` tests), mocked B6/B6.1/B6.1.2/B6.1.3/B6.1.4 + SW-enabled `b6-pwa-isolation` Playwright `58/58`. Pinoy One Web: `typecheck` pass, `guard:boundaries` pass, `build` pass, `test:pwa` pass, `guard:bundle` OK, targeted B6 Vitest `9/9` files (`46/46` tests) |
| **6. Live disposable PostgreSQL 18 (`max_connections=100`) + active-SW Production PWA smoke** | `e2e/b615-real-acceptance.spec.ts` (`4/4`) + `e2e/b616-real-acceptance.spec.ts` (`3/3`) = **`7/7` passed** against integrated Release Platform/POS APIs and active Service Worker `/sw.js`; integrated backend smoke (`c=25` simultaneous mixed-reverse-order checkouts -> `25/25` `HTTP 201`, `0` `5xx`, peak `31/97` connections; query canonicalization `200`/`409`, `%26`/`%3D` smuggling `409`, `%FF%FE` invalid UTF-8 `201`/`409`; fresh-key `Idempotency-Key` replay `200` + direct `SaleId` `201` + `BankTransfer` reference / Walk-In / empty-line quotation `409 pos.sale.id_payload_mismatch`; cross-branch `404`; `non_rollback_v2_rows = 0`; `0` discrepancies across all 8 PostgreSQL 18 financial conservation invariants). All disposable containers, ports (`25641–25643`, `6788`, `6790`, `6791`, `6731`, `4231`), processes and temporary credentials released (`B62_STACK_CLAIM.txt` `STATUS: RELEASED`) |
| **7. Inherited failures & non-blocking observations** | Inherited unchanged: Business Vitest `70` in `26–27` files (`OBS-B616-03` `sign-out.test.tsx`), Pinoy One Vitest `19` in `12` files, Business stale Playwright `9` (`R-182`) + `rmap-21` `5` (`R-193`), `.NET` `96` analyzer/`SSH.NET` warnings (`R-220` test helper). Non-blocking acceptance observations preserved transparently: frontend `OBS-B616-01`, `OBS-B616-02`; backend `M312-OBS-01..04` |

## B6.4 — Final main integration (2026-12-23)

Owner authorized Stage B6.4 after B6.3 independent acceptance **PASS** on `e9fd232585`.

| Step | Details |
|---|---|
| **1. Hygiene** | `07c59f002` `chore(b6): resolve B6.3 hygiene notes on integration/b6-storage` removed unused `PosExternalAuth.CallbackUrl`, leftover `--maui-api` / `EXITS_MAUI_POS_API_BASE_URL`, and outdated historical risk IDs/status. Active PWA IndexedDB, outbox, recovery journal and shared offline contracts were preserved |
| **2. Main merge** | `main` fast-forwarded from `b2f4a8fc44f0bca74cebfc880104b5b2a8ac1e94` to `07c59f002`. `main` had 0 unique commits. Canonical B6.4 status docs recorded at `e6b013a1f` |
| **3. Main verification** | Release build 0 errors; ArchitectureTests 235/235; ExternalAuth 10/10; Deployment 38/38; POS concurrency unit 11/11; Platform PG18 integration 26/26; POS PG18 integration 33/33; Business POS Web typecheck/build/`validate-pwa`/`verify:bundle` PASS; targeted Vitest 71/71 files (538/538); mocked Playwright 58/58; Pinoy One typecheck/`guard:boundaries`/build/`test:pwa`/`guard:bundle` PASS; B6 Vitest 9/9 files (46/46) |
| **4. Live PG18 PWA smoke** | Disposable `postgres:18.4` (`max_connections=100`) + Release APIs + active Service Worker production PWA: `b615-real-acceptance` 4/4 + `b616-real-acceptance` 3/3 = **7/7**. SQL: 43 sales, 43 distinct ids, 43 `SaleDeduction`, 0 duplicate sale numbers, 0 negative stock, 0 unattributed sales, 0 Utang credit mismatches, `non_rollback_v2_rows = 0`. Disposable resources released. Protected 2030 / 5177 / 5178 / LV databases untouched |

## B6 formal closure (2026-12-23)

B6.4 independent acceptance of `main` `ab2cb4c0f` is **PASS** (`B64_INDEPENDENT_ACCEPTANCE.md`: 0 Critical/High/Medium; `B64-OBS-01` low historical naming leftover). Owner authorized formal B6 closure.

Remaining non-blocking items preserved: `B64-OBS-01`; inherited Business Vitest 69 in 26 files; Pinoy One Vitest 19 in 12 files; combined-client `org-ehg-isolation` 2 tests; stale Playwright `R-182`/`R-193`; open operational risks including `R-153`, `R-155`, `R-170`, `R-174`, `R-178`, `R-180`, `R-181`, `R-203`, `R-221`.

## Not done

- No deployment, no production cutover, no new migrations, no new dependencies, no Design System integration, no offline checkout activation, no B7 database extraction and no B8 retirement.
- The legacy combined client (5178/5177), protected 2030 (`ExItS-Shadcn`), and existing Local Validation services/databases (`15533`/`15534`) are unchanged.

## Next step

B6 is closed. B7 architecture planning is authorized. **STOP for owner architecture approval.** Do not start B7 implementation or B8 without explicit owner authorization.

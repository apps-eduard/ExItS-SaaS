# Stage A2 decision register

[Project state](../../PROJECT_STATE.md) | [A2 design](stage-a2-enterprise-architecture-and-migration-design.md) | [ADR index](../decisions/README.md)

**Status:** Stage A2 design register, plus a B0 authorization overlay. A2 rows remain historical A2 classifications. B0 did not approve pending A2 implementation decisions.
**Legend:** Implemented = current runtime. Recommended = Stage A2 proposal. Awaiting owner = must be approved before Stage B or persistence work.

| ID | Topic | Class | Statement |
|---|---|---|---|
| A2-D01 | Consumer independence | Implemented direction / not runtime | ADR-025 records Pinoy One as an independent Consumer app. Current Personal still lives in the combined client. |
| A2-D02 | 2030 protection | Implemented constraint | 2030 remains the current Personal implementation and proposed Consumer destination. 5178 must not overwrite it. |
| A2-D03 | Platform Admin separation | Implemented | Platform Admin stays a separate React app and identity class. |
| A2-D04 | Monorepo through Stage B | Recommended | Keep one monorepo. Split runtime packages before considering separate remotes. |
| A2-D05 | Dedicated Consumer database | Recommended / awaiting owner | Move `personal_*` operational tables out of Platform. Use opaque identity IDs. No cross-database FKs. |
| A2-D06 | Platform identity database | Recommended / awaiting owner | Platform keeps users, credentials, sessions, profiles, orgs, and entitlements. |
| A2-D07 | Independent product databases | Implemented for POS; recommended for later products | POS already has `exits_pos`. BNPL has a logical database name only. Loan/Pawn/Service Pro have no operational DB. |
| A2-D08 | Logical versus physical DB split | Recommended | Logical databases first, same server allowed. Physical server separation is a later capacity decision. |
| A2-D09 | Test-data compatibility | Awaiting owner | Current users are test users. Clean initialization is acceptable. Permanent compatibility is not assumed. |
| A2-D10 | Cookie isolation | Approved and implemented (Stage B3, 2026-12-21) | Ports are not session isolation. Distinct hosts, host-only application-specific cookies and server-side session/application binding. See [B3 design](stage-b3-session-and-authentication-isolation.md). |
| A2-D11 | Consumer API host | Awaiting owner | Keep Personal HTTP contracts on Platform API for the first UI split, or introduce a Consumer API before data extraction. |
| A2-D12 | Identity classes | Implemented | Consumer/Owner, Organization staff, and Platform Admin stay distinct. Staff invites never attach Personal identities. |
| A2-D13 | Utang ownership | Implemented contract | Personal Utang and Business Credit remain separate mutable stores (ADR-019). |
| A2-D14 | Online ordering | Implemented | Customer orders stay POS-owned. Consumer may call published customer contracts only. |
| A2-D15 | UI stack | Implemented constraint | Preserve React, TypeScript, Vite, and existing ExItS components. No new libraries. No Stage A2 redesign. |
| A2-D16 | Business design foundation | Awaiting owner | Business may later become a shared design foundation. That is not approved as a runtime package. |
| A2-D17 | Stage B numbering | Recommended | Keep Stages A–E. Expand Stage B into subphases B0–B8 only after owner authorization. |
| A2-D18 | Shared Local Validation volumes | Implemented risk | 2030, 5178, and 5177 share LV database volumes. Schema drift between `main` and 2030 is a migration gate. |
| A2-D19 | 8090 / 8095 | Implemented discrepancy | Compose/example default Admin host port is 8095. Local gitignored env and the running container use 8090. Do not change ports in A2. |
| A2-D20 | Test failures | Implemented risk | 370 solution failures, two EHG isolation failures, and NU1903 remain unresolved. They are Stage B gates, not A2 code work. |
| A2-D21 | Agent 2 Consumer inventory | Implemented analysis | 2030 HEAD `aef2d3b69`, dirty, Home V3 and 2030-only Personal routes remain the Consumer source of truth. |
| A2-D22 | Public store landing owner | Awaiting owner | `/store/:publicOrganizationId` is buyer acquisition. Agent 2 recommends Consumer ownership with POS remaining catalog/order authority. |
| A2-D23 | Staff invite accept origin | Awaiting owner | Creating `<local>@ORG######` should not remain a Consumer login path. First-split re-home needs owner confirmation. |
| A2-D24 | Cross-app business handoff | Awaiting owner | Current `use-switch-to-business` is in-SPA. A documented Consumer ↔ POS origin handoff is required after the split. |
| A2-D25 | 5178 Home-only reconciliation | Awaiting owner | Preserve 2030 Home V3. Decide later whether 5178 guide-home card or surface-style picker still need a Consumer equivalent. |

Stage A2 recorded Stage B as unauthorized. The owner later accepted A2 and authorized B0 and B1, then authorized B2 investigation. B3 and later remain unauthorized.

Agent 2 A2 handoff validated: timestamp `2026-12-20T13:49:34+03:00`; inspected `main` `69e5a4cd7`; inspected 2030 `aef2d3b69`.

## B0 authorization overlay (2026-12-20)

Owner accepted Stage A2 as completed design work and authorized B0 and B1 only. Canonical baseline: [stage-b0-b1-authorization-and-business-baseline.md](stage-b0-b1-authorization-and-business-baseline.md).

| ID | Topic | Class | Statement |
|---|---|---|---|
| B0-D01 | B0/B1 authorization | Authorized docs/baseline | B0 freeze and B1 business baseline only. No application extraction. |
| B0-D02 | Monorepo with independent packages | Authorized direction | One monorepo; later independent application packages. Not a runtime split. |
| B0-D03 | Consumer source | Authorized direction | Pinoy One sourced from protected 2030. |
| B0-D04 | POS source / destination | Authorized direction | POS sourced from 5178; proposed destination 2031. |
| B0-D05 | Platform Admin | Implemented / authorized | Platform Admin remains independent. |
| B0-D06 | Visual independence | Authorized direction | Consumer and Business remain visually independent. |
| B0-D07 | UI stack | Implemented constraint | Existing React / TypeScript / Vite stack. |
| B0-D08 | Personal Finance | Authorized ownership | Remains Consumer-owned. |
| B0-D09 | POS credit and seller orders | Authorized ownership | Remain POS-owned. |
| B0-D10 | Dedicated Consumer DB / Consumer API / cookie isolation / deployment separation | Still pending, except cookie isolation | A2 recommendations. B0 did not approve them. Cookie isolation was later approved and implemented in B3 (A2-D10). |
| B0-D11 | Employment lifecycle | Implemented runtime | EX-ID/QR invite; Personal accept; separate staff identity; `LinkedPersonalUserId`; workplace discovery; staff authentication; termination without Personal record loss. |
| B0-D12 | Single employer per product | Implemented runtime | Current invite/accept and affiliation guards remain. |
| B0-D13 | Multiple employers | Awaiting owner | Pending business decision. Historical multi-employer wording is not current runtime permission. |
| B2-D01 | Platform Personal migration reconciliation | Implemented (R1, 2026-12-21) | Ported `20261130120000_AddPersonalUtangTransactionDate` and `20261130140000_AddPersonalContactSoftDelete` from 2030 into `main` (102 unique IDs). |
| B2-D02 | Soft-delete contact email uniqueness | Awaiting owner | `ux_personal_contacts_owner_active_email` preserved (`status = 'Active'`); Agent 2 B2.1 handoff also flagged `is_deleted` review. |

A2-D04 monorepo retention remains an A2 recommendation in the A2 table. B0-D02 records the later owner architectural direction without converting pending A2 persistence or session decisions into approvals.

## B2 investigation overlay (2026-12-20)

Owner authorized B2 investigation, reconciliation planning, contract baselining, and isolated verification only. Canonical: [stage-b2-schema-comparison.md](stage-b2-schema-comparison.md).

| ID | Topic | Class | Statement |
|---|---|---|---|
| B2-D01 | B2 authorization | Authorized investigation | Schema/API baseline only. No migrate, extract, or source change. |
| B2-D02 | Platform migration IDs | Confirmed drift | `main` 100; 2030 and LV 102. Two 2030 Personal migrations absent from `main`. |
| B2-D03 | POS migration IDs | Confirmed aligned | 148 on `main`, 2030, and LV. A2 147 count superseded. |
| B2-D04 | API freeze | Recorded baseline | Current published Platform/POS contracts preserved. No version bump in B2. |
| B2-D05 | Schema reconciliation | Blocked / awaiting owner | Do not rebuild LV or port 2030 migrations without a later owner decision. |
| B2-D06 | Consumer DB / cookies / API host | Still pending | A2-D05, A2-D09, A2-D10, A2-D11 unchanged. |
| B2-D07 | Ready for B3 | Superseded (2026-12-21) | Schema blockers closed in B2 R1–R6; R-148 closed by the payment closure below; owner approved A2-D10 and authorized B3. |

## B2 payment closure and B3 overlay (2026-12-21)

| ID | Topic | Class | Statement |
|---|---|---|---|
| B2-D08 | Online GCash and Card | Owner decision / implemented | Remain Coming Soon. Checkout rejects them with or without a branch unless an online provider reports availability; production registers none. Manual GCash stays supported. Closes R-148. |
| B2-D09 | Single employer per product; contact archive/restore | Owner decision / preserved | Runtime unchanged. |
| B2-D10 | R-149, R-150, suspended staff invite, PO cancel precision, Pro `DefaultTrialDays`, Testing directory hours, multiple employers | Deferred | Recorded only; runtime unchanged. |
| B3-D01 | Application session binding | Implemented | Tokens carry a hashed `consumer.` / `business.` / `admin.` prefix; claim `exits_application` drives platform-permission and organization-context authority. |
| B3-D02 | Hosts and cookies | Implemented | `ExItSApplicationHosts` maps exact hosts; host-only `.ExItS.{App}.Session` / `__Host-ExItS.{App}.Session` and matching antiforgery cookies; foreign and legacy cookies dropped on isolated hosts. |
| B3-D03 | Combined-client compatibility | Implemented boundary | Unconfigured hosts stay `legacy` with `.ExItS.Platform.Auth`; legacy hosts never store isolated tokens in the legacy cookie. |
| B3-D04 | External OAuth callback origin | Deferred | Single public callback origin remains; per-application callbacks are required before isolated-host social sign-in. |
| B3-D05 | Database governance handoff | Integrated (test/rule/docs only) | Agent 2 patches 01, 03 and docs 04 integrated; runtime patch 02 not applied. |

## B5 overlay (2026-12-21)

| ID | Topic | Class | Statement |
|---|---|---|---|
| B5-D01 | B5 authorization | Owner authorized / implemented on branch | Independent Business POS package `ExItS.PinoyBusinessPOS.Web` on `pos.exits.localhost:2031`, in parallel with B4. Branch `feat/b5-pos-web`; merged into `main` through `integration/b4-b5` on 2026-12-22. |
| B5-D02 | Consumer removal | Implemented | Consumer routes, modules, CSS and Personal manifest are removed from the Business import graph, not hidden. Guards and a bundle check enforce it. |
| B5-D03 | Pinoy One handoff | Implemented on existing contracts | Configurable `VITE_PINOY_ONE_ORIGIN`; web-handoff ticket only; Personal account profile ensured before the ticket. |
| B5-D04 | Business host configuration | Recorded requirement | Both APIs must list the Business host in `ExItSApplicationHosts` (R-170). Launchers unchanged. |
| B5-D05 | Business UI | Implemented boundary | Package-scoped Cursor rule; no redesign, no new UI library, no shared Business visual package yet. |

## B4+B5 integration overlay (2026-12-21)

| ID | Topic | Class | Statement |
|---|---|---|---|
| B45-D01 | Integration branch | Owner authorized / implemented; merged to `main` (B45-D09) | B4 Pinoy One (`src/Consumer/PinoyOne/ExItS.PinoyOne.Web`, 2130) and B5 Business (2031) merged on `integration/b4-b5` with Consumer corrections from `fix/b4-consumer-integration`. |
| B45-D02 | Staff login prefill | Implemented | Business sign-in reads `?login=` only when it matches a generated staff login (`<local>@ORG######`) and only prefills it. The password is always required. |
| B45-D03 | Cross-application handoff | Verified on existing contracts | Business→Pinoy One (`targetApp=personal`) and Pinoy One→Business (`targetApp=organization`) use single-use web-handoff tickets redeemed at each app's `/session/establish`; replay is refused and each app keeps its own cookie. No contract change. |
| B45-D04 | Business host configuration (R-170) | Implemented for isolated development | `tools/Start-IsolatedApplicationStack.ps1` lists Consumer, Business and Admin hosts on both APIs. Local Validation and fast-local launchers stay legacy. Cutover configuration remains open. |
| B45-D05 | Device authorization on isolated hosts | Implemented and verified (R-174, corrective pass) | The POS authorizer forwards the caller's own Platform session as `Authorization: PlatformSession`, resolved through the B3 cookie boundary; it never forwards browser cookies and never trusts caller-supplied application identity. Platform keeps enforcing application binding, organization membership, branch access and device registration. Web/PWA policy (enforcement off) is unchanged; production enablement stays a cutover decision. |
| B45-D06 | Acceptance evidence | Implemented | Real-browser acceptance runs both real apps against a disposable stack; no route mocks and no mocked destination application. Local Validation is never used. |
| B45-D07 | Disposable database identity (R-176) | Implemented | The isolated stack declares a development-only `DisposableDatabase` (container id, generated marker, port, database, owner). The POS API refuses it in Production or without Local Validation, refuses shared, reserved or ambiguous targets, and verifies the owner and container-bound marker in the database before startup. The Local Validation 15534 rule is unchanged and now covers every loopback spelling. |
| B45-D08 | Platform corrections (R-173, R-177) | Implemented on `fix/b45-platform-corrections`, merged to `integration/b4-b5` | Primary branch changes persist atomically under the organization lock. Sign-in never queues: an exhausted budget returns 429 with `Retry-After`; limits are unchanged. |
| B45-D09 | Main merge and architecture checkpoint | Owner authorized / implemented 2026-12-22 | `main` was fast-forwarded `52aaea41f..fae14864f`. The independent Consumer (2130, temporary development port) and Business (2031) apps are on `main`, and `src/` has four roots (Platform, Consumer, Products, Shared). The legacy combined clients (5178, 5177) and protected 2030 stay as the rollback path until B8. Databases are still shared; production cutover has not occurred. B6 is the next planned phase and is not authorized. |

## B6 storage isolation overlay (2026-12-22)

Owner authorized B6 implementation, verification, documentation and feature-branch pushes. Both parts are integrated on `integration/b6-storage`; nothing is merged into `main`.

| ID | Topic | Class | Statement |
|---|---|---|---|
| B6-P01 | Business PWA identity and cache ownership | Implemented | Manifest id `/`, scope `/`, worker `/sw.js`, Workbox `cacheId` `exits-pos`. The POS owns a cache only by exact name (`{exits-pos\|workbox}-{precache-v2\|runtime}-<origin>/`, `pos-static-fonts`). |
| B6-P02 | No cross-app cache sweep | Implemented (both apps) | Workbox `cleanupOutdatedCaches` is off in both independent apps because it deletes any same-origin `-precache-` cache. The POS deletes only its two pre-B6 `workbox-*` caches through a scoped `importScripts` add-on; `validate-pwa` fails if the sweep returns. |
| B6-P03 | Ownership-verified cleanup | Implemented (both apps) | Refresh from server, update recovery and the development guard unregister only their own registration (scope and script) and delete only their own caches. Foreign workers, caches, IndexedDB and storage keys are preserved. |
| B6-P04 | Business storage ownership | Implemented | The Business runtime opens only `exits-offline-Organization-*` and `exits-pos-checkout-recovery`. Personal offline databases are classified and never opened or deleted. No `deleteDatabase`, `localStorage.clear()` or `sessionStorage.clear()`. |
| B6-P05 | Offline database versioning | Implemented | A missing store fails closed without deleting data; a newer database opens for rollback; blocked upgrades and version changes release the connection and are reported. |
| B6-P06 | Crash-safe online checkout | Implemented | Minimal attempt metadata (no payment secrets, credentials, tokens or cart contents) is written with strict durability before submission; the sale id is the `Idempotency-Key`. Ambiguous outcomes are reconciled with `GET /sales/{id}`; nothing is replayed automatically and no outcome is shown unless the server confirmed it. Offline checkout stays refused (ORG-PWA-ONLINE-ONLY-01). No backend contract change. |
| B6-P07 | Cross-tab and update safety | Implemented | Web Locks per user, organization and branch (120 s lease fallback) stop a second tab from submitting; PWA updates and Refresh from server wait until the checkout request settles. |
| B6-P08 | Storage health and persistence | Implemented | Quota, low-quota and persistence state are reported; persistence is requested once per tab only when installed or a checkout is unresolved. Storage is best effort, never guaranteed. |
| B6-P09 | Transaction identity for checkout recovery (B6.1) | Implemented | A recovery attempt keeps the one-way SHA-256 fingerprint of the full wire payload (products, quantities, units, discounts, overrides, payment method, customer association, quotation, amount) it was first sent for. A recorded or reconciled sale completes the current cart only when both stored fingerprints equal the cart's; otherwise it is shown as an earlier sale and the cart is neither cleared nor reported paid. Totals and line counts are never an identity. |
| B6-P10 | Concurrency-safe reconciliation (B6.1) | Implemented | Journal transitions are guarded read-modify-write transactions (`observed` revision and state, `owned` lease). A retry claims with `expectSaleId` and never becomes a fresh sale id when another tab resolved or replaced the attempt (`resolved_elsewhere`). Without Web Locks the stored lease still refuses a second tab. |
| B6-P11 | Check again always asks the server (B6.1) | Implemented | When online and permitted, Check again performs a genuine lookup for unknown and unverified attempts. 401, 403, unexpected 404 → cannot verify; 408, 429, 5xx, network → unreachable; the unresolved identity is kept. No automatic replay. |
| B6-P12 | Late completion is bound to the live cart (B6.1.1) | Implemented | The cart has a live identity (instance, revision, user/organization/branch scope) read at call time. A recorded sale clears the cart only if it is still exactly the confirmed cart, clears the pending quotation only if it is the one submitted, and opens the receipt only on the same mounted checkout for the newest submission. A cart emptied and filled again is a new transaction, and its instance id is part of the transaction fingerprint, so identical carts built separately never adopt each other's sale. |
| B6-P13 | Truthful payment status (B6.1.1) | Implemented | Recovery messages never state paid, unpaid, charged or not charged without the server's answer. Unresolved states say "Payment status is unknown"; recorded states repeat only the server's sale number and amount. |
| B6-P14 | Scoped completion and current-run references (B6.1.1) | Implemented | `complete` takes the scope and the same revision and ownership guards as other transitions. The recovery hook resets references on a scope change and ignores superseded runs. |
| B6-P15 | One completion path; one intended checkout, at most one sale (B6.1.2) | Implemented | Every recorded answer (direct success, the immediate check, Check again, reconnecting, re-entering checkout, another window) goes to `settleRecordedSale`. The session cart remembers in memory, per cart instance and scope, the sale ids it was sent under with the revision and checkout terms of each send. The cart is finished only if it owns the sale (created the id, unchanged since, same scope and, while checkout is mounted, same terms). A cart with an unresolved sale is never sent under a new id: Confirm and the recovery hook look up its own sale first and reuse the id the server confirmed absent. References are cleared when a sale is settled. Supersedes the receipt rule of B6-P12 ("newest submission"): the receipt opens on the mounted checkout that finishes the cart. Totals are never compared, records are never deleted to unblock, and the journal schema is unchanged. |
| B6-P16 | Unproven ownership holds the cart (B6.1.2) | Implemented | A recorded sale that may be the cart's purchase (sent from this cart but changed since, or the same products and quantities, as after a reload, a new sign-in or a rebuilt cart) holds the cart: the notice says so, Confirm is disabled and the confirm handler refuses, until the cashier presses "Sell as a separate sale". Other carts get an informational notice and sell normally. Intentional identical purchases stay possible; purchases started after a finished sale are not held. |
| B6-P17 | Recovery answers are bound to their origin scope (B6.1.3) | Implemented | Every recorded or not-recorded answer (direct success, the immediate check, Check again, reconnecting, re-entering checkout, another window) carries the account, organization and branch it was started in. `settleRecordedSale` acts only if the live cart scope still matches, before and after the stock refresh; otherwise it shows nothing (no sale details, toast, receipt, error or hold), never touches the cart and keeps the journal record for its own cashier. The cart refuses to flag or mark links from another scope, the recovery hook drops answers once the live scope changed, and Confirm stops and does not send if the scope changed while it waited. |
| B6-P18 | An undecided hold is durable (B6.1.3; `informed` rule superseded by B6-P22) | Implemented | While a recorded sale holds an identical cart, its journal record is kept rather than completed, so a reload or a new sign-in holds the rebuilt identical cart again. With an empty cart the record is kept and decided on the next checkout. No journal schema version, backend or dependency change; a different cart is never held, so the hold never blocks other sales. |
| B6-P19 | Creation vs replay, rejected-revision pruning, and ambiguous-ID preservation (B6.1.4) | Implemented | `posRequestWithStatus` and `checkoutSaleWithOutcome` distinguish `HTTP 201 Created` (`"created"`) from `HTTP 200 OK` idempotent replay (`"replayed"`), and `buildCheckoutSalePayload` includes `quotationId`. Only `HTTP 201` invokes `cart.noteSaleCreated` (clearing `inherited` and narrowing `sends` to the created `{ revision, terms }`), while `HTTP 200` keeps `inherited: true` so delayed commits from an earlier cart still hold a second identical cart. Definitive rejections (`4xx` and pre-dispatch aborts) invoke `cart.noteSaleRejected` to prune the rejected revision from `sends`, and `journal.releaseRejected` deletes never-ambiguous claims while retaining any `everAmbiguous: true` claim as `not_recorded` so a temporary `404` + `4xx` never releases an ambiguous transaction ID. |
| B6-P20 | Origin-session, credential, workspace and verified-shift pre-dispatch binding (B6.1.4) | Implemented | `ShiftContextProvider.verifyActiveShift` surfaces `ok`, `stale`, `unavailable` and `failed` explicitly instead of swallowing refresh errors. Checkout binds `(originSessionEpoch, originAccessToken, userId, organizationId, branchId, activeShiftId, cart.scopeKey)` at confirm start, revalidates across `verifyActiveShift` and async idempotency hashing, and checks `expectedSessionEpoch`, `expectedAccessToken` and `beforeDispatch` synchronously before `fetch()` (`PosPreDispatchAbortError`), releasing unsent claims via `releaseUnsent` without sending a stale request under a newer cashier's or re-authenticated session's token. |
| B6-P21 | Session-epoch authentication failure isolation (B6.1.4, R-202) | Implemented | `session-expiry.ts` maintains a monotonic authenticated session epoch advanced on every authenticated session establishment or re-login and invalidated on sign-out or session loss. `pos-http.ts` and `platform-http.ts` bind each request's epoch and bearer credential and gate 401 expiry through `maybeNotifyAuthenticationLost`, so a delayed `401` from an earlier cashier or prior login rejects its caller without expiring, clearing or redirecting a newer valid session. |
| B6-P22 | Non-blocking `awaiting_decision` multi-tab holds (B6.1.4, R-204; TTL/eviction superseded by B6-P25) | Implemented | Recorded sales whose outcome is `"held"`, `"informed"`, `"undecided"` or `"elsewhere"` transition to `state: "awaiting_decision"` instead of deleting the record when another tab shows an informational notice (`"informed"`). Only `"finished"` (owning cart completed) and explicit **Sell as a separate sale** delete the record. `awaiting_decision` does not block different carts in `prepareCheckoutSubmission` and is reconciled on mount, reconnect and scope entry so multi-tab holds survive reloads, browser restarts and sign-out/sign-in. |
| B6-P23 | Scoped, one-shot, PII-free quotation conversion (B6.1.5, DEF-B614-01) | Implemented | `PendingQuotationConvert` (`version: 2`) requires `{ userId, organizationId, branchId }`, omits customer/product PII from `sessionStorage` (keeping `customerDisplayName` strictly in transient RAM and resolving customer labels via `searchCheckoutCustomers` after reload), seeds `/sell` strictly once (`consumePendingQuotationSeed`), binds `cartInstanceId`, clears on cart clear, customer clear/change, session termination, workspace/branch changes, and disarms immediately on terminal non-convertible server responses (`400`/`404`/`409`/`422`) so retry never wedges checkout. |
| B6-P24 | Cart, customer, quotation and recovery scope isolation across workspace/session switches (B6.1.5, DEF-B614-02) | Implemented | `SessionCartLifecycle` synchronously clears `SessionCart` and `PendingQuotationConvert` whenever the live `userId\|organizationId\|branchId` scope changes (including switching organizations, switching branches, leaving to Manage Business / `/workspace`, or terminating a session), and `CheckoutCashPage` resets mounted customer, discount, payment-reference, cash and quotation state on `sessionEpoch\|userId\|organizationId\|branchId` transitions while late origin responses remain bound to their origin scope without touching destination carts or UI. |
| B6-P25 | Durable confirmation holds, passive-read non-mutation, informational Dismiss, and fail-safe bounded storage (B6.1.5, DEF-B614-03) | Implemented | Removes silent 24 h wall-clock TTL deletion of `awaiting_decision` holds (`CHECKOUT_RECOVERY_DB_VERSION = 1` unchanged). `listDecisionHolds` is strictly read-only and `markAwaitingDecision` is a no-op when already `awaiting_decision` so passive reads never extend retention. Informational notices expose an explicit **Dismiss** (`infoDismissedAt`) that hides non-blocking banners across reloads without weakening `confirmation: "required"` on matching carts across tabs/reloads. Per-scope cap (`CHECKOUT_MAX_DECISION_HOLDS_PER_SCOPE = 20`) sets `holdOverflowed: true` on the newest retained hold if exceeded, forcing `confirmation: "required"` on any non-empty cart in that scope until explicit cashier confirmation rather than silently permitting duplicate checkout. |
| B6-P26 | Transmitted optional manual payment references in transaction identity and payload-mismatch hold guard (B6.1.5, DEF-B614-04) | Implemented | Whenever a manual-reference payment method (`ManualGCash`, `BankTransfer`, `Check`, `ManualMaya`) transmits a non-empty `gCashReference` (`!zeroTotal`), that normalized reference is included in `CheckoutCartTerms` even when `requireReference === false`. On `409 conflict_payload_mismatch` (`failure.kind === "recorded_elsewhere"`), `CheckoutCashPage` prunes the rejected send and passes `{ payloadMismatch: true }` to `settleRecordedSale`, which always holds (`confirmation: "required"`) instead of auto-finishing. |
| B6-P27 | `SessionProvider.refreshSession` stale-result guard and idempotency header test alignment (B6.1.5, DEF-B614-05) | Implemented | `SessionProvider.refreshSession` guards `await resolveBootstrapSession()` with a monotonic request sequence, `captureSessionEpoch()` equality, and `signInLock`/`signOutLock` checks (invalidated on `signIn`, `signOut`, `markSessionExpired`, `unlockOfflinePin`, `enterColdStartOffline`) so stale `/auth/me` responses never resurrect a terminated or superseded session. Corrected `checkout-integrity-b614.test.tsx` to assert wire header `x-pos-payload-hash`. |
| B6-C01 | Pinoy One storage namespace | Implemented (Agent 2) | Every Consumer key lives under `pinoy-one.` with a declared device, account, session or intent scope, accessed through one registry; legacy keys migrate once. Business keys are never read, moved or removed. No app-owned IndexedDB and no offline mutation (PERS-WEB-ONLINE-ONLY-01). |
| B6-C02 | Pinoy One account isolation | Implemented (Agent 2) | Sign-out, expiry or an account change cancels queries and clears the query cache, antiforgery and buyer tokens and session/intent storage; tabs re-check the session over `pinoy-one.session.v1`. |
| B6-I01 | Cross-application acceptance | Verified | On the disposable stack with production builds and service workers: Business refresh, sign-out, upgrade and site-data clear leave Pinoy One's worker, caches, IndexedDB, storage and session intact, and the reverse. A lost checkout response against the real POS API is reconciled with one sale and one stock deduction. |

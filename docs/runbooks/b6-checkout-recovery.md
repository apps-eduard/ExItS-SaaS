# Runbook — Business POS checkout recovery (B6)

Applies to the independent Pinoy Business POS Web app (2031 and its production build). Design: [stage-b6-pos-storage-isolation.md](../architecture/stage-b6-pos-storage-isolation.md).

## What the cashier sees

| Card or message | Meaning | What to do |
| --- | --- | --- |
| "Confirming transaction" | The connection dropped after the sale was sent. The app is asking the server whether it was recorded. | Wait. Do not take payment again. |
| Receipt with "Payment recorded. Sale completed." after **Check again**, reconnecting, re-entering checkout or another window's check | The server recorded the sale this exact cart was sent as. The cart was finished (emptied) and its quotation, if any, cleared. | Nothing to do. The sale is in Sales and was recorded once. |
| "An earlier sale was recorded" with **View sale** and **Sell as a separate sale**; Confirm is disabled | The server recorded a sale that may be this cart's purchase: this cart was sent under it but changed since, or the cart has the same items (for example after a reload, a new sign-in or an emptied and rebuilt cart). The cart was kept and not sent again. | Open the sale and compare its items with the customer. Press **Sell as a separate sale** only if the customer is buying these items again; otherwise clear the cart. |
| "An earlier sale was recorded" with **View sale** only | The server has a sale under this sale reference, with the sale number and amount it recorded, and the current cart has different items. | Check the earlier sale with its customer. The current cart can be confirmed as its own sale. |
| "An earlier sale is not confirmed yet" with **Check again** ("Payment status is unknown") | The server could not be reached. The sale may or may not exist. | Do not take payment again. Restore the connection, then press **Check again**. Confirming the cart is refused until the server answers. |
| "An earlier sale is not confirmed yet" with a note about too many requests, or a note that the device is offline | The server is rate-limiting this device, or the browser is offline. The sale may or may not exist. | Do not take payment again. Wait a moment (or restore the connection), then press **Check again**. |
| "This sign-in cannot check the earlier sale" ("Payment status is unknown") | The server answered, but this account cannot read sales (sign-in expired, permission missing, or an unexpected answer). **Check again** still asks the server each time. | Confirming again reuses the same sale reference, so it cannot be recorded twice. Sign in again if the session expired, or ask a manager to check the sale in Sales. |
| "An earlier sale was handled in another window" ("Payment status is unknown") | Another window of this browser finished or replaced the earlier sale while this window was open. Whether it was recorded is not known in this window. | Press **Check again**, then confirm the cart only if it is still a new sale. |
| Toast "Sale … was recorded after you left checkout. Its items were removed from the cart." | The cashier left checkout before the server answered. The answer arrived later and the cart was still exactly the confirmed cart, so its items were removed. | Nothing to do. The sale is in Sales. |
| Toast "Sale … was recorded after you left checkout. Your current cart was not changed." | The cashier left checkout and started or changed a cart before the server answered. The earlier sale was recorded; the current cart was kept as it is. | Check the earlier sale with its customer. Do not charge the current cart for those items again. |
| "A sale is already being confirmed on this device" | Another window or tab of this browser is sending a sale for the same branch. | Finish in that window. Then press **Check again**. |
| "This browser cannot save checkout progress…" / "out of storage" | Checkout recovery cannot be written on this device, so a lost response could not be recovered safely. Nothing was sent. | Allow site storage for the POS, free browser storage, or use another device. |

Since B6.1.2 every path that learns a sale was recorded (the direct answer, the check after a lost answer, **Check again**, reconnecting, re-entering checkout, another window) finishes it the same way. The cart is finished only when it provably is that sale: this cart was sent under that sale id, has not changed since (same cart, same user, organization and branch) and, while checkout is open, has the same payment method, customer, discounts, quotation and manual reference. A cart that may be that purchase is held until the cashier presses **Sell as a separate sale**. Any other cart is left alone. A cart that was sent and whose outcome is unknown is never sent again under a new sale id: confirming it first asks the server about its own sale. Totals alone are never compared.

Since B6.1.3 every answer belongs to the cashier, organization and branch it was started in. If another cashier signed in, or the branch or organization changed, before the answer arrived, the answer shows nothing on the current checkout (no sale number, amount, receipt, toast, error or hold) and touches no cart; the earlier sale stays on the device for its own cashier, who sees it when they return to that branch. A hold for an identical cart lasts until the cashier decides: reloading, signing out and signing in again keep the cart held until **Sell as a separate sale** is pressed. A cart with different items is never held, so the hold never blocks other sales.

Since B6.1.4:
- A fresh server creation (`HTTP 201 Created`) finishes its exact submitted cart even when the sale id was reused from an earlier `not_recorded` attempt or when an earlier cart revision was rejected (for example after an insufficient-stock error followed by clearing the cart or lowering the quantity). An idempotent replay (`HTTP 200 OK`) keeps replay protection so a delayed commit from an earlier cart still holds a second identical cart. An attempt whose outcome was ever ambiguous (`unknown` or `unverified`) is never released based on a temporary `404` followed by a `4xx` rejection.
- Every checkout submission is bound to the exact session epoch, access token, cashier, organization, branch and verified open shift that started it, checked again after shift verification, after idempotency hashing and synchronously before `fetch()`. If the cashier, session or branch changed — including sign-out followed by sign-in to the same account — or if shift verification failed (`500`, `404` or closed shift), nothing is sent and the unsent claim is released cleanly.
- A delayed `401` from an earlier cashier or an earlier login rejects only that stale caller and never expires, clears or redirects a newer signed-in session.
- Recorded sales that have not finished an owning cart stay in the device journal as `awaiting_decision` (24-hour TTL, up to 5 per cashier/organization/branch scope). Showing an informational "View sale" notice on a different cart in another tab no longer removes the hold: any tab holding an identical rebuilt cart stays protected across reloads, browser restarts and sign-out/sign-in until **Sell as a separate sale** is pressed, while different carts continue to check out normally.

No unresolved message stays next to a final answer: once the server confirms the outcome, "Transaction status could not be confirmed" and similar messages are removed.

No recovery message says a cart was paid, unpaid, charged or not charged. Unless the server has answered, the payment status is unknown and the card says so.

The **Sale reference** shown on the card is the first characters of the sale id. Support can match it to the sale id in Sales or in the POS API logs.

## Rules that do not change

- The app never resends a sale by itself and never reports a payment as successful without the server's sale.
- Retrying a sale always reuses its sale id. The server records a sale id at most once. A retry never turns into a new sale id because another window resolved the attempt first; it asks the server about the cart's own sale first.
- One intended checkout records at most one sale. A cart that may already be sold cannot be confirmed (the button and the confirm handler both refuse) until the server's answer finishes it or the cashier confirms a separate sale. Identical purchases stay possible: a new cart after a finished sale sells normally.
- An unresolved attempt keeps the identity of the cart it was first sent for. Changing the cart never rewrites it.
- A late answer for a sale only clears the exact cart that was confirmed (same cart, unchanged, same user, organization and branch). The receipt opens only if the cashier is still on that checkout. Otherwise the cart, quotation and customer are left as they are.
- Sign-out keeps unresolved attempts on the device. Another account on the device never sees them, and a late answer for them never reaches another account's, organization's or branch's checkout.
- Offline selling stays disabled (ORG-PWA-ONLINE-ONLY-01).

## Support checks

1. Find the sale by the sale reference (Sales list or `GET /api/v1/pos/sales/{saleId}` with ViewSales).
2. If the sale exists, the earlier attempt succeeded. Advise the cashier to view it and not to charge again.
3. If the sale does not exist (404 `pos.sale.not_found`), nothing was recorded. When the cashier confirms again, the app reuses the same sale id.
4. Device state, for diagnosis only: browser DevTools → Application → IndexedDB → `exits-pos-checkout-recovery` → `attempts`. Each row holds the sale id, scope, amount, line count, payment method name, state, a revision number, two one-way transaction fingerprints and timestamps. It holds no payment references, customer details, cart contents, credentials or tokens. The fingerprints are hashes; they cannot be reversed into the cart.

## Do not

- Do not delete `exits-pos-checkout-recovery` or `exits-offline-Organization-*` databases to "fix" a terminal. Deleting them loses the only device-side record of an unconfirmed sale. Resolve the sale with the server first.
- Do not clear all site data on a terminal with an open recovery card.
- Do not promise that browser storage is permanent. Persistence is requested on installed terminals and during an unresolved checkout, but the browser or the user can still clear it. The server is the record of every sale.

## App updates

An update waits while a checkout request is in flight: the update dialog stays hidden and **Refresh from server** is disabled until the request settles. Refresh from server clears only the POS app copy (POS worker and POS caches). It keeps offline data, checkout recovery records and other applications' data.

## Verification

- Unit and guard tests: `npx vitest run src/features/checkout src/storage src/pwa src/offline` in the Business Web package.
- Mocked browser tests (production build): `npx playwright test e2e/b6-pwa-isolation.spec.ts e2e/b6-checkout-recovery.spec.ts e2e/b61-checkout-identity.spec.ts e2e/b612-checkout-completion.spec.ts`. Every checkout test in these specs runs with the service worker **blocked** (`serviceWorkers: "block"`), because Playwright routing does not see requests made through the worker; only the two `b6-pwa-isolation` tests run with the worker enabled, and they do not check out. Service-worker evidence for checkout comes only from the real-API pass through the delay proxy below. The B6.1.3 blocks in `b612-checkout-completion.spec.ts` cover a second cashier on the same device (delayed **Check again**, delayed direct answer, the first cashier returning) and an undecided hold across a second reload and a sign-out and sign-in. The B6.1.2 spec simulates the server's idempotency and counts stock deductions; it covers lost responses with every lookup failure (network, 403, 408, 429, unexpected 404, 500, 503), reconnecting, leaving and re-entering, repeated Check again and Confirm, other tabs with and without Web Locks, reload, a 401 and signing in again, a different cart and intentional identical purchases.
- The disposable stack rate-limits sign-in per IP (20 per 15 minutes). Repeated acceptance runs can show "Temporarily unavailable" or a sign-in that never completes; wait for the window to pass. Do not restart the Platform API to clear it: a restart re-runs the seed and revokes the fixture owner's membership.
- Real APIs on the disposable stack ([B4+B5 runbook](b4-b5-integration.md)): `Invoke-B45Acceptance.ps1 -Grep "B6"` (lost response against the real POS API, a changed cart while an earlier sale is recorded, and a delayed success for cart A while an identical cart B is in progress; each asserts one `SaleDeduction` for the original sale id) and `Invoke-B45Acceptance.ps1 -B6Storage` (cross-application storage, sign-out, site-data clear and upgrade).
- B6.1.1 with the service worker on (real APIs): serve the POS preview with `EXITS_POS_API_PROXY_TARGET=http://127.0.0.1:6491`, set `B611_SW_DELAY_PROXY_PORT=6491`, then run `Invoke-B45Acceptance.ps1 -Grep "with the service worker on"`. The spec starts a delay proxy on that port in front of the real POS API (Playwright routing would bypass the service worker) and checks that the sale and lookup requests were answered through the worker.
- B6.1.2 (real APIs): the `-Grep "B6"` pass also runs a lost response with a failed status check followed by Confirm and **Check again** (one sale), a reload with an identical cart (held, then sold separately: two sales) and two intentional identical purchases (two sales), each asserting one `SaleDeduction` per sale id. The service-worker pass adds a lost response finished once by **Check again** through the worker. After a run, count `pos.sales`, `pos.stock_movements` (`SaleDeduction`) and `pos.inventory_accounts.on_hand_quantity` in the disposable database: every sale has exactly one deduction.
- B6.1.3 (real APIs): the `-Grep "B6"` pass adds an undecided hold that survives a second reload and a sign-out and sign-in (one sale until **Sell as a separate sale**, then two), and the service-worker pass adds the same hold across two reloads through the worker.
- B6.1.4: unit and hook tests (`npx vitest run src/features/checkout/checkout-integrity-b614.test.tsx src/session/session-expiry.test.ts src/api/pos/pos-sales-client.test.ts`), mocked browser tests with the service worker blocked (`e2e/b614-checkout-integrity.spec.ts`), and real-API PostgreSQL 18 financial acceptance (`e2e/b614-real-acceptance.spec.ts`) covering NEW-5 Scenarios A and B, Cash / Manual GCash / Utang credit lost-response recovery, two cashiers across two branches during delayed shift verification and delayed `401`, and multi-tab durable holds (`EXITS_B614_SW=block` for Evidence Class 3 and `EXITS_B614_SW=allow` through the fault/delay proxy with `navigator.serviceWorker.controller` and POS precache verified for Evidence Class 4).
- Evidence classes: report (1) unit and hook tests, (2) mocked browser tests with the service worker blocked, (3) real-API browser tests with the worker blocked, and (4) real-API browser tests whose requests were verified under an active service worker (`controller` set) separately. Never describe a mocked checkout run as "service worker on".

## Rollback

B6 is on `integration/b6-storage`, not on `main`. If it is merged and must be undone before deployment, revert the B6 merge commits with revert commits; never reset or rewrite history.

- Business: the recovery database `exits-pos-checkout-recovery` is additive. Older builds never open it, and it can stay on devices. Resolve any open recovery card with the server before rolling back a terminal. The pre-B6 `workbox-*` caches that B6 removed are rebuilt by the older worker on its next install.
- Pinoy One: B6 moved its legacy keys into the `pinoy-one.` namespace and removed the legacy copies. A rollback to B4 code shows default preferences and an empty cart on devices that already migrated (R-184). No server data is affected.
- No database, migration or API contract changed, so there is no server rollback.
